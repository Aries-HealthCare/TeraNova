import crypto from "crypto";
import { z } from "zod";
import { getCountryPricingByIso } from "@/config/pricing-engine";
import { verifyQuotationToken } from "@/lib/quotation.server";
import {
  buildCountryPaymentCatalog,
  getRazorpayCatalogItem,
  RAZORPAY_CATALOG,
  type PaymentCurrency,
  type PaymentPlanId,
  type RazorpayCatalogItem,
} from "@/lib/payment-catalog";

export {
  buildCountryPaymentCatalog,
  getRazorpayCatalogItem,
  RAZORPAY_CATALOG,
  type PaymentCurrency,
  type PaymentPlanId,
  type RazorpayCatalogItem,
};

/**
 * Returns the exact currencies enabled on the live Razorpay merchant account.
 * Defaults strictly to ["USD", "INR"] until additional presentment currencies
 * are verified and enabled on the Razorpay account.
 */
export function getEnabledRazorpayCurrencies(): string[] {
  const raw = process.env.RAZORPAY_ENABLED_CURRENCIES?.trim();
  if (!raw) return ["USD", "INR"];
  const list = raw
    .split(",")
    .map((c) => c.trim().toUpperCase())
    .filter((c) => /^[A-Z]{3}$/.test(c));
  return list.length > 0 ? Array.from(new Set(list)) : ["USD", "INR"];
}

export const createRazorpayOrderSchema = z.object({
  planId: z.string().trim().min(2).max(80),
  countryCode: z.string().trim().min(2).max(4).optional().default("US"),
  currency: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, "Currency must be a valid 3-letter ISO code"),
  customerName: z.string().trim().min(2, "Please enter your full name").max(100),
  customerEmail: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(150),
  customerPhone: z.string().trim().max(30).optional().default(""),
  company: z.string().trim().max(120).optional().default(""),
  invoiceRef: z.string().trim().max(80).optional().default(""),
  customAmount: z.number().positive().optional(),
  quotationToken: z.string().trim().max(4000).optional(),
  /**
   * Required ONLY when a customer from a non-directly-enabled currency explicitly
   * approves settling a written quotation in an enabled alternative settlement currency (e.g. USD).
   */
  approvedAlternativeSettlement: z.boolean().optional().default(false),
});

export const verifyRazorpayPaymentSchema = z.object({
  razorpay_order_id: z.string().trim().min(6).max(120),
  razorpay_payment_id: z.string().trim().min(6).max(120),
  razorpay_signature: z.string().trim().min(32).max(256),
  planId: z.string().trim().min(2).max(80),
  countryCode: z.string().trim().min(2).max(4).optional().default("US"),
  currency: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/),
  amountMajor: z.number().positive(),
  customerName: z.string().trim().min(2).max(100),
  customerEmail: z.string().trim().email().max(150),
  company: z.string().trim().max(120).optional().default(""),
  invoiceRef: z.string().trim().max(80).optional().default(""),
});

export function getRazorpayCredentials(): {
  keyId: string;
  keySecret: string;
  webhookSecret: string;
  configured: boolean;
} {
  const rawKeyId =
    process.env.RAZORPAY_KEY_ID?.trim() ||
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID?.trim() ||
    "";
  const rawKeySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || "";
  const rawWebhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() || "";

  const keyId = rawKeyId.startsWith("REPLACE_") ? "" : rawKeyId;
  const keySecret = rawKeySecret.startsWith("REPLACE_") ? "" : rawKeySecret;
  const webhookSecret = rawWebhookSecret.startsWith("REPLACE_")
    ? ""
    : rawWebhookSecret;

  return {
    keyId,
    keySecret,
    webhookSecret,
    configured: Boolean(keyId && keySecret),
  };
}

export type ResolvedOrderResult =
  | {
      ok: true;
      amountSubunits: number;
      amountMajor: number;
      currency: string;
      quotedCurrency: string;
      countryCode: string;
      item: RazorpayCatalogItem;
      quoteId?: string;
    }
  | {
      ok: false;
      code:
        | "INVALID_PLAN"
        | "INVALID_AMOUNT"
        | "INVALID_QUOTATION"
        | "CURRENCY_MISMATCH"
        | "CURRENCY_REQUIRES_SETTLEMENT_APPROVAL";
      error: string;
      enabledCurrencies?: string[];
    };

/**
 * Server-authoritative payment amount & currency resolver.
 *
 * Security invariants enforced:
 * 1. Signed quotations are verified via HMAC-SHA256 and preserve exact agreed amounts & currencies.
 * 2. Fixed country packages ignore tampered client `customAmount` values completely.
 * 3. Exact 50% deposits are computed from integer subunits (`calculateExactSplitDeposit`).
 * 4. Never silently substitutes currencies: rejects any currency not enabled on the merchant
 *    account unless an explicit customer-approved alternative settlement quotation is supplied.
 */
export function resolveOrderAmountSubunits(input: {
  planId: string;
  currency: PaymentCurrency;
  countryCode?: string;
  customAmount?: number;
  quotationToken?: string;
  approvedAlternativeSettlement?: boolean;
  enabledCurrenciesOverride?: string[];
}): ResolvedOrderResult {
  const enabledCurrencies =
    input.enabledCurrenciesOverride ?? getEnabledRazorpayCurrencies();
  const requestedCurrency = input.currency.trim().toUpperCase();

  // 1. Signed Written Quotation Path (Immutable, tamper-proof preserved quote)
  if (input.quotationToken) {
    const verified = verifyQuotationToken(input.quotationToken);
    if (!verified.ok) {
      return {
        ok: false,
        code: "INVALID_QUOTATION",
        error: verified.error,
      };
    }

    const q = verified.quotation;
    if (requestedCurrency !== q.settlementCurrency) {
      return {
        ok: false,
        code: "CURRENCY_MISMATCH",
        error: `Accepted quotation ${q.quoteId} is locked to settlement currency ${q.settlementCurrency}, not ${requestedCurrency}.`,
      };
    }

    if (!enabledCurrencies.includes(q.settlementCurrency)) {
      return {
        ok: false,
        code: "CURRENCY_REQUIRES_SETTLEMENT_APPROVAL",
        error: `Direct online Razorpay settlement for ${q.settlementCurrency} is pending merchant activation. Please use local-currency wire transfer or request an approved ${enabledCurrencies.join("/")} settlement link.`,
        enabledCurrencies,
      };
    }

    const quotePricing = getCountryPricingByIso(q.countryCode);
    const decimals =
      q.settlementCurrency === "JPY" || q.settlementCurrency === "KRW" ? 0 : 2;
    const factor = Math.pow(10, decimals);
    const amountSubunits = Math.round(q.settlementDepositAmount * factor);

    return {
      ok: true,
      amountMajor: q.settlementDepositAmount,
      amountSubunits,
      currency: q.settlementCurrency,
      quotedCurrency: q.quotedCurrency,
      countryCode: quotePricing.isoCode,
      quoteId: q.quoteId,
      item: {
        id: "signed-quotation",
        label: `Approved Quotation ${q.quoteId} — 50% Kickoff Advance`,
        category: "Project Deposit (50%)",
        description: `${q.countryName} written quotation (${q.packageId}) settled in ${q.settlementCurrency}.`,
        amountMajor: q.settlementDepositAmount,
        currencyCode: q.settlementCurrency,
      },
    };
  }

  // 2. Country-Aware Pricing Resolution
  // Backward-compatible default: if countryCode omitted and currency is INR, resolve India; else US.
  const effectiveCountryCode =
    input.countryCode ?? (requestedCurrency === "INR" ? "IN" : "US");
  const pricing = getCountryPricingByIso(effectiveCountryCode);
  const catalog = buildCountryPaymentCatalog(pricing);
  const item = catalog.find((entry) => entry.id === input.planId);

  if (!item) {
    return {
      ok: false,
      code: "INVALID_PLAN",
      error: "Invalid payment package selected.",
    };
  }

  // 3. Enforce strict merchant currency validation (never silently charge a different currency)
  if (!enabledCurrencies.includes(requestedCurrency)) {
    return {
      ok: false,
      code: "CURRENCY_REQUIRES_SETTLEMENT_APPROVAL",
      error: `Direct Razorpay online settlement is currently enabled for ${enabledCurrencies.join(
        " and "
      )} only. We never silently convert ${requestedCurrency} — please request a ${requestedCurrency} wire/Wise invoice or explicitly approve a written USD settlement quote.`,
      enabledCurrencies,
    };
  }

  // 4. Custom Approved Quotation / Milestone Invoice
  if (item.id === "custom-invoice") {
    const val = input.customAmount;
    if (typeof val !== "number" || !Number.isFinite(val)) {
      return {
        ok: false,
        code: "INVALID_AMOUNT",
        error: "Please enter a valid approved invoice amount.",
      };
    }

    if (
      requestedCurrency !== pricing.currencyCode &&
      !input.approvedAlternativeSettlement
    ) {
      return {
        ok: false,
        code: "CURRENCY_REQUIRES_SETTLEMENT_APPROVAL",
        error: `Your selected region (${pricing.countryName}) quotes in ${pricing.currencyCode}. Confirm explicit customer approval before settling an invoice in ${requestedCurrency}.`,
        enabledCurrencies,
      };
    }

    if (requestedCurrency === "USD" && (val < 50 || val > 50000)) {
      return {
        ok: false,
        code: "INVALID_AMOUNT",
        error:
          "Custom USD invoice payments must be between $50 and $50,000 USD.",
      };
    }
    if (requestedCurrency === "INR" && (val < 1000 || val > 4000000)) {
      return {
        ok: false,
        code: "INVALID_AMOUNT",
        error:
          "Custom INR invoice payments must be between ₹1,000 and ₹40,00,000 INR.",
      };
    }

    const roundedMajor = Math.round(val * 100) / 100;
    return {
      ok: true,
      amountMajor: roundedMajor,
      amountSubunits: Math.round(roundedMajor * 100),
      currency: requestedCurrency,
      quotedCurrency: pricing.currencyCode,
      countryCode: pricing.isoCode,
      item,
    };
  }

  // 5. Fixed Regional Package / Deposit / Care Plan — must match the country's exact currency!
  if (requestedCurrency !== pricing.currencyCode) {
    return {
      ok: false,
      code: "CURRENCY_MISMATCH",
      error: `${pricing.countryName} packages are priced in ${pricing.currencyCode}, not ${requestedCurrency}. Request a written quotation to confirm an approved alternative settlement currency.`,
      enabledCurrencies,
    };
  }

  const fixedMajor = item.amountMajor;
  if (!fixedMajor || fixedMajor <= 0) {
    return {
      ok: false,
      code: "INVALID_AMOUNT",
      error: "Selected package does not have a valid server amount.",
    };
  }

  // Razorpay expects integer subunits (paise for INR, cents for USD/GBP/EUR/etc.)
  const subunitFactor =
    requestedCurrency === "JPY" || requestedCurrency === "KRW" ? 1 : 100;

  return {
    ok: true,
    amountMajor: fixedMajor,
    amountSubunits: Math.round(fixedMajor * subunitFactor),
    currency: requestedCurrency,
    quotedCurrency: pricing.currencyCode,
    countryCode: pricing.isoCode,
    item,
  };
}

export function verifyRazorpayCheckoutSignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
  keySecret: string;
}): boolean {
  const expected = crypto
    .createHmac("sha256", params.keySecret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(params.signature.trim(), "utf8");
  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}

export function verifyRazorpayWebhookSignature(params: {
  rawBody: string;
  signature: string;
  webhookSecret: string;
}): boolean {
  const expected = crypto
    .createHmac("sha256", params.webhookSecret)
    .update(params.rawBody)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const providedBuf = Buffer.from(params.signature.trim(), "utf8");
  if (expectedBuf.length !== providedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, providedBuf);
}
