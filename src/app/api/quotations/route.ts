import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import {
  recordSecurityAuditLog,
  requireCommercialAuthorization,
} from "@/lib/commercial-auth.server";
import { PersistenceNotConfiguredError } from "@/lib/persistence.server";
import {
  createQuotationDraft,
  requiredPermissionsForQuotationRequest,
} from "@/lib/quotation.server";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "Referrer-Policy": "no-referrer",
} as const;

const createDraftQuotationSchema = z.object({
  countryCode: z.string().trim().min(2).max(4),
  verifiedBillingCountry: z.string().trim().min(2).max(4).optional(),
  detectedGeoCountry: z.string().trim().min(2).max(4).optional(),
  packageId: z.enum([
    "business-launch",
    "business-accelerator",
    "digital-transformation",
  ]),
  customerName: z.string().trim().min(2).max(100),
  customerEmail: z.string().trim().email().max(150),
  company: z.string().trim().max(120).optional(),
  customerTaxId: z.string().trim().max(64).optional(),
  taxIncluded: z.boolean().optional().default(false),
  discountTier: z
    .enum(["none", "introductory", "acquisition", "founder_approved"])
    .optional()
    .default("none"),
  discountPercent: z.number().min(0).max(15).optional().default(0),
  customBaseAmount: z.number().positive().optional(),
  validDays: z.number().int().min(1).max(90).optional().default(14),
});

/**
 * GET /api/quotations
 * Disabled for raw URL token decoding to prevent PII/token leakage in URLs,
 * logs, browser history, analytics, and Referer headers.
 * Customers must use POST /api/quotations/access with email verification.
 */
export async function GET() {
  return NextResponse.json(
    {
      ok: false,
      code: "USE_POST_ACCESS_VERIFICATION",
      error:
        "Quotation details require POST verification at /api/quotations/access to protect customer privacy.",
    },
    { status: 405, headers: NO_STORE_HEADERS }
  );
}

/**
 * POST /api/quotations
 * Creates a durable quotation in `draft` status (NEVER auto-accepted).
 * Strictly fail-closed: requires authenticated commercial RBAC authorization.
 * Public visitors cannot create, discount, or approve quotations directly.
 */
export async function POST(request: Request) {
  const clientIp = extractClientIp(request);
  const limit = checkRateLimit(`quotations:create:${clientIp}`, 20, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, code: "RATE_LIMITED", error: "Too many quotation requests." },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          "Retry-After": String(limit.retryAfterSeconds),
        },
      }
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

  const parsed = createDraftQuotationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION_ERROR",
        error: "Invalid quotation request fields.",
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const requiredPerms = requiredPermissionsForQuotationRequest({
    discountTier: parsed.data.discountTier,
    discountPercent: parsed.data.discountPercent,
    customBaseAmount: parsed.data.customBaseAmount,
    validDays: parsed.data.validDays,
  });

  // FAIL CLOSED: always requires valid commercial RBAC authentication & permissions
  const auth = requireCommercialAuthorization(request, requiredPerms);
  if (!auth.ok) {
    await recordSecurityAuditLog({
      actorId: "unauthenticated",
      actorRole: "anonymous",
      action: "quotation_create_draft",
      resourceType: "quotation",
      resourceId: "new",
      ip: clientIp,
      outcome: "denied",
      detail: { code: auth.code, requiredPerms },
    });
    return NextResponse.json(
      { ok: false, code: auth.code, error: auth.error },
      { status: auth.status, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const created = await createQuotationDraft({
      actor: auth.actor,
      clientIp,
      countryCode: parsed.data.countryCode,
      verifiedBillingCountry:
        parsed.data.verifiedBillingCountry ?? parsed.data.countryCode,
      detectedGeoCountry: parsed.data.detectedGeoCountry ?? null,
      packageId: parsed.data.packageId,
      customerName: parsed.data.customerName,
      customerEmail: parsed.data.customerEmail,
      company: parsed.data.company,
      customerTaxId: parsed.data.customerTaxId,
      taxIncluded: parsed.data.taxIncluded,
      discountTier: parsed.data.discountTier,
      discountPercent: parsed.data.discountPercent,
      customBaseAmount: parsed.data.customBaseAmount,
      validDays: parsed.data.validDays,
    });

    if (!created.ok) {
      return NextResponse.json(
        { ok: false, code: created.code, error: created.error },
        { status: created.status, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        quotation: created.quotation,
      },
      { status: 201, headers: NO_STORE_HEADERS }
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
      { ok: false, code: "INTERNAL_ERROR", error: "Could not create quotation." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
