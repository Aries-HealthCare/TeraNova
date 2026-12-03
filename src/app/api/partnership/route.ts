import { NextResponse } from "next/server";
import { partnershipFormSchema } from "@/lib/validation";
import {
  checkRateLimit,
  extractClientIp,
  verifyAntiSpam,
} from "@/lib/rate-limit";
import { deliverLead } from "@/lib/lead-delivery";

export async function POST(request: Request) {
  const clientIp = extractClientIp(request);
  const limit = checkRateLimit(`partnership:${clientIp}`);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: "RATE_LIMITED",
        error:
          "Too many submissions from this network. Please wait a few minutes before retrying.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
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

  const parsed = partnershipFormSchema.safeParse(body);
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
        error: "Please correct the highlighted fields.",
        fieldErrors,
      },
      { status: 400 }
    );
  }

  const spamCheck = await verifyAntiSpam({
    honeypot: parsed.data.honeypot,
    formRenderedAt: parsed.data.formRenderedAt,
    turnstileToken: parsed.data.turnstileToken,
    clientIp,
  });

  if (!spamCheck.ok) {
    return NextResponse.json(
      {
        ok: false,
        code: "SPAM_REJECTED",
        error: spamCheck.reason || "Submission blocked by anti-spam protection.",
      },
      { status: 400 }
    );
  }

  const {
    name,
    email,
    agencyName,
    country,
    agencyWebsite,
    typicalMonthlyVolume,
    capabilitiesNeeded,
    preferredCommunication,
    notes,
  } = parsed.data;

  const outcome = await deliverLead("partnership", {
    name,
    email,
    agencyName,
    country,
    agencyWebsite: agencyWebsite || "Not provided",
    typicalMonthlyVolume,
    capabilitiesNeeded,
    preferredCommunication,
    notes,
  });

  if (!outcome.configured) {
    return NextResponse.json(
      {
        ok: false,
        code: "BACKEND_NOT_CONFIGURED",
        error: outcome.error,
      },
      { status: 503 }
    );
  }

  if (!outcome.delivered) {
    return NextResponse.json(
      {
        ok: false,
        code: "DELIVERY_FAILED",
        error: outcome.error,
      },
      { status: 502 }
    );
  }

  return NextResponse.json(
    {
      ok: true,
      leadId: outcome.leadId,
      message:
        "Your confidential partnership application has been received. We will follow up in writing to align on workflow and NDA details.",
    },
    { status: 201 }
  );
}
