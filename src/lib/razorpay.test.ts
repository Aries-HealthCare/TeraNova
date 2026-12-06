import crypto from "crypto";
import { describe, expect, it } from "vitest";
import {
  RAZORPAY_CATALOG,
  buildCountryPaymentCatalog,
  getEnabledRazorpayCurrencies,
  toGatewayMinorUnits,
  verifyRazorpayCheckoutSignature,
  verifyRazorpayWebhookSignature,
} from "@/lib/razorpay";
import { getCountryPricingByIso } from "@/config/pricing-engine";

describe("razorpay cryptographic verification & catalog precision", () => {
  it("builds authoritative regional catalogs with exact 50% deposits across currencies", () => {
    const usCatalog = buildCountryPaymentCatalog(getCountryPricingByIso("US"));
    const usAccelDeposit = usCatalog.find(
      (i) => i.id === "business-accelerator-deposit"
    );
    expect(usAccelDeposit?.amountMajor).toBe(1249.5);
    expect(toGatewayMinorUnits(1249.5, "USD")).toBe(124950);

    const inCatalog = buildCountryPaymentCatalog(getCountryPricingByIso("IN"));
    const inLaunchDeposit = inCatalog.find(
      (i) => i.id === "business-launch-deposit"
    );
    expect(inLaunchDeposit?.amountMajor).toBe(25000);
    expect(toGatewayMinorUnits(25000, "INR")).toBe(2500000);

    const kwCatalog = buildCountryPaymentCatalog(getCountryPricingByIso("KW"));
    const kwLaunchDeposit = kwCatalog.find(
      (i) => i.id === "business-launch-deposit"
    );
    expect(kwLaunchDeposit?.amountMajor).toBe(159.5);
    // 3-decimal currency (KWD) MUST be 1000x (159,500 fils), never 100x
    expect(toGatewayMinorUnits(159.5, "KWD")).toBe(159500);

    expect(RAZORPAY_CATALOG.length).toBeGreaterThanOrEqual(8);
  });

  it("defaults enabled Razorpay currencies strictly to USD and INR", () => {
    const prev = process.env.RAZORPAY_ENABLED_CURRENCIES;
    delete process.env.RAZORPAY_ENABLED_CURRENCIES;
    expect(getEnabledRazorpayCurrencies()).toEqual(["USD", "INR"]);
    if (prev !== undefined) process.env.RAZORPAY_ENABLED_CURRENCIES = prev;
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
  });
});
