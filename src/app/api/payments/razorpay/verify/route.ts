import { NextResponse } from "next/server";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import { verifyQuotationPaymentSchema } from "@/lib/razorpay";
import { verifyAndSettleRazorpayCheckout } from "@/lib/payment-orchestrator.server";
import { PersistenceNotConfiguredError } from "@/lib/persistence.server";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "Referrer-Policy": "no-referrer",
} as const;

export async function POST(request: Request) {
  const clientIp = extractClientIp(request);
  const limit = checkRateLimit(`razorpay-verify:${clientIp}`, 15, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, code: "RATE_LIMITED", error: "Too many verification attempts." },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, code: "INVALID_JSON", error: "Invalid verification payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const parsed = verifyQuotationPaymentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION_ERROR",
        error: "Incomplete Razorpay payment verification payload.",
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const result = await verifyAndSettleRazorpayCheckout({
      accessToken: parsed.data.accessToken,
      customerEmail: parsed.data.customerEmail,
      orderId: parsed.data.razorpay_order_id,
      paymentId: parsed.data.razorpay_payment_id,
      signature: parsed.data.razorpay_signature,
      clientIp,
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, code: result.code, error: result.error },
        { status: result.status, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        verified: true,
        replayed: result.replayed,
        receiptNumber: result.receiptNumber,
        paymentId: result.paymentId,
        orderId: result.orderId,
        quoteId: result.quoteId,
        obligationId: result.obligationId,
        currency: result.currency,
        amountMajor: result.amountMajor,
        verifiedAt: result.verifiedAt,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    if (err instanceof PersistenceNotConfiguredError) {
      return NextResponse.json(
        {
          ok: false,
          code: "PERSISTENCE_NOT_CONFIGURED",
          error: "Payment verification persistence is currently unavailable.",
        },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { ok: false, code: "INTERNAL_ERROR", error: "Could not verify payment." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
