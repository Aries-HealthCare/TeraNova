import { NextResponse } from "next/server";
import { extractClientIp } from "@/lib/rate-limit";
import { processRazorpayWebhook } from "@/lib/payment-orchestrator.server";
import { PersistenceNotConfiguredError } from "@/lib/persistence.server";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
} as const;

/**
 * Server-to-server Razorpay Webhook receiver.
 * - Raw body HMAC-SHA256 verification against RAZORPAY_WEBHOOK_SECRET.
 * - Database-enforced event deduplication via UNIQUE(gateway_event_id).
 * - Out-of-order safe settlement ledger updates.
 */
export async function POST(request: Request) {
  const clientIp = extractClientIp(request);
  const signature = request.headers.get("x-razorpay-signature")?.trim() || "";
  const eventIdHeader = request.headers.get("x-razorpay-event-id");
  const rawBody = await request.text();

  try {
    const result = await processRazorpayWebhook({
      rawBody,
      signature,
      eventIdHeader,
      clientIp,
    });
    return NextResponse.json(result.body, {
      status: result.status,
      headers: NO_STORE_HEADERS,
    });
  } catch (err) {
    if (err instanceof PersistenceNotConfiguredError) {
      return NextResponse.json(
        {
          ok: false,
          code: "PERSISTENCE_NOT_CONFIGURED",
          error: "Webhook persistence is currently unavailable.",
        },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { ok: false, code: "WEBHOOK_ERROR", error: "Webhook processing failed." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
