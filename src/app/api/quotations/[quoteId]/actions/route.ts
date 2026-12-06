import { NextResponse } from "next/server";
import { z } from "zod";
import { siteConfig } from "@/config/site";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import {
  recordSecurityAuditLog,
  requireCommercialAuthorization,
  type CommercialPermission,
} from "@/lib/commercial-auth.server";
import { PersistenceNotConfiguredError } from "@/lib/persistence.server";
import {
  approveAlternativeSettlement,
  approveOrIssueQuotation,
  revokeOrCancelQuotation,
} from "@/lib/quotation.server";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "Referrer-Policy": "no-referrer",
} as const;

const actionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("approve") }),
  z.object({ action: z.literal("issue") }),
  z.object({
    action: z.literal("approve_settlement"),
    settlementCurrency: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{3}$/),
    approvedExchangeRate: z.number().positive(),
    conversionFeeMajor: z.number().min(0).optional().default(0),
    rateSourceNote: z.string().trim().min(3).max(200),
  }),
  z.object({ action: z.literal("revoke") }),
  z.object({ action: z.literal("cancel") }),
  z.object({
    action: z.literal("supersede"),
    supersededByQuoteId: z.string().trim().min(4).max(80).optional(),
  }),
]);

export async function POST(
  request: Request,
  context: { params: Promise<{ quoteId: string }> }
) {
  const { quoteId } = await context.params;
  const clientIp = extractClientIp(request);

  const limit = checkRateLimit(`quotations:action:${clientIp}`, 30, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, code: "RATE_LIMITED", error: "Too many commercial action requests." },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, code: "INVALID_JSON", error: "Invalid JSON payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION_ERROR", error: "Invalid quotation action payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const permMap: Record<z.infer<typeof actionSchema>["action"], CommercialPermission> = {
    approve: "quotation:approve",
    issue: "quotation:issue",
    approve_settlement: "quotation:alt_settlement",
    revoke: "quotation:revoke",
    cancel: "quotation:cancel",
    supersede: "quotation:cancel",
  };

  const auth = requireCommercialAuthorization(request, [permMap[parsed.data.action]]);
  if (!auth.ok) {
    await recordSecurityAuditLog({
      actorId: "unauthenticated",
      actorRole: "anonymous",
      action: `quotation_${parsed.data.action}`,
      resourceType: "quotation",
      resourceId: quoteId,
      ip: clientIp,
      outcome: "denied",
      detail: { code: auth.code },
    });
    return NextResponse.json(
      { ok: false, code: auth.code, error: auth.error },
      { status: auth.status, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const data = parsed.data;
    if (data.action === "approve" || data.action === "issue") {
      const res = await approveOrIssueQuotation({
        actor: auth.actor,
        clientIp,
        quoteId,
        targetStatus: data.action === "approve" ? "approved" : "issued",
      });

      if (!res.ok) {
        return NextResponse.json(
          { ok: false, code: res.code, error: res.error },
          { status: res.status, headers: NO_STORE_HEADERS }
        );
      }

      return NextResponse.json(
        {
          ok: true,
          quotation: res.quotation,
          ...(res.opaqueAccessToken
            ? {
                accessToken: res.opaqueAccessToken,
                // Opaque portal link contains zero customer PII
                customerPortalUrl: `${siteConfig.url}/pay#access=${encodeURIComponent(
                  res.opaqueAccessToken
                )}`,
              }
            : {}),
        },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    }

    if (data.action === "approve_settlement") {
      const res = await approveAlternativeSettlement({
        actor: auth.actor,
        clientIp,
        quoteId,
        settlementCurrency: data.settlementCurrency,
        approvedExchangeRate: data.approvedExchangeRate,
        conversionFeeMajor: data.conversionFeeMajor,
        rateSourceNote: data.rateSourceNote,
      });

      if (!res.ok) {
        return NextResponse.json(
          { ok: false, code: res.code, error: res.error },
          { status: res.status, headers: NO_STORE_HEADERS }
        );
      }

      return NextResponse.json(
        { ok: true, settlementApproval: res.approval },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    }

    const res = await revokeOrCancelQuotation({
      actor: auth.actor,
      clientIp,
      quoteId,
      action: data.action,
      supersededByQuoteId:
        data.action === "supersede" ? data.supersededByQuoteId : undefined,
    });

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, code: res.code, error: res.error },
        { status: res.status, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { ok: true, quotation: res.quotation },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    if (err instanceof PersistenceNotConfiguredError) {
      return NextResponse.json(
        {
          ok: false,
          code: "PERSISTENCE_NOT_CONFIGURED",
          error: "Quotation persistence is currently unavailable.",
        },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { ok: false, code: "INTERNAL_ERROR", error: "Quotation action failed." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
