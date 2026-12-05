import { NextResponse } from "next/server";
import { deliverLead } from "@/lib/lead-delivery";
import {
  getRazorpayCredentials,
  verifyRazorpayWebhookSignature,
} from "@/lib/razorpay";

/**
 * Server-to-server Razorpay Webhook receiver.
 * Configure webhook URL in Razorpay Dashboard:
 *   https://teranovainfotech.com/api/payments/razorpay/webhook
 * Events recommended: payment.captured, order.paid, payment.failed
 */
export async function POST(request: Request) {
  const creds = getRazorpayCredentials();
  if (!creds.webhookSecret) {
    return NextResponse.json(
      {
        ok: false,
        code: "WEBHOOK_SECRET_NOT_CONFIGURED",
        error: "RAZORPAY_WEBHOOK_SECRET is not configured on this server.",
      },
      { status: 503 }
    );
  }

  const signature = request.headers.get("x-razorpay-signature")?.trim() || "";
  if (!signature) {
    return NextResponse.json(
      { ok: false, code: "MISSING_SIGNATURE", error: "Missing X-Razorpay-Signature header." },
      { status: 400 }
    );
  }

  const rawBody = await request.text();
  const valid = verifyRazorpayWebhookSignature({
    rawBody,
    signature,
    webhookSecret: creds.webhookSecret,
  });

  if (!valid) {
    return NextResponse.json(
      { ok: false, code: "INVALID_WEBHOOK_SIGNATURE", error: "Invalid webhook signature." },
      { status: 401 }
    );
  }

  let eventPayload: {
    event?: string;
    payload?: {
      payment?: {
        entity?: {
          id?: string;
          order_id?: string;
          amount?: number;
          currency?: string;
          email?: string;
          status?: string;
          notes?: Record<string, string>;
        };
      };
    };
  };

  try {
    eventPayload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json(
      { ok: false, code: "INVALID_JSON", error: "Malformed JSON webhook body." },
      { status: 400 }
    );
  }

  const eventName = eventPayload.event || "unknown";
  const entity = eventPayload.payload?.payment?.entity;

  if (
    (eventName === "payment.captured" || eventName === "order.paid") &&
    entity?.id
  ) {
    await deliverLead("contact", {
      conversionType: `razorpay_webhook_${eventName}`,
      razorpayPaymentId: entity.id,
      razorpayOrderId: entity.order_id || "unknown",
      amountPaid:
        typeof entity.amount === "number"
          ? `${entity.currency || "USD"} ${(entity.amount / 100).toFixed(2)}`
          : "unknown",
      email: entity.email || entity.notes?.customerEmail || "unknown",
      planLabel: entity.notes?.itemLabel || entity.notes?.planId || "unknown",
      invoiceRef: entity.notes?.invoiceRef || "Webhook Event",
      status: entity.status || "captured",
    }).catch(() => undefined);
  }

  return NextResponse.json({ ok: true, received: eventName }, { status: 200 });
}
