import { NextResponse } from "next/server";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import { resumeDemoDraft, saveDemoDraft } from "@/lib/demo-requests.server";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "Referrer-Policy": "no-referrer",
};

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = checkRateLimit(`demo-draft:${ip}`, 45, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Please wait briefly before saving again." },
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

  const action = typeof body.action === "string" ? body.action : "save";

  if (action === "resume") {
    const draftToken = typeof body.draftToken === "string" ? body.draftToken.trim() : "";
    if (!draftToken) {
      return NextResponse.json(
        { error: "Draft resume token is required." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    const res = await resumeDemoDraft({
      draftToken,
      email: typeof body.email === "string" ? body.email : undefined,
    });
    if (!res.ok) {
      return NextResponse.json(
        { error: res.error, code: res.code },
        { status: res.status, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(res, { status: 200, headers: NO_STORE_HEADERS });
  }

  const saved = await saveDemoDraft({
    draftToken: typeof body.draftToken === "string" ? body.draftToken : undefined,
    brief: body.brief,
    attribution:
      body.attribution && typeof body.attribution === "object"
        ? (body.attribution as Record<string, unknown>)
        : undefined,
    ip,
  });

  if (!saved.ok) {
    return NextResponse.json(
      { error: saved.error, code: saved.code, fieldErrors: saved.fieldErrors },
      { status: saved.status, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(saved, { status: 200, headers: NO_STORE_HEADERS });
}
