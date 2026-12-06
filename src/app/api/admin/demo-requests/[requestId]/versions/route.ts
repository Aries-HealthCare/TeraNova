import { NextResponse } from "next/server";
import { requireCommercialAuthorization } from "@/lib/commercial-auth.server";
import { extractClientIp } from "@/lib/rate-limit";
import {
  attachDemoPreviewVersion,
  revokeDemoPreviewVersion,
} from "@/lib/demo-requests.server";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "Referrer-Policy": "no-referrer",
};

export async function POST(
  request: Request,
  context: { params: Promise<{ requestId: string }> }
) {
  const auth = requireCommercialAuthorization(request, ["demo:attach_preview"]);
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error, code: auth.code },
      { status: auth.status, headers: NO_STORE_HEADERS }
    );
  }

  const { requestId } = await context.params;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const highlights = Array.isArray(body.highlights)
    ? body.highlights.filter((h): h is string => typeof h === "string")
    : typeof body.highlights === "string"
      ? body.highlights
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

  const result = await attachDemoPreviewVersion({
    actor: auth.actor,
    requestId,
    title: typeof body.title === "string" ? body.title : "",
    previewUrl: typeof body.previewUrl === "string" ? body.previewUrl : "",
    designExplanation:
      typeof body.designExplanation === "string" ? body.designExplanation : "",
    highlights,
    desktopScreenshotAssetId:
      typeof body.desktopScreenshotAssetId === "string"
        ? body.desktopScreenshotAssetId
        : undefined,
    mobileScreenshotAssetId:
      typeof body.mobileScreenshotAssetId === "string"
        ? body.mobileScreenshotAssetId
        : undefined,
    reviewInstructions:
      typeof body.reviewInstructions === "string"
        ? body.reviewInstructions
        : undefined,
    expiresInDays:
      typeof body.expiresInDays === "number" ? body.expiresInDays : undefined,
    shareImmediately: body.shareImmediately !== false,
    ip: extractClientIp(request),
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, code: result.code },
      { status: result.status, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(result, { status: 201, headers: NO_STORE_HEADERS });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ requestId: string }> }
) {
  const auth = requireCommercialAuthorization(request, ["demo:attach_preview"]);
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error, code: auth.code },
      { status: auth.status, headers: NO_STORE_HEADERS }
    );
  }

  const { requestId } = await context.params;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const versionId = typeof body.versionId === "string" ? body.versionId.trim() : "";
  if (!versionId) {
    return NextResponse.json(
      { error: "versionId is required." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const res = await revokeDemoPreviewVersion({
    actor: auth.actor,
    requestId,
    versionId,
    reason: typeof body.reason === "string" ? body.reason : undefined,
    ip: extractClientIp(request),
  });

  if (!res.ok) {
    return NextResponse.json(
      { error: res.error },
      { status: res.status, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json({ ok: true, revokedVersionId: versionId }, { status: 200, headers: NO_STORE_HEADERS });
}
