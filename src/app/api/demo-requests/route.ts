import { NextResponse } from "next/server";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import { submitDemoRequest } from "@/lib/demo-requests.server";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "Referrer-Policy": "no-referrer",
};

export async function GET() {
  return NextResponse.json(
    {
      error: "Use POST /api/demo-requests to submit a discovery brief, or POST /api/demo-requests/track to inspect status.",
    },
    { status: 405, headers: NO_STORE_HEADERS }
  );
}

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = checkRateLimit(`demo-submit:${ip}`, 12, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many demo requests from this connection. Please wait a few minutes and try again." },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  // Explicitly strip/ignore any client-supplied pricing amounts or internal statuses
  if (
    "customAmount" in body ||
    "quotedAmount" in body ||
    "status" in body
  ) {
    delete body.customAmount;
    delete body.quotedAmount;
    delete body.status;
  }

  const result = await submitDemoRequest({
    draftToken: typeof body.draftToken === "string" ? body.draftToken : undefined,
    brief: body.brief,
    attribution:
      body.attribution && typeof body.attribution === "object"
        ? (body.attribution as Record<string, unknown>)
        : undefined,
    idempotencyKey:
      typeof body.idempotencyKey === "string" ? body.idempotencyKey : undefined,
    honeypot: typeof body.website_hp === "string" ? body.website_hp : undefined,
    ip,
  });

  if (!result.ok) {
    return NextResponse.json(
      {
        error: result.error,
        code: result.code,
        fieldErrors: result.fieldErrors,
      },
      { status: result.status, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(result, {
    status: result.duplicate ? 200 : 201,
    headers: NO_STORE_HEADERS,
  });
}
