import crypto from "crypto";
import { describe, expect, it } from "vitest";
import {
  RAZORPAY_CATALOG,
  resolveOrderAmountSubunits,
  verifyRazorpayCheckoutSignature,
  verifyRazorpayWebhookSignature,
} from "@/lib/razorpay";

describe("razorpay payment security & catalog", () => {
  it("enforces server-side fixed catalog amounts in USD cents and INR paise", () => {
    const usd = resolveOrderAmountSubunits({
      planId: "business-accelerator-deposit",
      currency: "USD",
      customAmount: 1, // tampered client input must be ignored for fixed plans
    });
    expect(usd.ok).toBe(true);
    if (usd.ok) {
      expect(usd.amountMajor).toBe(1250);
      expect(usd.amountSubunits).toBe(125000);
    }

    const inr = resolveOrderAmountSubunits({
      planId: "business-launch-deposit",
      currency: "INR",
    });
    expect(inr.ok).toBe(true);
    if (inr.ok) {
      expect(inr.amountMajor).toBe(42500);
      expect(inr.amountSubunits).toBe(4250000);
    }
  });

  it("validates custom invoice bounds cleanly in USD and INR", () => {
    const tooLowUsd = resolveOrderAmountSubunits({
      planId: "custom-invoice",
      currency: "USD",
      customAmount: 10,
    });
    expect(tooLowUsd.ok).toBe(false);

    const validUsd = resolveOrderAmountSubunits({
      planId: "custom-invoice",
      currency: "USD",
      customAmount: 1500.5,
    });
    expect(validUsd.ok).toBe(true);
    if (validUsd.ok) {
      expect(validUsd.amountSubunits).toBe(150050);
    }

    const validInr = resolveOrderAmountSubunits({
      planId: "custom-invoice",
      currency: "INR",
      customAmount: 75000,
    });
    expect(validInr.ok).toBe(true);
    if (validInr.ok) {
      expect(validInr.amountSubunits).toBe(7500000);
    }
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
