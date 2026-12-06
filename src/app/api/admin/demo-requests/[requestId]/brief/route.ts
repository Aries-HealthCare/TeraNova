import { NextResponse } from "next/server";
import { requireCommercialAuthorization } from "@/lib/commercial-auth.server";
import { generateAdminDemoBrief } from "@/lib/demo-requests.server";
import { PersistenceNotConfiguredError } from "@/lib/persistence.server";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "Referrer-Policy": "no-referrer",
};

export async function POST(
  request: Request,
  context: { params: Promise<{ requestId: string }> }
) {
  const auth = requireCommercialAuthorization(request, ["demo:read"]);
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error, code: auth.code },
      { status: auth.status, headers: NO_STORE_HEADERS }
    );
  }

  const { requestId } = await context.params;
  try {
    const generated = await generateAdminDemoBrief(requestId);
    if (!generated) {
      return NextResponse.json(
        { error: "Demo request not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(generated, { status: 200, headers: NO_STORE_HEADERS });
  } catch (err) {
    if (err instanceof PersistenceNotConfiguredError) {
      return NextResponse.json(
        { error: "Durable persistence is not configured." },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { error: "Failed to generate development brief." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
