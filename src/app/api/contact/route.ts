import { NextResponse } from "next/server";
import { contactFormSchema } from "@/lib/validation";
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
  const limit = checkRateLimit(`contact:${clientIp}`);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        code: "RATE_LIMITED",
        error:
          "Too many enquiries from this network. Please wait a few minutes before retrying.",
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

  const parsed = contactFormSchema.safeParse(body);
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
        error: "Please check the highlighted form fields.",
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
    company,
    country,
    websiteUrl,
    requiredServices,
    estimatedBudget,
    projectDeadline,
    requirements,
    preferredCommunication,
    selectedPackage,
    attribution,
  } = parsed.data;

  if (checkDuplicateSubmission("contact", email, requirements)) {
    return NextResponse.json(
      {
        ok: false,
        code: "DUPLICATE_SUBMISSION",
        error:
          "We already received this enquiry moments ago. Please wait before submitting again.",
      },
      { status: 409 }
    );
  }

  const qualification = qualifyLead({
    kind: "contact",
    country,
    estimatedBudget,
    projectDeadline,
    requiredServices,
    websiteUrl,
    requirementsLength: requirements.length,
  });

  const outcome = await deliverLead("contact", {
    name,
    email,
    company,
    country,
    websiteUrl: websiteUrl || "Not provided",
    requiredServices,
    estimatedBudget,
    projectDeadline,
    preferredCommunication,
    selectedPackage: selectedPackage || "None pre-selected",
    requirements,
    qualificationStage: qualification.stage,
    qualificationScore: qualification.score,
    qualificationSignals: qualification.signals,
    conversionType: "project_enquiry",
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
        "Your project enquiry has been logged. Our team will respond in writing via your selected communication channel with clear next steps.",
    },
    { status: 201 }
  );
}
