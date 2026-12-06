import { NextResponse } from "next/server";
import { requireCommercialAuthorization } from "@/lib/commercial-auth.server";
import { extractClientIp } from "@/lib/rate-limit";
import {
  getAdminDemoRequestDetail,
  updateAdminDemoRequest,
} from "@/lib/demo-requests.server";
import { PersistenceNotConfiguredError } from "@/lib/persistence.server";
import type { DemoPriority } from "@/lib/demo-types";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "Referrer-Policy": "no-referrer",
};

export async function GET(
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
    const detail = await getAdminDemoRequestDetail(requestId);
    if (!detail) {
      return NextResponse.json(
        { error: "Demo request not found." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(detail, { status: 200, headers: NO_STORE_HEADERS });
  } catch (err) {
    if (err instanceof PersistenceNotConfiguredError) {
      return NextResponse.json(
        { error: "Durable persistence is not configured." },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { error: "Could not load demo request details." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ requestId: string }> }
) {
  const auth = requireCommercialAuthorization(request, ["demo:manage"]);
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

  const priority =
    body.priority === "low" ||
    body.priority === "normal" ||
    body.priority === "high" ||
    body.priority === "urgent"
      ? (body.priority as DemoPriority)
      : undefined;

  const result = await updateAdminDemoRequest({
    actor: auth.actor,
    requestId,
    nextStatus: typeof body.nextStatus === "string" ? body.nextStatus : undefined,
    priority,
    assignedTo:
      body.assignedTo === undefined
        ? undefined
        : typeof body.assignedTo === "string"
          ? body.assignedTo.trim() || null
          : null,
    followUpAt:
      body.followUpAt === undefined
        ? undefined
        : typeof body.followUpAt === "string"
          ? body.followUpAt.trim() || null
          : null,
    demoCostEstimateMajor:
      typeof body.demoCostEstimateMajor === "number"
        ? body.demoCostEstimateMajor
        : undefined,
    internalNote:
      typeof body.internalNote === "string" ? body.internalNote : undefined,
    customerMessage:
      typeof body.customerMessage === "string" ? body.customerMessage : undefined,
    ip: extractClientIp(request),
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, code: result.code },
      { status: result.status, headers: NO_STORE_HEADERS }
    );
  }

  return NextResponse.json(result, { status: 200, headers: NO_STORE_HEADERS });
}
