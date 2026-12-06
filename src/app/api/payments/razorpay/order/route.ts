import { NextResponse } from "next/server";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import { createQuotationOrderSchema } from "@/lib/razorpay";
import { createOrReuseRazorpayOrderForQuotation } from "@/lib/payment-orchestrator.server";
import { PersistenceNotConfiguredError } from "@/lib/persistence.server";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "Referrer-Policy": "no-referrer",
} as const;

/**
 * POST /api/payments/razorpay/order
 * Server-authoritative, idempotent payment order creation.
 * - Accepts ONLY a verified customer opaque quotation token + email + installmentType.
 * - Rejects any attempt to pass arbitrary custom amounts, currencies, or exchange rates.
 */
export async function POST(request: Request) {
  const clientIp = extractClientIp(request);
  const limit = checkRateLimit(`razorpay-order:${clientIp}`, 12, 15 * 60 * 1000);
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
        headers: {
          ...NO_STORE_HEADERS,
          "Retry-After": String(limit.retryAfterSeconds),
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, code: "INVALID_JSON", error: "Invalid request payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  // Explicitly reject client attempts to supply financial override fields
  if (body && typeof body === "object") {
    const raw = body as Record<string, unknown>;
    const forbiddenFields = [
      "customAmount",
      "amount",
      "amountSubunits",
      "exchangeRate",
      "approvedAlternativeSettlement",
      "settlementAmount",
    ];
    for (const field of forbiddenFields) {
      if (raw[field] !== undefined) {
        return NextResponse.json(
          {
            ok: false,
            code: "CLIENT_AMOUNT_MANIPULATION_REJECTED",
            error:
              "Payment amounts and settlement currencies are strictly determined server-side from an accepted written quotation.",
          },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
    }
  }

  const parsed = createQuotationOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION_ERROR",
        error:
          "A valid quotation access code, verified email address, and instalment type are required.",
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const result = await createOrReuseRazorpayOrderForQuotation({
      accessToken: parsed.data.accessToken,
      customerEmail: parsed.data.customerEmail,
      installmentType: parsed.data.installmentType,
      clientIp,
    });

    if (!result.ok) {
      return NextResponse.json(
        {
          ok: false,
          code: result.code,
          error: result.error,
          ...(result.enabledCurrencies
            ? { enabledCurrencies: result.enabledCurrencies }
            : {}),
        },
        { status: result.status, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(result, {
      status: result.reusedExistingOrder ? 200 : 201,
      headers: NO_STORE_HEADERS,
    });
  } catch (err) {
    if (err instanceof PersistenceNotConfiguredError) {
      return NextResponse.json(
        {
          ok: false,
          code: "PERSISTENCE_NOT_CONFIGURED",
          error: "Online payment processing is currently unavailable.",
        },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      {
        ok: false,
        code: "INTERNAL_ERROR",
        error: "Could not initialize payment order.",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
