import crypto from "crypto";
import { describe, expect, it } from "vitest";
import {
  RAZORPAY_CATALOG,
  resolveOrderAmountSubunits,
  verifyRazorpayCheckoutSignature,
  verifyRazorpayWebhookSignature,
} from "@/lib/razorpay";
import { issueAuthoritativeQuotation } from "@/lib/quotation.server";

describe("razorpay payment security & multi-country catalog", () => {
  it("enforces server-side exact 50% deposit amounts in USD cents and INR paise and ignores client tampering", () => {
    const usd = resolveOrderAmountSubunits({
      planId: "business-accelerator-deposit",
      countryCode: "US",
      currency: "USD",
      customAmount: 1, // tampered client input must be ignored for fixed plans
    });
    expect(usd.ok).toBe(true);
    if (usd.ok) {
      expect(usd.amountMajor).toBe(1249.5);
      expect(usd.amountSubunits).toBe(124950);
    }

    const inr = resolveOrderAmountSubunits({
      planId: "business-launch-deposit",
      countryCode: "IN",
      currency: "INR",
    });
    expect(inr.ok).toBe(true);
    if (inr.ok) {
      // India Launch is ₹49,999; exact 50% kickoff deposit is ₹25,000 (2,500,000 paise)
      expect(inr.amountMajor).toBe(25000);
      expect(inr.amountSubunits).toBe(2500000);
    }
  });

  it("blocks silent currency substitution for currencies not yet enabled on Razorpay", () => {
    // GBP is not in default ["USD", "INR"] enabled currencies -> must block with 422 code
    const gbpAttempt = resolveOrderAmountSubunits({
      planId: "business-launch-deposit",
      countryCode: "GB",
      currency: "GBP",
      enabledCurrenciesOverride: ["USD", "INR"],
    });
    expect(gbpAttempt.ok).toBe(false);
    if (!gbpAttempt.ok) {
      expect(gbpAttempt.code).toBe("CURRENCY_REQUIRES_SETTLEMENT_APPROVAL");
    }

    // Attempting to silently pay a UK fixed package in USD without signed quotation must be blocked
    const silentUsdSwitch = resolveOrderAmountSubunits({
      planId: "business-launch-deposit",
      countryCode: "GB",
      currency: "USD",
      enabledCurrenciesOverride: ["USD", "INR"],
    });
    expect(silentUsdSwitch.ok).toBe(false);
    if (!silentUsdSwitch.ok) {
      expect(silentUsdSwitch.code).toBe("CURRENCY_MISMATCH");
    }

    // Once GBP is enabled on merchant account, exact UK 50% deposit (£399.50 -> 39950 pence) resolves cleanly
    const gbpEnabled = resolveOrderAmountSubunits({
      planId: "business-launch-deposit",
      countryCode: "GB",
      currency: "GBP",
      enabledCurrenciesOverride: ["USD", "INR", "GBP"],
    });
    expect(gbpEnabled.ok).toBe(true);
    if (gbpEnabled.ok) {
      expect(gbpEnabled.amountMajor).toBe(399.5);
      expect(gbpEnabled.amountSubunits).toBe(39950);
    }
  });

  it("honors signed preserved quotations and blocks currency tampering on signed quotes", () => {
    const issued = issueAuthoritativeQuotation({
      countryCode: "AE",
      packageId: "business-accelerator",
      customerName: "Tariq Al Mansoori",
      customerEmail: "tariq@dubaiproperties.ae",
      discountTier: "introductory",
      discountPercent: 5,
      settlementCurrency: "USD",
      settlementDepositAmount: 1165,
      settlementApprovalNote: "Approved USD equivalent for AED 8,549.05 quote",
    });
    expect(issued.ok).toBe(true);
    if (!issued.ok) return;

    const resolved = resolveOrderAmountSubunits({
      planId: "signed-quotation",
      currency: "USD",
      quotationToken: issued.token,
      enabledCurrenciesOverride: ["USD", "INR"],
    });
    expect(resolved.ok).toBe(true);
    if (resolved.ok) {
      expect(resolved.amountMajor).toBe(1165);
      expect(resolved.amountSubunits).toBe(116500);
      expect(resolved.quotedCurrency).toBe("AED");
      expect(resolved.currency).toBe("USD");
    }

    // Attempting to pay signed USD quote as INR must fail
    const wrongCurrency = resolveOrderAmountSubunits({
      planId: "signed-quotation",
      currency: "INR",
      quotationToken: issued.token,
      enabledCurrenciesOverride: ["USD", "INR"],
    });
    expect(wrongCurrency.ok).toBe(false);
  });

  it("validates custom invoice bounds and explicit alternative settlement consent", () => {
    const tooLowUsd = resolveOrderAmountSubunits({
      planId: "custom-invoice",
      countryCode: "US",
      currency: "USD",
      customAmount: 10,
    });
    expect(tooLowUsd.ok).toBe(false);

    const validUsd = resolveOrderAmountSubunits({
      planId: "custom-invoice",
      countryCode: "US",
      currency: "USD",
      customAmount: 1500.5,
    });
    expect(validUsd.ok).toBe(true);
    if (validUsd.ok) {
      expect(validUsd.amountSubunits).toBe(150050);
    }

    const validInr = resolveOrderAmountSubunits({
      planId: "custom-invoice",
      countryCode: "IN",
      currency: "INR",
      customAmount: 75000,
    });
    expect(validInr.ok).toBe(true);
    if (validInr.ok) {
      expect(validInr.amountSubunits).toBe(7500000);
    }

    // UK custom invoice settled in USD without explicit approval must be blocked
    const unapprovedAlt = resolveOrderAmountSubunits({
      planId: "custom-invoice",
      countryCode: "GB",
      currency: "USD",
      customAmount: 1000,
      approvedAlternativeSettlement: false,
    });
    expect(unapprovedAlt.ok).toBe(false);

    // With explicit customer approval it succeeds
    const approvedAlt = resolveOrderAmountSubunits({
      planId: "custom-invoice",
      countryCode: "GB",
      currency: "USD",
      customAmount: 1000,
      approvedAlternativeSettlement: true,
    });
    expect(approvedAlt.ok).toBe(true);
  });

  it("verifies authentic HMAC-SHA256 checkout signatures and rejects tampered ones", () => {
    const secret = "test_secret_key_12345";
    const orderId = "order_Test123456789";
    const paymentId = "pay_Test987654321";

    const validSig = crypto
      .createHmac("sha256", secret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    expect(
      verifyRazorpayCheckoutSignature({
        orderId,
        paymentId,
        signature: validSig,
        keySecret: secret,
      })
    ).toBe(true);

    expect(
      verifyRazorpayCheckoutSignature({
        orderId,
        paymentId,
        signature: "0".repeat(64),
        keySecret: secret,
      })
    ).toBe(false);
  });

  it("verifies authentic Razorpay webhook signatures and rejects forged webhooks", () => {
    const webhookSecret = "whsec_teranova_test";
    const rawBody = JSON.stringify({ event: "payment.captured", payload: {} });
    const sig = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    expect(
      verifyRazorpayWebhookSignature({
        rawBody,
        signature: sig,
        webhookSecret,
      })
    ).toBe(true);

    expect(
      verifyRazorpayWebhookSignature({
        rawBody: `${rawBody} `,
        signature: sig,
        webhookSecret,
      })
    ).toBe(false);

    expect(RAZORPAY_CATALOG.length).toBeGreaterThanOrEqual(8);
  });
});
