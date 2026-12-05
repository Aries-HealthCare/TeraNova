import { NextResponse } from "next/server";
import { auditFormSchema } from "@/lib/validation";
import {
  checkRateLimit,
  extractClientIp,
  verifyAntiSpam,
} from "@/lib/rate-limit";
import { deliverLead } from "@/lib/lead-delivery";
import {
  checkDuplicateSubmission,
  qualifyLead,
} from "@/lib/lead-qualification";

export async function POST(request: Request) {
  const clientIp = extractClientIp(request);
  const limit = checkRateLimit(`audit:${clientIp}`);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: "RATE_LIMITED",
        error:
          "Too many audit requests from this network. Please wait a few minutes before retrying.",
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

  const parsed = auditFormSchema.safeParse(body);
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
        error: "Please correct the highlighted fields before submitting.",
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
    businessName,
    country,
    email,
    websiteUrl,
    industry,
    primaryObjective,
    phone,
    attribution,
  } = parsed.data;

  if (checkDuplicateSubmission("audit", email, websiteUrl)) {
    return NextResponse.json(
      {
        ok: false,
        code: "DUPLICATE_SUBMISSION",
        error:
          "We already logged an audit request for this website moments ago. Please wait before retrying.",
      },
      { status: 409 }
    );
  }

  const qualification = qualifyLead({
    kind: "audit",
    country,
    websiteUrl,
  });

  const outcome = await deliverLead("audit", {
    name,
    businessName,
    country,
    email,
    websiteUrl,
    industry,
    primaryObjective,
    phone: phone || "Not provided",
    qualificationStage: qualification.stage,
    qualificationScore: qualification.score,
    qualificationSignals: qualification.signals,
    conversionType: "free_website_audit",
    landingPage: attribution?.landingPage || "unknown",
    referrer: attribution?.referrer || "direct",
    utmSource: attribution?.utmSource || "",
    utmMedium: attribution?.utmMedium || "",
    utmCampaign: attribution?.utmCampaign || "",
    utmContent: attribution?.utmContent || "",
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
      qualificationStage: qualification.stage,
      message:
        "Thank you. Your Free Website Audit request has been securely recorded. We will review your website and deliver our written findings via email.",
    },
    { status: 201 }
  );
}
