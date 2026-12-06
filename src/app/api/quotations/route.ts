import { NextResponse } from "next/server";
import { z } from "zod";
import { siteConfig } from "@/config/site";
import {
  issueAuthoritativeQuotation,
  verifyQuotationToken,
} from "@/lib/quotation.server";

const issueQuotationSchema = z.object({
  countryCode: z.string().trim().min(2).max(4),
  packageId: z.enum([
    "business-launch",
    "business-accelerator",
    "digital-transformation",
  ]),
  customerName: z.string().trim().min(2).max(100),
  customerEmail: z.string().trim().email().max(150),
  company: z.string().trim().max(120).optional(),
  discountTier: z
    .enum(["none", "introductory", "acquisition", "founder_approved"])
    .optional()
    .default("none"),
  discountPercent: z.number().min(0).max(15).optional().default(0),
  customBaseAmount: z.number().positive().optional(),
  settlementCurrency: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/)
    .optional(),
  settlementDepositAmount: z.number().positive().optional(),
  settlementApprovalNote: z.string().trim().max(300).optional(),
  validDays: z.number().int().min(1).max(90).optional().default(14),
});

/**
 * GET /api/quotations?token=<signed_token>
 * Verifies an issued quotation token and returns the immutable preserved quotation.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token")?.trim();

  if (!token) {
    return NextResponse.json(
      { ok: false, error: "Missing quotation token parameter." },
      { status: 400 }
    );
  }

  const verified = verifyQuotationToken(token);
  if (!verified.ok) {
    return NextResponse.json(
      { ok: false, code: "INVALID_QUOTATION", error: verified.error },
      { status: 400 }
    );
  }

  return NextResponse.json(
    { ok: true, quotation: verified.quotation },
    { status: 200 }
  );
}

/**
 * POST /api/quotations
 * Issues a server-authoritative, HMAC-signed quotation enforcing country pricing,
 * authorized discount caps (5% / 10% / 15%), profitability floors, and exact 50% deposit math.
 *
 * Non-zero discounts require the server's `QUOTATION_ADMIN_KEY` header when configured.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const parsed = issueQuotationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION_ERROR",
        error: "Invalid quotation request fields.",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const adminKey = process.env.QUOTATION_ADMIN_KEY?.trim();
  const requestingDiscount =
    parsed.data.discountPercent > 0 || parsed.data.discountTier !== "none";
  if (requestingDiscount && adminKey) {
    const provided = request.headers.get("x-teranova-admin-key")?.trim() || "";
    if (provided !== adminKey) {
      return NextResponse.json(
        {
          ok: false,
          code: "DISCOUNT_AUTHORIZATION_REQUIRED",
          error:
            "Authorized commercial approval header is required to issue discounted quotations.",
        },
        { status: 403 }
      );
    }
  }

  const issued = issueAuthoritativeQuotation(parsed.data);
  if (!issued.ok) {
    return NextResponse.json(
      { ok: false, code: "QUOTATION_POLICY_REJECTED", error: issued.error },
      { status: 422 }
    );
  }

  const paymentLink = `${siteConfig.url}/pay?quote=${encodeURIComponent(
    issued.token
  )}`;

  return NextResponse.json(
    {
      ok: true,
      quotation: issued.quotation,
      token: issued.token,
      paymentLink,
    },
    { status: 201 }
  );
}
