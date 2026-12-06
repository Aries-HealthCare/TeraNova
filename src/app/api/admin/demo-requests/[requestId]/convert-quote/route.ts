import { NextResponse } from "next/server";
import { requireCommercialAuthorization } from "@/lib/commercial-auth.server";
import { extractClientIp } from "@/lib/rate-limit";
import { convertDemoToAuthorisedQuotation } from "@/lib/demo-requests.server";
import type { PackageTierId } from "@/config/pricing-engine";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "Referrer-Policy": "no-referrer",
};

export async function POST(
  request: Request,
  context: { params: Promise<{ requestId: string }> }
) {
  const auth = requireCommercialAuthorization(request, [
    "demo:convert_quote",
    "quotation:create_draft",
  ]);
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error, code: auth.code },
      { status: auth.status, headers: NO_STORE_HEADERS }
    );
  }

  const { requestId } = await context.params;
  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    body = {};
  }

  const pkg =
    body.packageId === "business-launch" ||
    body.packageId === "business-accelerator" ||
    body.packageId === "digital-transformation"
      ? (body.packageId as PackageTierId)
      : undefined;

  const discountTier =
    body.discountTier === "introductory" ||
    body.discountTier === "acquisition" ||
    body.discountTier === "founder_approved"
      ? body.discountTier
      : "none";

  const result = await convertDemoToAuthorisedQuotation({
    actor: auth.actor,
    requestId,
    packageId: pkg,
    discountTier,
    discountPercent:
      typeof body.discountPercent === "number" ? body.discountPercent : 0,
    validityDays: typeof body.validityDays === "number" ? body.validityDays : 14,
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
