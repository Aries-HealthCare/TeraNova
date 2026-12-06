import { NextResponse } from "next/server";
import { requireCommercialAuthorization } from "@/lib/commercial-auth.server";
import { listAdminDemoRequests } from "@/lib/demo-requests.server";
import { PersistenceNotConfiguredError } from "@/lib/persistence.server";
import { getDemoStorageStatus } from "@/lib/demo-storage.server";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "Referrer-Policy": "no-referrer",
};

export async function GET(request: Request) {
  const auth = requireCommercialAuthorization(request, ["demo:read"]);
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error, code: auth.code },
      { status: auth.status, headers: NO_STORE_HEADERS }
    );
  }

  const url = new URL(request.url);
  try {
    const data = await listAdminDemoRequests({
      search: url.searchParams.get("search") || undefined,
      country: url.searchParams.get("country") || undefined,
      industry: url.searchParams.get("industry") || undefined,
      packageId: url.searchParams.get("packageId") || undefined,
      status: url.searchParams.get("status") || undefined,
      priority: url.searchParams.get("priority") || undefined,
      dateFrom: url.searchParams.get("dateFrom") || undefined,
      dateTo: url.searchParams.get("dateTo") || undefined,
    });

    return NextResponse.json(
      {
        actor: {
          email: auth.actor.email,
          role: auth.actor.role,
        },
        storageStatus: getDemoStorageStatus(),
        ...data,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    if (err instanceof PersistenceNotConfiguredError) {
      return NextResponse.json(
        { error: "Durable database persistence is not configured.", code: "PERSISTENCE_NOT_CONFIGURED" },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { error: "Failed to load demo requests." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
