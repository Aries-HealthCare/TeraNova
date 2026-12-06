import { NextResponse } from "next/server";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import { hashIpForAudit } from "@/lib/commercial-auth.server";
import { recordDemoFunnelEvent } from "@/lib/demo-requests.server";

const ALLOWED_EVENTS = new Set([
  "free_demo_cta_clicked",
  "package_selected",
  "discovery_form_started",
  "step_completed",
  "form_abandoned",
  "draft_resumed",
]);

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = checkRateLimit(`demo-funnel:${ip}`, 120, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const eventName = typeof body.eventName === "string" ? body.eventName : "";
  if (!ALLOWED_EVENTS.has(eventName)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  // Strictly non-PII payload only
  await recordDemoFunnelEvent({
    sessionKey:
      typeof body.sessionKey === "string" && body.sessionKey.trim()
        ? body.sessionKey.trim().slice(0, 64)
        : hashIpForAudit(ip),
    eventName,
    stepNumber:
      typeof body.stepNumber === "number" &&
      body.stepNumber >= 1 &&
      body.stepNumber <= 12
        ? Math.floor(body.stepNumber)
        : undefined,
    packageId: typeof body.packageId === "string" ? body.packageId : undefined,
    countryCode: typeof body.countryCode === "string" ? body.countryCode : undefined,
    industry: typeof body.industry === "string" ? body.industry : undefined,
    landingPage: typeof body.landingPage === "string" ? body.landingPage : undefined,
    referrer: typeof body.referrer === "string" ? body.referrer : undefined,
    utmSource: typeof body.utmSource === "string" ? body.utmSource : undefined,
    utmMedium: typeof body.utmMedium === "string" ? body.utmMedium : undefined,
    utmCampaign: typeof body.utmCampaign === "string" ? body.utmCampaign : undefined,
  });

  return NextResponse.json(
    { ok: true },
    { status: 202, headers: { "Cache-Control": "private, no-store" } }
  );
}
