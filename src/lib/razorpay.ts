import crypto from "crypto";
import { z } from "zod";
import {
  buildCountryPaymentCatalog,
  getRazorpayCatalogItem,
  RAZORPAY_CATALOG,
  type PaymentCurrency,
  type PaymentPlanId,
  type RazorpayCatalogItem,
} from "@/lib/payment-catalog";
import { getCurrencyDecimals } from "@/lib/quotation.server";

export {
  buildCountryPaymentCatalog,
  getRazorpayCatalogItem,
  RAZORPAY_CATALOG,
  type PaymentCurrency,
  type PaymentPlanId,
  type RazorpayCatalogItem,
};

/**
 * Returns the exact currencies verified and enabled on the active Razorpay merchant account.
 * Defaults strictly to ["USD", "INR"] until additional currencies are independently verified
 * and approved on the live Razorpay merchant account.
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

/**
 * Computes exact Razorpay integer minor-unit amount for any ISO currency:
 * - 0-decimal currencies (JPY, KRW): 1x
 * - 2-decimal currencies (USD, INR, GBP, EUR, AED, ...): 100x
 * - 3-decimal currencies (KWD, BHD, OMR): 1000x
 */
export function toGatewayMinorUnits(
  amountMajor: number,
  currencyCode: string
): number {
  const decimals = getCurrencyDecimals(currencyCode);
  return Math.round(amountMajor * Math.pow(10, decimals));
}

export const createQuotationOrderSchema = z.object({
  accessToken: z.string().trim().min(20).max(200),
  customerEmail: z.string().trim().email().max(150),
  installmentType: z.enum(["deposit_50", "balance_50"]).default("deposit_50"),
});

export const verifyQuotationPaymentSchema = z.object({
  accessToken: z.string().trim().min(20).max(200),
  customerEmail: z.string().trim().email().max(150),
  razorpay_order_id: z.string().trim().min(6).max(120),
  razorpay_payment_id: z.string().trim().min(6).max(120),
  razorpay_signature: z.string().trim().min(32).max(256),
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

  const keyId =
    rawKeyId.startsWith("REPLACE_") || rawKeyId.startsWith("CHANGE_ME")
      ? ""
      : rawKeyId;
  const keySecret =
    rawKeySecret.startsWith("REPLACE_") || rawKeySecret.startsWith("CHANGE_ME")
      ? ""
      : rawKeySecret;
  const webhookSecret =
    rawWebhookSecret.startsWith("REPLACE_") ||
    rawWebhookSecret.startsWith("CHANGE_ME")
      ? ""
      : rawWebhookSecret;

  return {
    keyId,
    keySecret,
    webhookSecret,
    configured: Boolean(keyId && keySecret),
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
