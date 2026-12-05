import crypto from "crypto";
import { z } from "zod";

export type PaymentCurrency = "USD" | "INR";

export interface RazorpayCatalogItem {
  id: string;
  label: string;
  category: "Project Deposit (50%)" | "Full Package" | "Monthly Care Plan" | "Custom Milestone / Invoice";
  description: string;
  amountUsd: number | null; // null = custom invoice amount
  amountInr: number | null;
  badge?: string;
}

/**
 * Authoritative server-side payment catalog.
 * Fixed catalog items enforce amounts strictly on the server so clients cannot tamper with totals.
 */
export const RAZORPAY_CATALOG: RazorpayCatalogItem[] = [
  {
    id: "business-launch-deposit",
    label: "Business Launch — 50% Kickoff Deposit",
    category: "Project Deposit (50%)",
    description:
      "Reserves your sprint slot for the Business Launch website package ($999 USD total; 50% kickoff deposit).",
    amountUsd: 500,
    amountInr: 42500,
    badge: "50% Kickoff",
  },
  {
    id: "business-launch-full",
    label: "Business Launch — Full Package",
    category: "Full Package",
    description:
      "Complete 5-page responsive custom website with SEO foundations and validated lead capture.",
    amountUsd: 999,
    amountInr: 84900,
  },
  {
    id: "business-accelerator-deposit",
    label: "Business Accelerator — 50% Kickoff Deposit",
    category: "Project Deposit (50%)",
    description:
      "Reserves your sprint slot for the Business Accelerator package ($2,499 USD total; 50% kickoff deposit).",
    amountUsd: 1250,
    amountInr: 106000,
    badge: "Most Popular",
  },
  {
    id: "business-accelerator-full",
    label: "Business Accelerator — Full Package",
    category: "Full Package",
    description:
      "Up to 10 bespoke pages, smooth interactive motion, booking/quoting flow and Core Web Vitals tuning.",
    amountUsd: 2499,
    amountInr: 212000,
  },
  {
    id: "digital-transformation-deposit",
    label: "Digital Transformation — Kickoff Deposit",
    category: "Project Deposit (50%)",
    description:
      "Kickoff milestone deposit for bespoke 3D WebGL, full-stack web apps or AI automation builds ($4,999+ USD scope).",
    amountUsd: 2500,
    amountInr: 212500,
    badge: "3D & Full-Stack",
  },
  {
    id: "essential-care",
    label: "Essential Care — Monthly Maintenance",
    category: "Monthly Care Plan",
    description:
      "Monthly framework updates, SSL/uptime monitoring, form delivery checks and 1 hr content updates.",
    amountUsd: 149,
    amountInr: 12500,
  },
  {
    id: "growth-care",
    label: "Growth Care — Monthly SEO & Care Plan",
    category: "Monthly Care Plan",
    description:
      "Quarterly Core Web Vitals & SEO audits, priority updates (4 hrs/mo) and ongoing conversion tuning.",
    amountUsd: 349,
    amountInr: 29500,
  },
  {
    id: "custom-invoice",
    label: "Custom Milestone / Written Quote Invoice",
    category: "Custom Milestone / Invoice",
    description:
      "Pay any agreed milestone, custom software retainer or written quotation using your TeraNova reference ID.",
    amountUsd: null,
    amountInr: null,
    badge: "Flexible",
  },
];

export function getRazorpayCatalogItem(id: string): RazorpayCatalogItem | undefined {
  return RAZORPAY_CATALOG.find((item) => item.id === id);
}

export const createRazorpayOrderSchema = z.object({
  planId: z.string().trim().min(2).max(80),
  currency: z.enum(["USD", "INR"]),
  customerName: z.string().trim().min(2, "Please enter your full name").max(100),
  customerEmail: z.string().trim().email("Please enter a valid email address").max(150),
  customerPhone: z.string().trim().max(30).optional().default(""),
  company: z.string().trim().max(120).optional().default(""),
  invoiceRef: z.string().trim().max(80).optional().default(""),
  customAmount: z.number().positive().optional(),
});

export const verifyRazorpayPaymentSchema = z.object({
  razorpay_order_id: z.string().trim().min(6).max(120),
  razorpay_payment_id: z.string().trim().min(6).max(120),
  razorpay_signature: z.string().trim().min(32).max(256),
  planId: z.string().trim().min(2).max(80),
  currency: z.enum(["USD", "INR"]),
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
  const webhookSecret = rawWebhookSecret.startsWith("REPLACE_") ? "" : rawWebhookSecret;

  return {
    keyId,
    keySecret,
    webhookSecret,
    configured: Boolean(keyId && keySecret),
  };
}

/**
 * Resolves authoritative integer subunit amount (cents for USD, paise for INR).
 * Enforces catalog totals on fixed items and strict bounds on custom invoices.
 */
export function resolveOrderAmountSubunits(input: {
  planId: string;
  currency: PaymentCurrency;
  customAmount?: number;
}): { ok: true; amountSubunits: number; amountMajor: number; item: RazorpayCatalogItem } | { ok: false; error: string } {
  const item = getRazorpayCatalogItem(input.planId);
  if (!item) {
    return { ok: false, error: "Invalid payment package selected." };
  }

  if (item.id === "custom-invoice") {
    const val = input.customAmount;
    if (typeof val !== "number" || !Number.isFinite(val)) {
      return { ok: false, error: "Please enter a valid invoice amount." };
    }
    if (input.currency === "USD" && (val < 50 || val > 25000)) {
      return {
        ok: false,
        error: "Custom USD invoice payments must be between $50 and $25,000 USD.",
      };
    }
    if (input.currency === "INR" && (val < 1000 || val > 2000000)) {
      return {
        ok: false,
        error: "Custom INR invoice payments must be between ₹1,000 and ₹20,00,000 INR.",
      };
    }
    const roundedMajor = Math.round(val * 100) / 100;
    return {
      ok: true,
      amountMajor: roundedMajor,
      amountSubunits: Math.round(roundedMajor * 100),
      item,
    };
  }

  const fixedMajor = input.currency === "USD" ? item.amountUsd : item.amountInr;
  if (!fixedMajor || fixedMajor <= 0) {
    return { ok: false, error: "Selected package does not support this currency." };
  }

  return {
    ok: true,
    amountMajor: fixedMajor,
    amountSubunits: Math.round(fixedMajor * 100),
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
