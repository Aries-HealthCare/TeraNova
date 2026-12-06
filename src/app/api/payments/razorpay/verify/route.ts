import { NextResponse } from "next/server";
import { deliverLead } from "@/lib/lead-delivery";
import {
  getRazorpayCatalogItem,
  getRazorpayCredentials,
  verifyRazorpayCheckoutSignature,
  verifyRazorpayPaymentSchema,
} from "@/lib/razorpay";

export async function POST(request: Request) {
  const creds = getRazorpayCredentials();
  if (!creds.configured) {
    return NextResponse.json(
      {
        ok: false,
        code: "PAYMENT_NOT_CONFIGURED",
        error: "Razorpay credentials are not configured on this server.",
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, code: "INVALID_JSON", error: "Invalid verification payload." },
      { status: 400 }
    );
  }

  const parsed = verifyRazorpayPaymentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION_ERROR",
        error: "Incomplete Razorpay payment verification payload.",
      },
      { status: 400 }
    );
  }

  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    planId,
    countryCode,
    currency,
    amountMajor,
    customerName,
    customerEmail,
    company,
    invoiceRef,
  } = parsed.data;

  const isAuthentic = verifyRazorpayCheckoutSignature({
    orderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
    signature: razorpay_signature,
    keySecret: creds.keySecret,
  });

  if (!isAuthentic) {
    return NextResponse.json(
      {
        ok: false,
        code: "INVALID_SIGNATURE",
        error:
          "Payment signature verification failed. Please contact TeraNova Infotech with your Razorpay Payment ID if your account was debited.",
      },
      { status: 400 }
    );
  }

  const catalogItem = getRazorpayCatalogItem(planId, countryCode);
  const verifiedAt = new Date().toISOString();

  // Best-effort internal notification via configured email/webhook channel (never blocks verified payment response)
  await deliverLead("contact", {
    conversionType: "razorpay_payment_verified",
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id,
    countryCode,
    planLabel: catalogItem?.label ?? planId,
    amountPaid: `${currency} ${amountMajor}`,
    customerName,
    email: customerEmail,
    company: company || "Not provided",
    invoiceRef: invoiceRef || "Direct Portal Payment",
    verifiedAt,
  }).catch(() => undefined);

  return NextResponse.json(
    {
      ok: true,
      verified: true,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      planLabel: catalogItem?.label ?? planId,
      currency,
      amountMajor,
      verifiedAt,
    },
    { status: 200 }
  );
}
