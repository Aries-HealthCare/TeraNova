import { NextResponse } from "next/server";
import { requireCommercialAuthorization } from "@/lib/commercial-auth.server";
import { extractClientIp } from "@/lib/rate-limit";
import { downloadDemoAssetForAdmin } from "@/lib/demo-requests.server";

export async function GET(
  request: Request,
  context: { params: Promise<{ requestId: string; assetId: string }> }
) {
  const auth = requireCommercialAuthorization(request, ["demo:read"]);
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error, code: auth.code },
      { status: auth.status, headers: { "Cache-Control": "private, no-store" } }
    );
  }

  const { requestId, assetId } = await context.params;
  const result = await downloadDemoAssetForAdmin({
    actor: auth.actor,
    requestId,
    assetId,
    ip: extractClientIp(request),
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status, headers: { "Cache-Control": "private, no-store" } }
    );
  }

  // Strictly serve uploaded files as attachments inside a sandboxed CSP (zero inline SVG/script execution)
  return new NextResponse(new Uint8Array(result.buffer), {
    status: 200,
    headers: {
      "Content-Type": result.mimeType,
      "Content-Disposition": `attachment; filename="${result.filename}"`,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "sandbox; default-src 'none'",
      "Cache-Control": "private, no-store, max-age=0",
      "Referrer-Policy": "no-referrer",
    },
  });
}
