import { NextResponse } from "next/server";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import {
  submitDemoReviewDecision,
  verifyAndAccessDemoReview,
} from "@/lib/demo-requests.server";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "Referrer-Policy": "no-referrer",
};

export async function POST(
  request: Request,
  context: { params: Promise<{ token: string }> }
) {
  const ip = extractClientIp(request);
  const rl = checkRateLimit(`demo-review:${ip}`, 30, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many review attempts. Please wait briefly." },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  const { token } = await context.params;
  if (!token || token.length < 16) {
    return NextResponse.json(
      { error: "Invalid private demo review link." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!email) {
    return NextResponse.json(
      { error: "Please enter the business email associated with this demo request." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const action = typeof body.action === "string" ? body.action : "verify";

  if (action === "verify") {
    const res = await verifyAndAccessDemoReview({ reviewToken: token, email, ip });
    if (!res.ok) {
      return NextResponse.json(
        { error: res.error, code: res.code },
        { status: res.status, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(res, { status: 200, headers: NO_STORE_HEADERS });
  }

  if (
    action === "approve" ||
    action === "changes_requested" ||
    action === "discussion_requested" ||
    action === "not_ready"
  ) {
    const res = await submitDemoReviewDecision({
      reviewToken: token,
      email,
      action,
      feedback: body.feedback,
      discussionNote:
        typeof body.discussionNote === "string" ? body.discussionNote : undefined,
      ip,
    });
    if (!res.ok) {
      return NextResponse.json(
        { error: res.error, code: res.code },
        { status: res.status, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(res, { status: 200, headers: NO_STORE_HEADERS });
  }

  return NextResponse.json(
    { error: "Unsupported review action." },
    { status: 400, headers: NO_STORE_HEADERS }
  );
}
