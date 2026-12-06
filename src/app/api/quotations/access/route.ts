import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import { PersistenceNotConfiguredError } from "@/lib/persistence.server";
import {
  acceptQuotationByCustomer,
  minorToMajor,
  verifyCustomerQuotationAccess,
} from "@/lib/quotation.server";
import { getEnabledRazorpayCurrencies } from "@/lib/razorpay";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "Referrer-Policy": "no-referrer",
} as const;

const customerAccessSchema = z.object({
  action: z.enum(["verify", "accept"]).default("verify"),
  accessToken: z.string().trim().min(20).max(200),
  customerEmail: z.string().trim().email().max(150),
  acceptTerms: z.boolean().optional().default(false),
  acceptSettlementTerms: z.boolean().optional().default(false),
});

/**
 * POST /api/quotations/access
 * Privacy-preserving customer verification & acceptance endpoint.
 * - Requires opaque access token + matching customer email before revealing commercial terms.
 * - Never returns PII from raw URLs.
 * - Enforces private/no-store caching and no-referrer policy.
 */
export async function POST(request: Request) {
  const clientIp = extractClientIp(request);
  const limit = checkRateLimit(`quotations:access:${clientIp}`, 12, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, code: "RATE_LIMITED", error: "Too many verification attempts. Please wait." },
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
      { ok: false, code: "INVALID_JSON", error: "Invalid request payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const parsed = customerAccessSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        code: "VALIDATION_ERROR",
        error: "Please enter a valid quotation access code and email address.",
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const enabledCurrencies = getEnabledRazorpayCurrencies();

    if (parsed.data.action === "accept") {
      const accepted = await acceptQuotationByCustomer({
        accessToken: parsed.data.accessToken,
        customerEmail: parsed.data.customerEmail,
        clientIp,
        acceptTerms: parsed.data.acceptTerms,
        acceptSettlementTerms: parsed.data.acceptSettlementTerms,
      });

      if (!accepted.ok) {
        return NextResponse.json(
          { ok: false, code: accepted.code, error: accepted.error },
          { status: accepted.status, headers: NO_STORE_HEADERS }
        );
      }

      const q = accepted.quotation;
      const sa = accepted.settlementApproval;
      const settlementCurrency = sa ? sa.settlementCurrency : q.quotedCurrency;
      const settlementDecimals = sa
        ? sa.settlementCurrencyDecimals
        : q.currencyDecimals;
      const settlementDepositMinor = sa
        ? sa.settlementDepositMinor
        : q.depositAmountMinor;

      return NextResponse.json(
        {
          ok: true,
          quotation: {
            quoteId: q.quoteId,
            version: q.version,
            status: q.status,
            countryCode: q.countryCode,
            countryName: q.countryName,
            packageId: q.packageId,
            quotedCurrency: q.quotedCurrency,
            currencyDecimals: q.currencyDecimals,
            listAmount: minorToMajor(q.listAmountMinor, q.currencyDecimals),
            discountPercent: q.discountPercent,
            finalAmount: minorToMajor(q.finalAmountMinor, q.currencyDecimals),
            depositAmount: minorToMajor(q.depositAmountMinor, q.currencyDecimals),
            balanceAmount: minorToMajor(q.balanceAmountMinor, q.currencyDecimals),
            taxTreatment: q.taxTreatment,
            termsVersion: q.termsVersion,
            customerName: q.customerName,
            customerEmail: q.customerEmail,
            company: q.company,
            expiresAt: q.expiresAt,
            customerAcceptedAt: q.customerAcceptedAt,
          },
          settlement: {
            presentmentCurrency: q.quotedCurrency,
            presentmentDepositAmount: minorToMajor(
              q.depositAmountMinor,
              q.currencyDecimals
            ),
            settlementCurrency,
            settlementDepositAmount: minorToMajor(
              settlementDepositMinor,
              settlementDecimals
            ),
            directRazorpaySupported: enabledCurrencies.includes(settlementCurrency),
            approvedConversion: sa
              ? {
                  approvalId: sa.approvalId,
                  approvedExchangeRate: sa.approvedExchangeRate,
                  conversionTimestamp: sa.conversionTimestamp,
                  rateSourceNote: sa.rateSourceNote,
                  conversionFee: minorToMajor(
                    sa.conversionFeeMinor,
                    sa.settlementCurrencyDecimals
                  ),
                }
              : null,
          },
          depositObligationId: accepted.depositObligationId,
        },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    }

    const verified = await verifyCustomerQuotationAccess({
      accessToken: parsed.data.accessToken,
      customerEmail: parsed.data.customerEmail,
    });

    if (!verified.ok) {
      return NextResponse.json(
        { ok: false, code: verified.code, error: verified.error },
        { status: verified.status, headers: NO_STORE_HEADERS }
      );
    }

    const q = verified.quotation;
    const sa = verified.settlementApproval;
    const settlementCurrency = sa ? sa.settlementCurrency : q.quotedCurrency;
    const settlementDecimals = sa
      ? sa.settlementCurrencyDecimals
      : q.currencyDecimals;
    const settlementDepositMinor = sa
      ? sa.settlementDepositMinor
      : q.depositAmountMinor;

    return NextResponse.json(
      {
        ok: true,
        quotation: {
          quoteId: q.quoteId,
          version: q.version,
          status: q.status,
          countryCode: q.countryCode,
          countryName: q.countryName,
          packageId: q.packageId,
          quotedCurrency: q.quotedCurrency,
          currencyDecimals: q.currencyDecimals,
          listAmount: minorToMajor(q.listAmountMinor, q.currencyDecimals),
          discountPercent: q.discountPercent,
          finalAmount: minorToMajor(q.finalAmountMinor, q.currencyDecimals),
          depositAmount: minorToMajor(q.depositAmountMinor, q.currencyDecimals),
          balanceAmount: minorToMajor(q.balanceAmountMinor, q.currencyDecimals),
          taxTreatment: q.taxTreatment,
          termsVersion: q.termsVersion,
          customerName: q.customerName,
          customerEmail: q.customerEmail,
          company: q.company,
          expiresAt: q.expiresAt,
          customerAcceptedAt: q.customerAcceptedAt,
        },
        settlement: {
          presentmentCurrency: q.quotedCurrency,
          presentmentDepositAmount: minorToMajor(
            q.depositAmountMinor,
            q.currencyDecimals
          ),
          settlementCurrency,
          settlementDepositAmount: minorToMajor(
            settlementDepositMinor,
            settlementDecimals
          ),
          directRazorpaySupported: enabledCurrencies.includes(settlementCurrency),
          approvedConversion: sa
            ? {
                approvalId: sa.approvalId,
                approvedExchangeRate: sa.approvedExchangeRate,
                conversionTimestamp: sa.conversionTimestamp,
                rateSourceNote: sa.rateSourceNote,
                conversionFee: minorToMajor(
                  sa.conversionFeeMinor,
                  sa.settlementCurrencyDecimals
                ),
              }
            : null,
        },
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    if (err instanceof PersistenceNotConfiguredError) {
      return NextResponse.json(
        {
          ok: false,
          code: "PERSISTENCE_NOT_CONFIGURED",
          error: "Quotation verification is temporarily unavailable.",
        },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { ok: false, code: "INTERNAL_ERROR", error: "Could not verify quotation." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
