import { NextResponse } from "next/server";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import { requireCommercialAuthorization } from "@/lib/commercial-auth.server";
import { uploadDemoAsset } from "@/lib/demo-requests.server";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "Referrer-Policy": "no-referrer",
};

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rl = checkRateLimit(`demo-asset:${ip}`, 40, 15 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many file upload requests. Please wait a moment." },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart/form-data upload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const fileEntry = formData.get("file");
  if (!(fileEntry instanceof File)) {
    return NextResponse.json(
      { error: "No file provided in upload payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const category = String(formData.get("category") || "company_logo");
  const draftToken = String(formData.get("draftToken") || "").trim() || undefined;
  const reviewToken = String(formData.get("reviewToken") || "").trim() || undefined;
  const requestId = String(formData.get("requestId") || "").trim() || undefined;
  const ownershipConfirmed =
    String(formData.get("ownershipConfirmed") || "").toLowerCase() === "true";

  let adminActor = undefined;
  if (requestId && !draftToken && !reviewToken) {
    const auth = requireCommercialAuthorization(request, ["demo:manage"]);
    if (!auth.ok) {
      return NextResponse.json(
        { error: auth.error, code: auth.code },
        { status: auth.status, headers: NO_STORE_HEADERS }
      );
    }
    adminActor = auth.actor;
  }

  const arrayBuffer = await fileEntry.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const result = await uploadDemoAsset({
    draftToken,
    reviewToken,
    adminActor,
    requestId,
    category,
    filename: fileEntry.name || "asset",
    mimeType: fileEntry.type || "application/octet-stream",
    buffer,
    ownershipConfirmed,
    ip,
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, code: result.code },
      { status: result.status, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(result, { status: 201, headers: NO_STORE_HEADERS });
}
