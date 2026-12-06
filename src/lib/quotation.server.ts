import crypto from "crypto";
import {
  getCountryPricingByIso,
  type DiscountTierId,
  type PackageTierId,
} from "@/config/pricing-engine";
import {
  calculateDiscountedQuotation,
  calculateExactSplitDeposit,
} from "@/lib/quotation";

/**
 * Server-authoritative signed quotation payload.
 * Preserves issued quotations immutably so public price updates never alter
 * an already-issued or accepted customer quotation.
 */
export interface SignedQuotationRecord {
  quoteId: string;
  countryCode: string;
  countryName: string;
  packageId: PackageTierId;
  quotedCurrency: string;
  listAmount: number;
  discountTier: DiscountTierId;
  discountPercent: number;
  discountAmount: number;
  finalAmount: number;
  depositAmount: number;
  balanceAmount: number;
  /**
   * Settlement currency agreed in writing with the customer.
   * May equal quotedCurrency (e.g. USD/INR) or an explicitly customer-approved
   * alternative settlement currency (e.g. USD) when local currency is pending merchant activation.
   */
  settlementCurrency: string;
  settlementDepositAmount: number;
  settlementApprovalNote?: string;
  customerName: string;
  customerEmail: string;
  company?: string;
  issuedAt: string;
  expiresAt: string;
  pricingEffectiveDate: string;
  status: "issued" | "accepted";
}

function getQuotationSigningSecret(): string {
  const dedicated = process.env.QUOTATION_SIGNING_SECRET?.trim();
  if (dedicated && !dedicated.startsWith("REPLACE_")) return dedicated;

  const rzpSecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (rzpSecret && !rzpSecret.startsWith("REPLACE_")) return rzpSecret;

  // Deterministic dev/test fallback ONLY outside production
  if (process.env.NODE_ENV !== "production") {
    return "teranova-dev-quotation-signing-secret-do-not-use-in-prod";
  }

  return "";
}

/**
 * Issues a new server-authoritative quotation backed by country pricing + profitability floors.
 */
export function issueAuthoritativeQuotation(input: {
  countryCode: string;
  packageId: PackageTierId;
  customerName: string;
  customerEmail: string;
  company?: string;
  discountTier?: DiscountTierId;
  discountPercent?: number;
  customBaseAmount?: number;
  settlementCurrency?: string;
  settlementDepositAmount?: number;
  settlementApprovalNote?: string;
  validDays?: number;
  status?: "issued" | "accepted";
}):
  | { ok: true; quotation: SignedQuotationRecord; token: string }
  | { ok: false; error: string } {
  const pricing = getCountryPricingByIso(input.countryCode);
  const calc = calculateDiscountedQuotation({
    pricing,
    packageId: input.packageId,
    discountTier: input.discountTier ?? "none",
    requestedDiscountPercent: input.discountPercent ?? 0,
    customBaseAmount: input.customBaseAmount,
  });

  if (!calc.ok) {
    return { ok: false, error: calc.error ?? "Quotation failed commercial policy check." };
  }

  const now = new Date();
  const validDays = Math.min(90, Math.max(1, input.validDays ?? 14));
  const expiresAt = new Date(now.getTime() + validDays * 86_400_000).toISOString();
  const dateStamp = now.toISOString().slice(0, 10).replace(/-/g, "");
  const quoteId = `TN-Q-${dateStamp}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

  const settlementCurrency = (
    input.settlementCurrency?.trim().toUpperCase() || pricing.currencyCode
  );
  const settlementDepositAmount =
    settlementCurrency === pricing.currencyCode
      ? calc.depositAmount
      : typeof input.settlementDepositAmount === "number" &&
          input.settlementDepositAmount > 0
        ? Math.round(input.settlementDepositAmount * 100) / 100
        : calc.depositAmount;

  if (
    settlementCurrency !== pricing.currencyCode &&
    (!input.settlementDepositAmount || input.settlementDepositAmount <= 0)
  ) {
    return {
      ok: false,
      error:
        "Alternative settlement currency requires an explicit customer-approved settlement deposit amount.",
    };
  }

  const quotation: SignedQuotationRecord = {
    quoteId,
    countryCode: pricing.isoCode,
    countryName: pricing.countryName,
    packageId: input.packageId,
    quotedCurrency: pricing.currencyCode,
    listAmount: calc.listAmount,
    discountTier: calc.discountTier,
    discountPercent: calc.appliedDiscountPercent,
    discountAmount: calc.discountAmount,
    finalAmount: calc.finalAmount,
    depositAmount: calc.depositAmount,
    balanceAmount: calc.balanceAmount,
    settlementCurrency,
    settlementDepositAmount,
    settlementApprovalNote: input.settlementApprovalNote,
    customerName: input.customerName.trim(),
    customerEmail: input.customerEmail.trim().toLowerCase(),
    company: input.company?.trim() || undefined,
    issuedAt: now.toISOString(),
    expiresAt,
    pricingEffectiveDate: pricing.effectiveDate,
    status: input.status ?? "accepted",
  };

  const token = signQuotationRecord(quotation);
  if (!token) {
    return {
      ok: false,
      error: "Quotation signing secret is not configured on this server.",
    };
  }

  return { ok: true, quotation, token };
}

export function signQuotationRecord(
  quotation: SignedQuotationRecord,
  overrideSecret?: string
): string | null {
  const secret = overrideSecret ?? getQuotationSigningSecret();
  if (!secret) return null;

  const payloadB64 = Buffer.from(JSON.stringify(quotation), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payloadB64)
    .digest("base64url");

  return `${payloadB64}.${sig}`;
}

export function verifyQuotationToken(
  token: string,
  overrideSecret?: string
):
  | { ok: true; quotation: SignedQuotationRecord }
  | { ok: false; error: string } {
  const secret = overrideSecret ?? getQuotationSigningSecret();
  if (!secret) {
    return { ok: false, error: "Quotation verification secret is unavailable." };
  }

  const parts = token.trim().split(".");
  if (parts.length !== 2) {
    return { ok: false, error: "Malformed quotation token." };
  }

  const [payloadB64, providedSig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(payloadB64)
    .digest("base64url");

  const expectedBuf = Buffer.from(expectedSig, "utf8");
  const providedBuf = Buffer.from(providedSig, "utf8");
  if (
    expectedBuf.length !== providedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, providedBuf)
  ) {
    return { ok: false, error: "Quotation signature verification failed (tampered or invalid)." };
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as SignedQuotationRecord;

    if (!parsed.quoteId || !parsed.quotedCurrency || !parsed.settlementCurrency) {
      return { ok: false, error: "Incomplete quotation payload." };
    }

    if (new Date(parsed.expiresAt).getTime() < Date.now()) {
      return { ok: false, error: "This written quotation has expired. Please request an updated quotation." };
    }

    // Re-verify arithmetic integrity of preserved quotation
    const pricing = getCountryPricingByIso(parsed.countryCode);
    const split = calculateExactSplitDeposit(
      parsed.finalAmount,
      pricing.currencyDecimals
    );
    if (Math.abs(split.depositMajor - parsed.depositAmount) > 0.01) {
      return { ok: false, error: "Quotation deposit arithmetic mismatch." };
    }

    return { ok: true, quotation: parsed };
  } catch {
    return { ok: false, error: "Corrupted quotation token payload." };
  }
}
