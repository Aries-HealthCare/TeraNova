import { NextResponse } from "next/server";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import { trackDemoRequestByToken } from "@/lib/demo-requests.server";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "Referrer-Policy": "no-referrer",
};

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = checkRateLimit(`demo-track:${ip}`, 30, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many tracking requests. Please try again shortly." },
      { status: 429, headers: NO_STORE_HEADERS }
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

  const trackingToken =
    typeof body.trackingToken === "string" ? body.trackingToken.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";

  if (!trackingToken || !email) {
    return NextResponse.json(
      { error: "Tracking token and business email are required." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const res = await trackDemoRequestByToken({ trackingToken, email });
  if (!res.ok) {
    return NextResponse.json(
      { error: res.error, code: res.code },
      { status: res.status, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(res, { status: 200, headers: NO_STORE_HEADERS });
}
