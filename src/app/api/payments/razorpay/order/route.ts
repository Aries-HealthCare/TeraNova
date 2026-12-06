import crypto from "crypto";
import { NextResponse } from "next/server";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import {
  createRazorpayOrderSchema,
  getRazorpayCredentials,
  resolveOrderAmountSubunits,
} from "@/lib/razorpay";

export async function POST(request: Request) {
  const clientIp = extractClientIp(request);
  const limit = checkRateLimit(`razorpay-order:${clientIp}`);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: "RATE_LIMITED",
        error:
          "Too many payment attempts from this network. Please wait a few minutes.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    );
  }

  const creds = getRazorpayCredentials();
  if (!creds.configured) {
    return NextResponse.json(
      {
        ok: false,
        code: "PAYMENT_NOT_CONFIGURED",
        error:
          "Razorpay checkout is not active yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Vercel Environment Variables to enable live payment collection.",
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, code: "INVALID_JSON", error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const parsed = createRazorpayOrderSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION_ERROR",
        error: "Please check the highlighted billing fields.",
        fieldErrors,
      },
      { status: 400 }
    );
  }

  const {
    planId,
    countryCode,
    currency,
    customerName,
    customerEmail,
    customerPhone,
    company,
    invoiceRef,
    customAmount,
    quotationToken,
    approvedAlternativeSettlement,
  } = parsed.data;

  const resolved = resolveOrderAmountSubunits({
    planId,
    countryCode,
    currency,
    customAmount,
    quotationToken,
    approvedAlternativeSettlement,
  });

  if (!resolved.ok) {
    const status =
      resolved.code === "CURRENCY_REQUIRES_SETTLEMENT_APPROVAL" ||
      resolved.code === "CURRENCY_MISMATCH"
        ? 422
        : 400;
    return NextResponse.json(
      {
        ok: false,
        code: resolved.code,
        error: resolved.error,
        ...(resolved.enabledCurrencies
          ? { enabledCurrencies: resolved.enabledCurrencies }
          : {}),
      },
      { status }
    );
  }

  const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const receipt =
    resolved.quoteId ??
    `TN-${dateStamp}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

  const authHeader = Buffer.from(
    `${creds.keyId}:${creds.keySecret}`
  ).toString("base64");

  try {
    const rzRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: resolved.amountSubunits,
        currency: resolved.currency,
        receipt,
        notes: {
          planId: resolved.item.id,
          itemLabel: resolved.item.label,
          countryCode: resolved.countryCode,
          quotedCurrency: resolved.quotedCurrency,
          settlementCurrency: resolved.currency,
          quoteId: resolved.quoteId || invoiceRef || "Direct Portal Payment",
          customerName,
          customerEmail,
          customerPhone: customerPhone || "Not provided",
          company: company || "Not provided",
        },
      }),
    });

    const rzData = (await rzRes.json().catch(() => ({}))) as {
      id?: string;
      amount?: number;
      currency?: string;
      receipt?: string;
      error?: { description?: string; code?: string };
    };

    if (!rzRes.ok || !rzData.id) {
      return NextResponse.json(
        {
          ok: false,
          code: "RAZORPAY_ORDER_FAILED",
          error:
            rzData.error?.description ||
            "Could not initialize Razorpay order. Verify your Razorpay API credentials and international currency settings.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        orderId: rzData.id,
        amountSubunits: rzData.amount ?? resolved.amountSubunits,
        amountMajor: resolved.amountMajor,
        currency: rzData.currency ?? resolved.currency,
        quotedCurrency: resolved.quotedCurrency,
        countryCode: resolved.countryCode,
        receipt: rzData.receipt ?? receipt,
        keyId: creds.keyId,
        itemLabel: resolved.item.label,
        itemDescription: resolved.item.description,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      {
        ok: false,
        code: "RAZORPAY_NETWORK_ERROR",
        error:
          "Unable to reach Razorpay servers right now. Please retry shortly.",
      },
      { status: 502 }
    );
  }
}
