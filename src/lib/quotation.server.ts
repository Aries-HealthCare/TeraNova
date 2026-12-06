import crypto from "crypto";
import { z } from "zod";
import {
  getCountryPricingByIso,
  type DiscountTierId,
  type PackageTierId,
} from "@/config/pricing-engine";
import {
  calculateDiscountedQuotation,
  calculateExactSplitDeposit,
} from "@/lib/quotation";
import {
  dbQuery,
  withTransaction,
  type SqlExecutor,
} from "@/lib/persistence.server";
import { getQuotationSigningSecrets } from "@/lib/security-config.server";
import {
  hasPermission,
  hashIpForAudit,
  recordSecurityAuditLog,
  type CommercialActor,
  type CommercialPermission,
} from "@/lib/commercial-auth.server";

export type QuotationStatus =
  | "requested"
  | "draft"
  | "approved"
  | "issued"
  | "customer_accepted"
  | "deposit_pending"
  | "deposit_paid"
  | "balance_pending"
  | "fully_paid"
  | "expired"
  | "rejected"
  | "cancelled"
  | "superseded"
  | "refunded";

export const ALLOWED_QUOTATION_TRANSITIONS: Record<
  QuotationStatus,
  readonly QuotationStatus[]
> = {
  requested: ["draft", "rejected", "cancelled"],
  draft: ["approved", "rejected", "cancelled", "superseded"],
  approved: ["issued", "cancelled", "superseded"],
  issued: ["customer_accepted", "expired", "rejected", "cancelled", "superseded"],
  customer_accepted: ["deposit_pending", "deposit_paid", "cancelled", "superseded"],
  deposit_pending: ["deposit_paid", "cancelled", "superseded"],
  deposit_paid: ["balance_pending", "fully_paid", "refunded"],
  balance_pending: ["fully_paid", "refunded"],
  fully_paid: ["refunded"],
  expired: ["superseded"],
  rejected: [],
  cancelled: [],
  superseded: [],
  refunded: [],
};

export const QUOTATION_TERMS_VERSION = "2026-12-v1";

export function getCurrencyDecimals(currencyCode: string): 0 | 2 | 3 {
  const c = currencyCode.trim().toUpperCase();
  if (c === "JPY" || c === "KRW" || c === "VND" || c === "CLP") return 0;
  if (c === "KWD" || c === "BHD" || c === "OMR" || c === "JOD" || c === "TND") {
    return 3;
  }
  return 2;
}

export function minorToMajor(minor: number, decimals: 0 | 2 | 3): number {
  const factor = Math.pow(10, decimals);
  return minor / factor;
}

export function majorToMinor(major: number, decimals: 0 | 2 | 3): number {
  const factor = Math.pow(10, decimals);
  return Math.round(major * factor);
}

export interface DurableQuotation {
  quoteId: string;
  version: number;
  status: QuotationStatus;
  countryCode: string;
  countryName: string;
  verifiedBillingCountry: string;
  detectedGeoCountry: string | null;
  packageId: PackageTierId;
  quotedCurrency: string;
  currencyDecimals: 0 | 2 | 3;
  listAmountMinor: number;
  discountTier: DiscountTierId;
  discountPercent: number;
  discountAmountMinor: number;
  finalAmountMinor: number;
  minimumProfitableFloorMinor: number;
  depositAmountMinor: number;
  balanceAmountMinor: number;
  taxTreatment: string;
  taxMode: string;
  taxIncluded: boolean;
  customerTaxId: string | null;
  customerName: string;
  customerEmail: string;
  company: string | null;
  pricingEffectiveDate: string;
  termsVersion: string;
  accessRevokedAt: string | null;
  approvedBy: string | null;
  approvedRole: string | null;
  approvedAt: string | null;
  issuedAt: string | null;
  expiresAt: string;
  customerAcceptedAt: string | null;
  acceptedSnapshotJson: string | null;
  supersededByQuoteId: string | null;
  legacyMigrated: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface SettlementApprovalRecord {
  approvalId: string;
  quoteId: string;
  quotedCurrency: string;
  quotedTotalMinor: number;
  settlementCurrency: string;
  settlementCurrencyDecimals: 0 | 2 | 3;
  approvedExchangeRate: string;
  conversionFeeMinor: number;
  settlementTotalMinor: number;
  settlementDepositMinor: number;
  settlementBalanceMinor: number;
  conversionTimestamp: string;
  rateSourceNote: string;
  approvedBy: string;
  approvedRole: string;
  customerAcceptedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

/**
 * Legacy v1 signed quotation shape (supported strictly for historical preservation/migration).
 */
export const legacySignedQuotationSchema = z.object({
  quoteId: z.string().min(6).max(80),
  countryCode: z.string().min(2).max(4),
  countryName: z.string().min(2).max(120),
  packageId: z.enum([
    "business-launch",
    "business-accelerator",
    "digital-transformation",
  ]),
  quotedCurrency: z.string().regex(/^[A-Z]{3}$/),
  listAmount: z.number().positive(),
  discountTier: z.enum([
    "none",
    "introductory",
    "acquisition",
    "founder_approved",
  ]),
  discountPercent: z.number().min(0).max(15),
  discountAmount: z.number().min(0),
  finalAmount: z.number().positive(),
  depositAmount: z.number().positive(),
  balanceAmount: z.number().min(0),
  settlementCurrency: z.string().regex(/^[A-Z]{3}$/),
  settlementDepositAmount: z.number().positive(),
  settlementApprovalNote: z.string().max(300).optional(),
  customerName: z.string().min(2).max(120),
  customerEmail: z.string().email().max(150),
  company: z.string().max(120).optional(),
  issuedAt: z.string().min(10),
  expiresAt: z.string().min(10),
  pricingEffectiveDate: z.string().min(8),
  status: z.enum(["issued", "accepted"]),
});

export type LegacySignedQuotationRecord = z.infer<
  typeof legacySignedQuotationSchema
>;

function mapQuotationRow(row: Record<string, unknown>): DurableQuotation {
  return {
    quoteId: String(row.quote_id),
    version: Number(row.version),
    status: String(row.status) as QuotationStatus,
    countryCode: String(row.country_code),
    countryName: String(row.country_name),
    verifiedBillingCountry: String(row.verified_billing_country),
    detectedGeoCountry: row.detected_geo_country
      ? String(row.detected_geo_country)
      : null,
    packageId: String(row.package_id) as PackageTierId,
    quotedCurrency: String(row.quoted_currency),
    currencyDecimals: Number(row.currency_decimals) as 0 | 2 | 3,
    listAmountMinor: Number(row.list_amount_minor),
    discountTier: String(row.discount_tier) as DiscountTierId,
    discountPercent: Number(row.discount_percent),
    discountAmountMinor: Number(row.discount_amount_minor),
    finalAmountMinor: Number(row.final_amount_minor),
    minimumProfitableFloorMinor: Number(row.minimum_profitable_floor_minor),
    depositAmountMinor: Number(row.deposit_amount_minor),
    balanceAmountMinor: Number(row.balance_amount_minor),
    taxTreatment: String(row.tax_treatment),
    taxMode: String(row.tax_mode),
    taxIncluded: Boolean(Number(row.tax_included)),
    customerTaxId: row.customer_tax_id ? String(row.customer_tax_id) : null,
    customerName: String(row.customer_name),
    customerEmail: String(row.customer_email),
    company: row.company ? String(row.company) : null,
    pricingEffectiveDate: String(row.pricing_effective_date),
    termsVersion: String(row.terms_version),
    accessRevokedAt: row.access_revoked_at ? String(row.access_revoked_at) : null,
    approvedBy: row.approved_by ? String(row.approved_by) : null,
    approvedRole: row.approved_role ? String(row.approved_role) : null,
    approvedAt: row.approved_at ? String(row.approved_at) : null,
    issuedAt: row.issued_at ? String(row.issued_at) : null,
    expiresAt: String(row.expires_at),
    customerAcceptedAt: row.customer_accepted_at
      ? String(row.customer_accepted_at)
      : null,
    acceptedSnapshotJson: row.accepted_snapshot_json
      ? String(row.accepted_snapshot_json)
      : null,
    supersededByQuoteId: row.superseded_by_quote_id
      ? String(row.superseded_by_quote_id)
      : null,
    legacyMigrated: Boolean(Number(row.legacy_migrated)),
    createdBy: String(row.created_by),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapSettlementRow(
  row: Record<string, unknown>
): SettlementApprovalRecord {
  return {
    approvalId: String(row.approval_id),
    quoteId: String(row.quote_id),
    quotedCurrency: String(row.quoted_currency),
    quotedTotalMinor: Number(row.quoted_total_minor),
    settlementCurrency: String(row.settlement_currency),
    settlementCurrencyDecimals: Number(row.settlement_currency_decimals) as
      | 0
      | 2
      | 3,
    approvedExchangeRate: String(row.approved_exchange_rate),
    conversionFeeMinor: Number(row.conversion_fee_minor),
    settlementTotalMinor: Number(row.settlement_total_minor),
    settlementDepositMinor: Number(row.settlement_deposit_minor),
    settlementBalanceMinor: Number(row.settlement_balance_minor),
    conversionTimestamp: String(row.conversion_timestamp),
    rateSourceNote: String(row.rate_source_note),
    approvedBy: String(row.approved_by),
    approvedRole: String(row.approved_role),
    customerAcceptedAt: row.customer_accepted_at
      ? String(row.customer_accepted_at)
      : null,
    revokedAt: row.revoked_at ? String(row.revoked_at) : null,
    createdAt: String(row.created_at),
  };
}

export function canTransitionQuotationStatus(
  from: QuotationStatus,
  to: QuotationStatus
): boolean {
  return ALLOWED_QUOTATION_TRANSITIONS[from]?.includes(to) ?? false;
}

export function hashOpaqueAccessToken(rawToken: string): string {
  const signing = getQuotationSigningSecrets();
  if (!signing.configured) {
    throw new Error(
      signing.reason || "Dedicated QUOTATION_SIGNING_SECRET is not configured."
    );
  }
  return crypto
    .createHmac("sha256", signing.primary)
    .update(`opaque-quote-access:${rawToken.trim()}`)
    .digest("hex");
}

function hashOpaqueAccessTokenWithSecret(
  rawToken: string,
  secret: string
): string {
  return crypto
    .createHmac("sha256", secret)
    .update(`opaque-quote-access:${rawToken.trim()}`)
    .digest("hex");
}

export function generateOpaqueAccessToken(): {
  rawToken: string;
  tokenHash: string;
} {
  // 256-bit high-entropy opaque token — contains ZERO PII, zero prices, zero discounts
  const rawToken = `tnq_${crypto.randomBytes(32).toString("base64url")}`;
  const tokenHash = hashOpaqueAccessToken(rawToken);
  return { rawToken, tokenHash };
}

/**
 * Computes required RBAC permissions for a quotation creation/modification request.
 */
export function requiredPermissionsForQuotationRequest(input: {
  discountTier: DiscountTierId;
  discountPercent: number;
  customBaseAmount?: number;
  validDays: number;
}): CommercialPermission[] {
  const perms: CommercialPermission[] = ["quotation:create_draft"];

  if (input.discountPercent > 0 || input.discountTier !== "none") {
    if (input.discountTier === "founder_approved" || input.discountPercent > 10) {
      perms.push("quotation:discount_15");
    } else if (
      input.discountTier === "acquisition" ||
      input.discountPercent > 5
    ) {
      perms.push("quotation:discount_10");
    } else {
      perms.push("quotation:discount_5");
    }
  }

  if (typeof input.customBaseAmount === "number") {
    perms.push("quotation:custom_price");
  }

  if (input.validDays > 30) {
    perms.push("quotation:extend_90d");
  } else if (input.validDays > 14) {
    perms.push("quotation:extend_30d");
  }

  return perms;
}

/**
 * Creates a new quotation in `draft` state (NEVER auto-accepted!).
 * Enforces RBAC permissions, country pricing, discount caps, and profitability floors.
 */
export async function createQuotationDraft(input: {
  actor: CommercialActor;
  clientIp: string;
  countryCode: string;
  verifiedBillingCountry: string;
  detectedGeoCountry?: string | null;
  packageId: PackageTierId;
  customerName: string;
  customerEmail: string;
  company?: string;
  customerTaxId?: string;
  taxIncluded?: boolean;
  discountTier?: DiscountTierId;
  discountPercent?: number;
  customBaseAmount?: number;
  validDays?: number;
}): Promise<
  | { ok: true; quotation: DurableQuotation }
  | { ok: false; status: 400 | 403 | 422 | 503; code: string; error: string }
> {
  const discountTier: DiscountTierId = input.discountTier ?? "none";
  const discountPercent = input.discountPercent ?? 0;
  const validDays = Math.min(90, Math.max(1, input.validDays ?? 14));

  const needed = requiredPermissionsForQuotationRequest({
    discountTier,
    discountPercent,
    customBaseAmount: input.customBaseAmount,
    validDays,
  });

  for (const perm of needed) {
    if (!hasPermission(input.actor.role, perm)) {
      await recordSecurityAuditLog({
        actorId: input.actor.userId,
        actorRole: input.actor.role,
        action: "quotation_create_draft",
        resourceType: "quotation",
        resourceId: "new",
        ip: input.clientIp,
        outcome: "denied",
        detail: { missingPermission: perm, discountTier, discountPercent },
      });
      return {
        ok: false,
        status: 403,
        code: "INSUFFICIENT_ROLE",
        error: "Your commercial role is not authorized for this discount or pricing action.",
      };
    }
  }

  // Validate commercial pricing against the VERIFIED billing country (never blindly IP geo)
  const pricing = getCountryPricingByIso(input.verifiedBillingCountry);
  const calc = calculateDiscountedQuotation({
    pricing,
    packageId: input.packageId,
    discountTier,
    requestedDiscountPercent: discountPercent,
    customBaseAmount: input.customBaseAmount,
  });

  if (!calc.ok) {
    return {
      ok: false,
      status: 422,
      code: calc.breachesProfitabilityFloor
        ? "PROFITABILITY_FLOOR_BREACHED"
        : "QUOTATION_POLICY_REJECTED",
      error: calc.error || "Quotation violated commercial pricing policy.",
    };
  }

  const decimals = pricing.currencyDecimals;
  const split = calculateExactSplitDeposit(calc.finalAmount, decimals);
  const listMinor = majorToMinor(calc.listAmount, decimals);
  const discountMinor = majorToMinor(calc.discountAmount, decimals);
  const floorMinor = majorToMinor(calc.minimumProfitableFloor, decimals);

  if (split.totalSubunits < floorMinor) {
    return {
      ok: false,
      status: 422,
      code: "PROFITABILITY_FLOOR_BREACHED",
      error: "Calculated final quotation breaches the approved profitability floor.",
    };
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + validDays * 86_400_000).toISOString();
  const dateStamp = now.toISOString().slice(0, 10).replace(/-/g, "");
  const quoteId = `TN-Q-${dateStamp}-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
  const nowIso = now.toISOString();

  // Explicit tax treatment statement (never claims zero-rated GST blindly without export verification)
  const taxTreatment =
    pricing.isoCode === "IN"
      ? input.taxIncluded
        ? "Inclusive of 18% Indian GST (formal GSTIN tax invoice)"
        : "Exclusive of 18% Indian GST (added on formal GSTIN tax invoice)"
      : `Exclusive of local taxes; international export tax treatment subject to verified ${pricing.countryName} billing jurisdiction and applicable LUT/reverse-charge rules.`;

  const quotation = await withTransaction(async (tx) => {
    await tx.query(
      `INSERT INTO quotations (
        quote_id, version, status, country_code, country_name,
        verified_billing_country, detected_geo_country, package_id,
        quoted_currency, currency_decimals, list_amount_minor,
        discount_tier, discount_percent, discount_amount_minor,
        final_amount_minor, minimum_profitable_floor_minor,
        deposit_amount_minor, balance_amount_minor,
        tax_treatment, tax_mode, tax_included, customer_tax_id,
        customer_name, customer_email, company,
        pricing_effective_date, terms_version,
        expires_at, created_by, created_at, updated_at
      ) VALUES (
        $1, $2, $3, $4, $5,
        $6, $7, $8,
        $9, $10, $11,
        $12, $13, $14,
        $15, $16,
        $17, $18,
        $19, $20, $21, $22,
        $23, $24, $25,
        $26, $27,
        $28, $29, $30, $31
      )`,
      [
        quoteId,
        1,
        "draft", // NEVER auto-accepted!
        pricing.isoCode,
        pricing.countryName,
        pricing.isoCode,
        input.detectedGeoCountry ?? null,
        input.packageId,
        pricing.currencyCode,
        decimals,
        listMinor,
        calc.discountTier,
        calc.appliedDiscountPercent,
        discountMinor,
        split.totalSubunits,
        floorMinor,
        split.depositSubunits,
        split.balanceSubunits,
        taxTreatment,
        pricing.taxDisplay.mode,
        input.taxIncluded ? 1 : 0,
        input.customerTaxId?.trim() || null,
        input.customerName.trim(),
        input.customerEmail.trim().toLowerCase(),
        input.company?.trim() || null,
        pricing.effectiveDate,
        QUOTATION_TERMS_VERSION,
        expiresAt,
        input.actor.userId,
        nowIso,
        nowIso,
      ]
    );

    const fetched = await tx.query(
      `SELECT * FROM quotations WHERE quote_id = $1`,
      [quoteId]
    );
    return mapQuotationRow(fetched.rows[0]);
  });

  await recordSecurityAuditLog({
    actorId: input.actor.userId,
    actorRole: input.actor.role,
    action: "quotation_create_draft",
    resourceType: "quotation",
    resourceId: quotation.quoteId,
    ip: input.clientIp,
    outcome: "allowed",
    detail: {
      countryCode: quotation.countryCode,
      packageId: quotation.packageId,
      discountTier: quotation.discountTier,
      discountPercent: quotation.discountPercent,
      finalAmountMinor: quotation.finalAmountMinor,
    },
  });

  return { ok: true, quotation };
}

/**
 * Transitions Draft -> Approved -> Issued (or Draft -> Approved, then Approved -> Issued)
 * and generates a 256-bit opaque access token whose SHA-256 HMAC hash is stored server-side.
 */
export async function approveOrIssueQuotation(input: {
  actor: CommercialActor;
  clientIp: string;
  quoteId: string;
  targetStatus: "approved" | "issued";
}): Promise<
  | { ok: true; quotation: DurableQuotation; opaqueAccessToken?: string }
  | { ok: false; status: 400 | 403 | 404 | 409 | 503; code: string; error: string }
> {
  const requiredPerm: CommercialPermission =
    input.targetStatus === "approved" ? "quotation:approve" : "quotation:issue";

  if (!hasPermission(input.actor.role, requiredPerm)) {
    return {
      ok: false,
      status: 403,
      code: "INSUFFICIENT_ROLE",
      error: "Commercial approval authority is required for this transition.",
    };
  }

  if (input.targetStatus === "issued") {
    const signing = getQuotationSigningSecrets();
    if (!signing.configured) {
      return {
        ok: false,
        status: 503,
        code: "SIGNING_SECRET_NOT_CONFIGURED",
        error: "Quotation issuance is unavailable until dedicated signing configuration is enabled.",
      };
    }
  }

  const result = await withTransaction(async (tx) => {
    const res = await tx.query(
      `SELECT * FROM quotations WHERE quote_id = $1 FOR UPDATE`,
      [input.quoteId]
    );
    if (res.rows.length === 0) {
      return {
        ok: false as const,
        status: 404 as const,
        code: "QUOTATION_NOT_FOUND",
        error: "Quotation not found.",
      };
    }

    const current = mapQuotationRow(res.rows[0]);

    // Check founder-level discount requires founder approval before issuing
    if (
      (current.discountTier === "founder_approved" ||
        current.discountPercent > 10) &&
      input.actor.role !== "founder"
    ) {
      return {
        ok: false as const,
        status: 403 as const,
        code: "FOUNDER_APPROVAL_REQUIRED",
        error: "Discounts above 10% require explicit founder approval.",
      };
    }

    if (!canTransitionQuotationStatus(current.status, input.targetStatus)) {
      return {
        ok: false as const,
        status: 409 as const,
        code: "INVALID_STATUS_TRANSITION",
        error: `Cannot transition quotation from '${current.status}' to '${input.targetStatus}'.`,
      };
    }

    const nowIso = new Date().toISOString();
    if (input.targetStatus === "approved") {
      await tx.query(
        `UPDATE quotations
         SET status = 'approved', approved_by = $1, approved_role = $2,
             approved_at = $3, updated_at = $3
         WHERE quote_id = $4`,
        [input.actor.userId, input.actor.role, nowIso, input.quoteId]
      );
      const updated = await tx.query(
        `SELECT * FROM quotations WHERE quote_id = $1`,
        [input.quoteId]
      );
      return { ok: true as const, quotation: mapQuotationRow(updated.rows[0]) };
    }

    // Issue quotation: generate high-entropy opaque access token (zero PII in URL!)
    const { rawToken, tokenHash } = generateOpaqueAccessToken();
    await tx.query(
      `UPDATE quotations
       SET status = 'issued', issued_at = $1, access_token_hash = $2,
           access_revoked_at = NULL, updated_at = $1
       WHERE quote_id = $3`,
      [nowIso, tokenHash, input.quoteId]
    );
    const updated = await tx.query(
      `SELECT * FROM quotations WHERE quote_id = $1`,
      [input.quoteId]
    );
    return {
      ok: true as const,
      quotation: mapQuotationRow(updated.rows[0]),
      opaqueAccessToken: rawToken,
    };
  });

  await recordSecurityAuditLog({
    actorId: input.actor.userId,
    actorRole: input.actor.role,
    action: `quotation_${input.targetStatus}`,
    resourceType: "quotation",
    resourceId: input.quoteId,
    ip: input.clientIp,
    outcome: result.ok ? "allowed" : "denied",
    detail: result.ok ? { status: input.targetStatus } : { code: result.code },
  });

  return result;
}

/**
 * Server-authorized alternative settlement conversion approval (P0-3).
 * Never trusts client-provided conversion rates or settlement amounts.
 * Computes exact integer minor-unit settlement totals & 50/50 split on the server.
 */
export async function approveAlternativeSettlement(input: {
  actor: CommercialActor;
  clientIp: string;
  quoteId: string;
  settlementCurrency: string;
  approvedExchangeRate: number;
  conversionFeeMajor?: number;
  rateSourceNote: string;
}): Promise<
  | { ok: true; approval: SettlementApprovalRecord }
  | { ok: false; status: 400 | 403 | 404 | 409 | 422; code: string; error: string }
> {
  if (!hasPermission(input.actor.role, "quotation:alt_settlement")) {
    return {
      ok: false,
      status: 403,
      code: "INSUFFICIENT_ROLE",
      error: "Commercial manager or founder approval is required for alternative settlement.",
    };
  }

  const targetCurrency = input.settlementCurrency.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(targetCurrency)) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_CURRENCY",
      error: "Settlement currency must be a valid 3-letter ISO currency code.",
    };
  }

  if (
    !Number.isFinite(input.approvedExchangeRate) ||
    input.approvedExchangeRate <= 0 ||
    input.approvedExchangeRate > 100000
  ) {
    return {
      ok: false,
      status: 422,
      code: "INVALID_EXCHANGE_RATE",
      error: "Approved exchange rate must be a realistic positive number.",
    };
  }

  const feeMajor = input.conversionFeeMajor ?? 0;
  if (!Number.isFinite(feeMajor) || feeMajor < 0) {
    return {
      ok: false,
      status: 422,
      code: "INVALID_FEE",
      error: "Conversion fee cannot be negative.",
    };
  }

  const result = await withTransaction(async (tx) => {
    const qRes = await tx.query(
      `SELECT * FROM quotations WHERE quote_id = $1 FOR UPDATE`,
      [input.quoteId]
    );
    if (qRes.rows.length === 0) {
      return {
        ok: false as const,
        status: 404 as const,
        code: "QUOTATION_NOT_FOUND",
        error: "Quotation not found.",
      };
    }

    const q = mapQuotationRow(qRes.rows[0]);
    if (
      q.status !== "draft" &&
      q.status !== "approved" &&
      q.status !== "issued"
    ) {
      return {
        ok: false as const,
        status: 409 as const,
        code: "QUOTATION_LOCKED",
        error: `Cannot alter settlement terms once quotation is in '${q.status}' status.`,
      };
    }

    const quotedMajor = minorToMajor(q.finalAmountMinor, q.currencyDecimals);
    const settlementDecimals = getCurrencyDecimals(targetCurrency);
    const settlementFactor = Math.pow(10, settlementDecimals);
    const feeMinor = Math.round(feeMajor * settlementFactor);
    const convertedBaseMinor = Math.round(
      quotedMajor * input.approvedExchangeRate * settlementFactor
    );
    const settlementTotalMinor = convertedBaseMinor + feeMinor;

    if (settlementTotalMinor <= 0) {
      return {
        ok: false as const,
        status: 422 as const,
        code: "INVALID_SETTLEMENT_AMOUNT",
        error: "Computed settlement amount must be positive.",
      };
    }

    const settlementDepositMinor = Math.ceil(settlementTotalMinor / 2);
    const settlementBalanceMinor = settlementTotalMinor - settlementDepositMinor;
    const nowIso = new Date().toISOString();
    const approvalId = `TN-FX-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;

    // Revoke any prior unaccepted settlement approvals for this quote
    await tx.query(
      `UPDATE quotation_settlement_approvals
       SET revoked_at = $1
       WHERE quote_id = $2 AND revoked_at IS NULL`,
      [nowIso, q.quoteId]
    );

    await tx.query(
      `INSERT INTO quotation_settlement_approvals (
        approval_id, quote_id, quoted_currency, quoted_total_minor,
        settlement_currency, settlement_currency_decimals,
        approved_exchange_rate, conversion_fee_minor,
        settlement_total_minor, settlement_deposit_minor, settlement_balance_minor,
        conversion_timestamp, rate_source_note, approved_by, approved_role, created_at
      ) VALUES (
        $1, $2, $3, $4,
        $5, $6,
        $7, $8,
        $9, $10, $11,
        $12, $13, $14, $15, $16
      )`,
      [
        approvalId,
        q.quoteId,
        q.quotedCurrency,
        q.finalAmountMinor,
        targetCurrency,
        settlementDecimals,
        String(input.approvedExchangeRate),
        feeMinor,
        settlementTotalMinor,
        settlementDepositMinor,
        settlementBalanceMinor,
        nowIso,
        input.rateSourceNote.trim(),
        input.actor.userId,
        input.actor.role,
        nowIso,
      ]
    );

    const saved = await tx.query(
      `SELECT * FROM quotation_settlement_approvals WHERE approval_id = $1`,
      [approvalId]
    );
    return { ok: true as const, approval: mapSettlementRow(saved.rows[0]) };
  });

  await recordSecurityAuditLog({
    actorId: input.actor.userId,
    actorRole: input.actor.role,
    action: "quotation_approve_settlement",
    resourceType: "quotation",
    resourceId: input.quoteId,
    ip: input.clientIp,
    outcome: result.ok ? "allowed" : "denied",
    detail: result.ok
      ? {
          approvalId: result.approval.approvalId,
          settlementCurrency: result.approval.settlementCurrency,
          rate: result.approval.approvedExchangeRate,
        }
      : { code: result.code },
  });

  return result;
}

async function loadActiveSettlementApproval(
  tx: SqlExecutor,
  quoteId: string
): Promise<SettlementApprovalRecord | null> {
  const res = await tx.query(
    `SELECT * FROM quotation_settlement_approvals
     WHERE quote_id = $1 AND revoked_at IS NULL
     ORDER BY created_at DESC LIMIT 1`,
    [quoteId]
  );
  return res.rows.length > 0 ? mapSettlementRow(res.rows[0]) : null;
}

function emailsMatchConstantTime(a: string, b: string): boolean {
  const normA = Buffer.from(a.trim().toLowerCase(), "utf8");
  const normB = Buffer.from(b.trim().toLowerCase(), "utf8");
  if (normA.length !== normB.length) return false;
  return crypto.timingSafeEqual(normA, normB);
}

/**
 * Verifies a customer's opaque access token + email verification challenge (supports key rotation).
 * Never exposes PII without verifying both the high-entropy token AND customer email.
 */
export async function verifyCustomerQuotationAccess(input: {
  accessToken: string;
  customerEmail: string;
}): Promise<
  | {
      ok: true;
      quotation: DurableQuotation;
      settlementApproval: SettlementApprovalRecord | null;
    }
  | { ok: false; status: 400 | 401 | 403 | 404 | 410 | 503; code: string; error: string }
> {
  const signing = getQuotationSigningSecrets();
  if (!signing.configured) {
    return {
      ok: false,
      status: 503,
      code: "SIGNING_SECRET_NOT_CONFIGURED",
      error: "Quotation access is temporarily unavailable.",
    };
  }

  const candidateHashes = [
    hashOpaqueAccessTokenWithSecret(input.accessToken, signing.primary),
  ];
  if (signing.previous) {
    candidateHashes.push(
      hashOpaqueAccessTokenWithSecret(input.accessToken, signing.previous)
    );
  }

  const found = await withTransaction(async (tx) => {
    const res =
      candidateHashes.length === 2
        ? await tx.query(
            `SELECT * FROM quotations WHERE access_token_hash = $1 OR access_token_hash = $2`,
            candidateHashes
          )
        : await tx.query(
            `SELECT * FROM quotations WHERE access_token_hash = $1`,
            [candidateHashes[0]]
          );

    if (res.rows.length === 0) {
      return {
        ok: false as const,
        status: 404 as const,
        code: "QUOTATION_ACCESS_DENIED",
        error: "Quotation not found or access credentials are invalid.",
      };
    }

    let q = mapQuotationRow(res.rows[0]);

    // Constant-time customer email challenge verification
    if (!emailsMatchConstantTime(q.customerEmail, input.customerEmail)) {
      return {
        ok: false as const,
        status: 403 as const,
        code: "CUSTOMER_VERIFICATION_FAILED",
        error: "Quotation not found or access credentials are invalid.",
      };
    }

    if (q.accessRevokedAt) {
      return {
        ok: false as const,
        status: 410 as const,
        code: "QUOTATION_ACCESS_REVOKED",
        error: "Access to this quotation has been revoked.",
      };
    }

    // Automatically mark unaccepted expired issued quotations as expired
    // (NEVER expires quotations where payment has already been made!)
    if (
      q.status === "issued" &&
      new Date(q.expiresAt).getTime() < Date.now()
    ) {
      const nowIso = new Date().toISOString();
      await tx.query(
        `UPDATE quotations SET status = 'expired', updated_at = $1 WHERE quote_id = $2`,
        [nowIso, q.quoteId]
      );
      q = { ...q, status: "expired", updatedAt: nowIso };
    }

    const settlementApproval = await loadActiveSettlementApproval(tx, q.quoteId);
    return { ok: true as const, quotation: q, settlementApproval };
  });

  return found;
}

/**
 * Customer acceptance operation (strictly separate from commercial approval).
 * Records acceptance timestamp, terms version, IP hash, immutable commercial snapshot,
 * and atomically creates the durable 50% deposit payment obligation.
 */
export async function acceptQuotationByCustomer(input: {
  accessToken: string;
  customerEmail: string;
  clientIp: string;
  acceptTerms: boolean;
  acceptSettlementTerms?: boolean;
}): Promise<
  | {
      ok: true;
      quotation: DurableQuotation;
      settlementApproval: SettlementApprovalRecord | null;
      depositObligationId: string;
    }
  | { ok: false; status: 400 | 401 | 403 | 404 | 409 | 410 | 503; code: string; error: string }
> {
  if (!input.acceptTerms) {
    return {
      ok: false,
      status: 400,
      code: "TERMS_ACCEPTANCE_REQUIRED",
      error: "Explicit acceptance of the quotation scope and commercial terms is required.",
    };
  }

  const access = await verifyCustomerQuotationAccess({
    accessToken: input.accessToken,
    customerEmail: input.customerEmail,
  });

  if (!access.ok) {
    return access;
  }

  const result = await withTransaction(async (tx) => {
    const qRes = await tx.query(
      `SELECT * FROM quotations WHERE quote_id = $1 FOR UPDATE`,
      [access.quotation.quoteId]
    );
    const q = mapQuotationRow(qRes.rows[0]);

    if (q.accessRevokedAt) {
      return {
        ok: false as const,
        status: 410 as const,
        code: "QUOTATION_ACCESS_REVOKED",
        error: "Access to this quotation has been revoked.",
      };
    }

    // Idempotent if already accepted by customer
    if (
      q.status === "customer_accepted" ||
      q.status === "deposit_pending" ||
      q.status === "deposit_paid" ||
      q.status === "balance_pending" ||
      q.status === "fully_paid"
    ) {
      const obRes = await tx.query(
        `SELECT obligation_id FROM payment_obligations
         WHERE quote_id = $1 AND installment_type = 'deposit_50'
           AND status NOT IN ('cancelled', 'superseded')
         LIMIT 1`,
        [q.quoteId]
      );
      const settlementApproval = await loadActiveSettlementApproval(tx, q.quoteId);
      return {
        ok: true as const,
        quotation: q,
        settlementApproval,
        depositObligationId: String(obRes.rows[0]?.obligation_id ?? ""),
      };
    }

    if (q.status === "expired" || new Date(q.expiresAt).getTime() < Date.now()) {
      const nowIso = new Date().toISOString();
      if (q.status === "issued") {
        await tx.query(
          `UPDATE quotations SET status = 'expired', updated_at = $1 WHERE quote_id = $2`,
          [nowIso, q.quoteId]
        );
      }
      return {
        ok: false as const,
        status: 410 as const,
        code: "QUOTATION_EXPIRED",
        error: "This quotation has expired and can no longer be accepted.",
      };
    }

    if (!canTransitionQuotationStatus(q.status, "customer_accepted")) {
      return {
        ok: false as const,
        status: 409 as const,
        code: "INVALID_STATUS_TRANSITION",
        error: `Quotation in '${q.status}' status cannot be accepted.`,
      };
    }

    const settlementApproval = await loadActiveSettlementApproval(tx, q.quoteId);
    if (settlementApproval && !input.acceptSettlementTerms) {
      return {
        ok: false as const,
        status: 400 as const,
        code: "SETTLEMENT_TERMS_ACCEPTANCE_REQUIRED",
        error: `Explicit customer acceptance of the approved ${settlementApproval.settlementCurrency} settlement conversion terms is required.`,
      };
    }

    const nowIso = new Date().toISOString();
    const ipHash = hashIpForAudit(input.clientIp);

    if (settlementApproval) {
      await tx.query(
        `UPDATE quotation_settlement_approvals
         SET customer_accepted_at = $1
         WHERE approval_id = $2`,
        [nowIso, settlementApproval.approvalId]
      );
    }

    const acceptedSnapshot = {
      quoteId: q.quoteId,
      version: q.version,
      verifiedBillingCountry: q.verifiedBillingCountry,
      packageId: q.packageId,
      quotedCurrency: q.quotedCurrency,
      currencyDecimals: q.currencyDecimals,
      listAmountMinor: q.listAmountMinor,
      discountTier: q.discountTier,
      discountPercent: q.discountPercent,
      discountAmountMinor: q.discountAmountMinor,
      finalAmountMinor: q.finalAmountMinor,
      depositAmountMinor: q.depositAmountMinor,
      balanceAmountMinor: q.balanceAmountMinor,
      taxTreatment: q.taxTreatment,
      termsVersion: q.termsVersion,
      acceptedAt: nowIso,
      settlementApproval: settlementApproval
        ? {
            approvalId: settlementApproval.approvalId,
            settlementCurrency: settlementApproval.settlementCurrency,
            approvedExchangeRate: settlementApproval.approvedExchangeRate,
            conversionFeeMinor: settlementApproval.conversionFeeMinor,
            settlementDepositMinor: settlementApproval.settlementDepositMinor,
            settlementBalanceMinor: settlementApproval.settlementBalanceMinor,
            conversionTimestamp: settlementApproval.conversionTimestamp,
          }
        : null,
    };

    await tx.query(
      `UPDATE quotations
       SET status = 'customer_accepted',
           customer_accepted_at = $1,
           customer_accepted_ip_hash = $2,
           accepted_snapshot_json = $3,
           updated_at = $1
       WHERE quote_id = $4`,
      [nowIso, ipHash, JSON.stringify(acceptedSnapshot), q.quoteId]
    );

    // Create durable 50% deposit payment obligation atomically
    const obligationId = `OBL-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
    const settlementCurrency = settlementApproval
      ? settlementApproval.settlementCurrency
      : q.quotedCurrency;
    const settlementDecimals = settlementApproval
      ? settlementApproval.settlementCurrencyDecimals
      : q.currencyDecimals;
    const settlementAmountMinor = settlementApproval
      ? settlementApproval.settlementDepositMinor
      : q.depositAmountMinor;

    await tx.query(
      `INSERT INTO payment_obligations (
        obligation_id, quote_id, installment_type, status,
        presentment_currency, presentment_amount_minor,
        settlement_currency, settlement_currency_decimals, settlement_amount_minor,
        settlement_approval_id, idempotency_key, created_at, updated_at
      ) VALUES (
        $1, $2, 'deposit_50', 'pending',
        $3, $4,
        $5, $6, $7,
        $8, $9, $10, $10
      )`,
      [
        obligationId,
        q.quoteId,
        q.quotedCurrency,
        q.depositAmountMinor,
        settlementCurrency,
        settlementDecimals,
        settlementAmountMinor,
        settlementApproval?.approvalId ?? null,
        `${q.quoteId}:deposit_50:v${q.version}`,
        nowIso,
      ]
    );

    const refreshed = await tx.query(
      `SELECT * FROM quotations WHERE quote_id = $1`,
      [q.quoteId]
    );
    const refreshedSettlement = await loadActiveSettlementApproval(tx, q.quoteId);

    return {
      ok: true as const,
      quotation: mapQuotationRow(refreshed.rows[0]),
      settlementApproval: refreshedSettlement,
      depositObligationId: obligationId,
    };
  });

  await recordSecurityAuditLog({
    actorId: input.customerEmail.toLowerCase(),
    actorRole: "customer",
    action: "quotation_customer_accept",
    resourceType: "quotation",
    resourceId: access.quotation.quoteId,
    ip: input.clientIp,
    outcome: result.ok ? "allowed" : "denied",
    detail: result.ok
      ? { depositObligationId: result.depositObligationId }
      : { code: result.code },
  });

  return result;
}

/**
 * Revokes access token or cancels/supersedes an unpaid quotation (founder role required).
 * Never invalidates obligations that have already been paid.
 */
export async function revokeOrCancelQuotation(input: {
  actor: CommercialActor;
  clientIp: string;
  quoteId: string;
  action: "revoke" | "cancel" | "supersede";
  supersededByQuoteId?: string;
}): Promise<
  | { ok: true; quotation: DurableQuotation }
  | { ok: false; status: 403 | 404 | 409; code: string; error: string }
> {
  const perm: CommercialPermission =
    input.action === "revoke" ? "quotation:revoke" : "quotation:cancel";
  if (!hasPermission(input.actor.role, perm)) {
    return {
      ok: false,
      status: 403,
      code: "INSUFFICIENT_ROLE",
      error: "Founder authorization is required to revoke or cancel quotations.",
    };
  }

  const result = await withTransaction(async (tx) => {
    const qRes = await tx.query(
      `SELECT * FROM quotations WHERE quote_id = $1 FOR UPDATE`,
      [input.quoteId]
    );
    if (qRes.rows.length === 0) {
      return {
        ok: false as const,
        status: 404 as const,
        code: "QUOTATION_NOT_FOUND",
        error: "Quotation not found.",
      };
    }

    const q = mapQuotationRow(qRes.rows[0]);
    const nowIso = new Date().toISOString();

    if (input.action === "revoke") {
      await tx.query(
        `UPDATE quotations SET access_revoked_at = $1, updated_at = $1 WHERE quote_id = $2`,
        [nowIso, q.quoteId]
      );
      const updated = await tx.query(
        `SELECT * FROM quotations WHERE quote_id = $1`,
        [q.quoteId]
      );
      return { ok: true as const, quotation: mapQuotationRow(updated.rows[0]) };
    }

    const targetStatus: QuotationStatus =
      input.action === "cancel" ? "cancelled" : "superseded";
    if (!canTransitionQuotationStatus(q.status, targetStatus)) {
      return {
        ok: false as const,
        status: 409 as const,
        code: "INVALID_STATUS_TRANSITION",
        error: `Cannot ${input.action} quotation in '${q.status}' status (already paid or terminal).`,
      };
    }

    await tx.query(
      `UPDATE quotations
       SET status = $1, access_revoked_at = $2,
           superseded_by_quote_id = $3, updated_at = $2
       WHERE quote_id = $4`,
      [targetStatus, nowIso, input.supersededByQuoteId ?? null, q.quoteId]
    );

    // Cancel only UNPAID obligations — never alter paid obligations!
    await tx.query(
      `UPDATE payment_obligations
       SET status = $1, updated_at = $2
       WHERE quote_id = $3 AND status IN ('pending', 'order_created', 'failed')`,
      [targetStatus, nowIso, q.quoteId]
    );

    const updated = await tx.query(
      `SELECT * FROM quotations WHERE quote_id = $1`,
      [q.quoteId]
    );
    return { ok: true as const, quotation: mapQuotationRow(updated.rows[0]) };
  });

  await recordSecurityAuditLog({
    actorId: input.actor.userId,
    actorRole: input.actor.role,
    action: `quotation_${input.action}`,
    resourceType: "quotation",
    resourceId: input.quoteId,
    ip: input.clientIp,
    outcome: result.ok ? "allowed" : "denied",
    detail: result.ok ? { status: result.quotation.status } : { code: result.code },
  });

  return result;
}

/**
 * Verifies a historical legacy HMAC-SHA256 Base64 quotation token for migration ONLY.
 * Supports key rotation (`QUOTATION_SIGNING_SECRET`, `QUOTATION_SIGNING_SECRET_PREVIOUS`,
 * `LEGACY_QUOTATION_VERIFY_SECRET`). NEVER falls back to RAZORPAY_KEY_SECRET automatically
 * unless explicitly supplied via `LEGACY_QUOTATION_VERIFY_SECRET` during planned migration.
 */
export function verifyLegacySignedQuotationToken(
  token: string,
  overrideSecret?: string
):
  | { ok: true; quotation: LegacySignedQuotationRecord }
  | { ok: false; code: string; error: string } {
  const signing = getQuotationSigningSecrets();
  const candidateSecrets = overrideSecret
    ? [overrideSecret]
    : [signing.primary, signing.previous, signing.legacyVerifySecret].filter(
        Boolean
      );

  if (candidateSecrets.length === 0) {
    return {
      ok: false,
      code: "SIGNING_SECRET_NOT_CONFIGURED",
      error: "Quotation verification secret is unavailable.",
    };
  }

  const parts = token.trim().split(".");
  if (parts.length !== 2) {
    return { ok: false, code: "MALFORMED_TOKEN", error: "Malformed quotation token." };
  }

  const [payloadB64, providedSig] = parts;
  let signatureValid = false;
  for (const secret of candidateSecrets) {
    const expectedSig = crypto
      .createHmac("sha256", secret)
      .update(payloadB64)
      .digest("base64url");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    const providedBuf = Buffer.from(providedSig, "utf8");
    if (
      expectedBuf.length === providedBuf.length &&
      crypto.timingSafeEqual(expectedBuf, providedBuf)
    ) {
      signatureValid = true;
      break;
    }
  }

  if (!signatureValid) {
    return {
      ok: false,
      code: "INVALID_SIGNATURE",
      error: "Quotation signature verification failed.",
    };
  }

  try {
    const rawJson = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as unknown;

    const parsed = legacySignedQuotationSchema.safeParse(rawJson);
    if (!parsed.success) {
      return {
        ok: false,
        code: "INVALID_QUOTATION_SCHEMA",
        error: "Quotation payload failed schema validation.",
      };
    }

    const q = parsed.data;
    if (new Date(q.expiresAt).getTime() < Date.now()) {
      return {
        ok: false,
        code: "QUOTATION_EXPIRED",
        error: "This quotation has expired.",
      };
    }

    const pricing = getCountryPricingByIso(q.countryCode);
    const split = calculateExactSplitDeposit(
      q.finalAmount,
      pricing.currencyDecimals
    );
    if (Math.abs(split.depositMajor - q.depositAmount) > 0.01) {
      return {
        ok: false,
        code: "ARITHMETIC_MISMATCH",
        error: "Quotation deposit arithmetic mismatch.",
      };
    }

    return { ok: true, quotation: q };
  } catch {
    return {
      ok: false,
      code: "CORRUPTED_TOKEN",
      error: "Corrupted quotation payload.",
    };
  }
}

/**
 * Migrates a previously issued legitimate accepted quotation into durable persistence,
 * preserving its exact original commercial price, currency, and deposit commitment
 * while issuing a new opaque access token.
 */
export async function migrateLegacyAcceptedQuotation(input: {
  actor: CommercialActor;
  clientIp: string;
  legacyToken: string;
  overrideSecret?: string;
}): Promise<
  | { ok: true; quotation: DurableQuotation; opaqueAccessToken: string }
  | { ok: false; status: 400 | 403 | 409 | 503; code: string; error: string }
> {
  if (!hasPermission(input.actor.role, "quotation:approve")) {
    return {
      ok: false,
      status: 403,
      code: "INSUFFICIENT_ROLE",
      error: "Commercial approval authority is required for quotation migration.",
    };
  }

  const verified = verifyLegacySignedQuotationToken(
    input.legacyToken,
    input.overrideSecret
  );
  if (!verified.ok) {
    return {
      ok: false,
      status: 400,
      code: verified.code,
      error: verified.error,
    };
  }

  const legacy = verified.quotation;
  const pricing = getCountryPricingByIso(legacy.countryCode);
  const quotedDecimals = getCurrencyDecimals(legacy.quotedCurrency);
  const settlementDecimals = getCurrencyDecimals(legacy.settlementCurrency);
  const { rawToken, tokenHash } = generateOpaqueAccessToken();
  const nowIso = new Date().toISOString();

  const migrated = await withTransaction(async (tx) => {
    const existing = await tx.query(
      `SELECT * FROM quotations WHERE quote_id = $1`,
      [legacy.quoteId]
    );
    if (existing.rows.length > 0) {
      return {
        ok: false as const,
        status: 409 as const,
        code: "ALREADY_MIGRATED",
        error: "Quotation already exists in durable storage.",
      };
    }

    const listMinor = majorToMinor(legacy.listAmount, quotedDecimals);
    const discountMinor = majorToMinor(legacy.discountAmount, quotedDecimals);
    const finalMinor = majorToMinor(legacy.finalAmount, quotedDecimals);
    const depositMinor = majorToMinor(legacy.depositAmount, quotedDecimals);
    const balanceMinor = majorToMinor(legacy.balanceAmount, quotedDecimals);
    const settlementDepositMinor = majorToMinor(
      legacy.settlementDepositAmount,
      settlementDecimals
    );

    await tx.query(
      `INSERT INTO quotations (
        quote_id, version, status, country_code, country_name,
        verified_billing_country, package_id, quoted_currency, currency_decimals,
        list_amount_minor, discount_tier, discount_percent, discount_amount_minor,
        final_amount_minor, minimum_profitable_floor_minor,
        deposit_amount_minor, balance_amount_minor,
        tax_treatment, tax_mode, tax_included,
        customer_name, customer_email, company,
        pricing_effective_date, terms_version,
        access_token_hash, approved_by, approved_role, approved_at,
        issued_at, expires_at, customer_accepted_at, accepted_snapshot_json,
        legacy_migrated, created_by, created_at, updated_at
      ) VALUES (
        $1, 1, 'customer_accepted', $2, $3,
        $2, $4, $5, $6,
        $7, $8, $9, $10,
        $11, $12,
        $13, $14,
        $15, $16, 0,
        $17, $18, $19,
        $20, 'legacy-v1',
        $21, $22, $23, $24,
        $25, $26, $24, $27,
        1, $22, $25, $24
      )`,
      [
        legacy.quoteId,
        pricing.isoCode,
        legacy.countryName,
        legacy.packageId,
        legacy.quotedCurrency,
        quotedDecimals,
        listMinor,
        legacy.discountTier,
        legacy.discountPercent,
        discountMinor,
        finalMinor,
        finalMinor,
        depositMinor,
        balanceMinor,
        pricing.taxDisplay.detailNote,
        pricing.taxDisplay.mode,
        legacy.customerName,
        legacy.customerEmail.toLowerCase(),
        legacy.company ?? null,
        legacy.pricingEffectiveDate,
        tokenHash,
        input.actor.userId,
        input.actor.role,
        nowIso,
        legacy.issuedAt,
        legacy.expiresAt,
        JSON.stringify({ legacyPreserved: legacy }),
      ]
    );

    await tx.query(
      `INSERT INTO payment_obligations (
        obligation_id, quote_id, installment_type, status,
        presentment_currency, presentment_amount_minor,
        settlement_currency, settlement_currency_decimals, settlement_amount_minor,
        idempotency_key, created_at, updated_at
      ) VALUES (
        $1, $2, 'deposit_50', 'pending',
        $3, $4,
        $5, $6, $7,
        $8, $9, $9
      )`,
      [
        `OBL-${crypto.randomBytes(6).toString("hex").toUpperCase()}`,
        legacy.quoteId,
        legacy.quotedCurrency,
        depositMinor,
        legacy.settlementCurrency,
        settlementDecimals,
        settlementDepositMinor,
        `${legacy.quoteId}:deposit_50:legacy`,
        nowIso,
      ]
    );

    const saved = await tx.query(
      `SELECT * FROM quotations WHERE quote_id = $1`,
      [legacy.quoteId]
    );
    return {
      ok: true as const,
      quotation: mapQuotationRow(saved.rows[0]),
      opaqueAccessToken: rawToken,
    };
  });

  return migrated;
}

export async function getQuotationById(
  quoteId: string
): Promise<DurableQuotation | null> {
  const res = await dbQuery(`SELECT * FROM quotations WHERE quote_id = $1`, [
    quoteId,
  ]);
  return res.rows.length > 0 ? mapQuotationRow(res.rows[0]) : null;
}
