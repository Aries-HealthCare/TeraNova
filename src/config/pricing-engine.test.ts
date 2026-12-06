import crypto from "crypto";
import { describe, expect, it } from "vitest";
import {
  COUNTRY_PRICING_MATRIX,
  INTERNATIONAL_FALLBACK_PRICING,
  getCountryPricingByIso,
  isRestrictedTerritory,
  isSupportedCountryIso,
} from "@/config/pricing-engine";
import {
  FREE_DEMO_JOURNEY_STEPS,
  calculateDiscountedQuotation,
  calculateExactSplitDeposit,
  formatRegionalMoney,
  getLocalizedBudgetRanges,
  getLocalizedPackages,
} from "@/lib/quotation";
import { verifyLegacySignedQuotationToken } from "@/lib/quotation.server";
import { toGatewayMinorUnits } from "@/lib/razorpay";

describe("centralised country-specific pricing engine", () => {
  it("validates structural integrity and profitability floors for all 40 configured countries", () => {
    expect(COUNTRY_PRICING_MATRIX.length).toBe(40);

    const seenIso = new Set<string>();
    for (const c of COUNTRY_PRICING_MATRIX) {
      expect(seenIso.has(c.isoCode)).toBe(false);
      seenIso.add(c.isoCode);

      expect(c.countryName.length).toBeGreaterThan(1);
      expect(c.currencyCode).toMatch(/^[A-Z]{3}$/);
      expect(c.packages.businessLaunch).toBeGreaterThan(0);
      expect(c.packages.businessAccelerator).toBeGreaterThan(
        c.packages.businessLaunch
      );
      expect(c.packages.digitalTransformation).toBeGreaterThan(
        c.packages.businessAccelerator
      );
      expect(c.maintenance.essentialCareMonthly).toBeGreaterThan(0);
      expect(c.maintenance.growthCareMonthly).toBeGreaterThan(
        c.maintenance.essentialCareMonthly
      );
      expect(c.maxAuthorizedDiscountPercent).toBe(15);
      expect(c.researchReferences.length).toBeGreaterThanOrEqual(1);
      expect(c.effectiveDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);

      expect(c.minimumProfitableQuotation.businessLaunch).toBeGreaterThan(0);
      expect(c.minimumProfitableQuotation.businessLaunch).toBeLessThanOrEqual(
        c.packages.businessLaunch
      );
      expect(
        c.minimumProfitableQuotation.businessAccelerator
      ).toBeLessThanOrEqual(c.packages.businessAccelerator);
      expect(
        c.minimumProfitableQuotation.digitalTransformation
      ).toBeLessThanOrEqual(c.packages.digitalTransformation);

      const formatted = formatRegionalMoney(c.packages.businessLaunch, c, {
        includeCode: true,
      });
      expect(formatted).toContain(c.currencyCode);
    }
  });

  it("matches all 14 core proposed country prices exactly", () => {
    const expectedCore: Array<[string, string, number, number, number]> = [
      ["US", "USD", 999, 2499, 4999],
      ["GB", "GBP", 799, 1799, 3999],
      ["CA", "CAD", 1399, 3299, 6999],
      ["AU", "AUD", 1499, 3499, 7499],
      ["NZ", "NZD", 1599, 3799, 7999],
      ["AE", "AED", 3499, 8999, 17999],
      ["SA", "SAR", 3999, 9499, 19999],
      ["SG", "SGD", 1499, 3499, 6999],
      ["DE", "EUR", 999, 2499, 4999],
      ["FR", "EUR", 999, 2299, 4999],
      ["IE", "EUR", 999, 2499, 4999],
      ["NL", "EUR", 1099, 2499, 5499],
      ["CH", "CHF", 1299, 2999, 6499],
      ["IN", "INR", 49999, 119999, 249999],
    ];

    for (const [iso, curr, launch, accel, transform] of expectedCore) {
      const record = getCountryPricingByIso(iso);
      expect(record.isoCode).toBe(iso);
      expect(record.currencyCode).toBe(curr);
      expect(record.packages.businessLaunch).toBe(launch);
      expect(record.packages.businessAccelerator).toBe(accel);
      expect(record.packages.digitalTransformation).toBe(transform);
    }
  });

  it("maintains independent country prices within shared EUR currency zone", () => {
    const de = getCountryPricingByIso("DE");
    const fr = getCountryPricingByIso("FR");
    const nl = getCountryPricingByIso("NL");
    const itPricing = getCountryPricingByIso("IT");
    const es = getCountryPricingByIso("ES");

    expect(fr.packages.businessAccelerator).not.toBe(
      de.packages.businessAccelerator
    );
    expect(nl.packages.businessLaunch).not.toBe(de.packages.businessLaunch);
    expect(nl.packages.digitalTransformation).not.toBe(
      de.packages.digitalTransformation
    );
    expect(itPricing.packages.businessLaunch).not.toBe(
      nl.packages.businessLaunch
    );
    expect(es.packages.businessAccelerator).not.toBe(
      itPricing.packages.businessAccelerator
    );
  });

  it("handles unsupported countries via explicit international fallback and flags restricted territories", () => {
    const unknown = getCountryPricingByIso("FJ");
    expect(unknown.isoCode).toBe("INTL");
    expect(unknown.verificationStatus).toBe("international_fallback");
    expect(unknown).toEqual(INTERNATIONAL_FALLBACK_PRICING);
    expect(isSupportedCountryIso("FJ")).toBe(false);
    expect(isSupportedCountryIso("UK")).toBe(true);
    expect(getCountryPricingByIso("UK").isoCode).toBe("GB");

    expect(isRestrictedTerritory("KP")).toBe(true);
    expect(isRestrictedTerritory("IR")).toBe(true);
    expect(isRestrictedTerritory("GB")).toBe(false);
  });

  it("enforces selective discount tiers (5% / 10% / 15%) and strictly blocks breaches of profitability floors", () => {
    const uk = getCountryPricingByIso("GB");

    const intro5 = calculateDiscountedQuotation({
      pricing: uk,
      packageId: "business-accelerator",
      discountTier: "introductory",
      requestedDiscountPercent: 5,
    });
    expect(intro5.ok).toBe(true);
    expect(intro5.appliedDiscountPercent).toBe(5);

    const introTooHigh = calculateDiscountedQuotation({
      pricing: uk,
      packageId: "business-accelerator",
      discountTier: "introductory",
      requestedDiscountPercent: 8,
    });
    expect(introTooHigh.ok).toBe(false);

    const founder15 = calculateDiscountedQuotation({
      pricing: uk,
      packageId: "business-accelerator",
      discountTier: "founder_approved",
      requestedDiscountPercent: 15,
    });
    expect(founder15.ok).toBe(true);

    const overMax20 = calculateDiscountedQuotation({
      pricing: uk,
      packageId: "business-accelerator",
      discountTier: "founder_approved",
      requestedDiscountPercent: 20,
    });
    expect(overMax20.ok).toBe(false);

    const belowFloor = calculateDiscountedQuotation({
      pricing: uk,
      packageId: "business-launch",
      discountTier: "acquisition",
      requestedDiscountPercent: 10,
      customBaseAmount: 700,
    });
    expect(belowFloor.ok).toBe(false);
    expect(belowFloor.breachesProfitabilityFloor).toBe(true);
  });

  it("computes exact 50% deposit + balance arithmetic and correct minor-unit precision for 0-, 2-, and 3-decimal currencies", () => {
    const cases: Array<[number, 0 | 2 | 3]> = [
      [999, 2],
      [799, 2],
      [49999, 0],
      [119999, 0],
      [159000, 0],
      [319, 3],
      [1799, 2],
    ];

    for (const [total, decimals] of cases) {
      const split = calculateExactSplitDeposit(total, decimals);
      expect(split.depositSubunits + split.balanceSubunits).toBe(
        split.totalSubunits
      );
      expect(
        Math.abs(split.depositMajor + split.balanceMajor - split.totalMajor)
      ).toBeLessThan(1e-9);
    }

    expect(toGatewayMinorUnits(159000, "JPY")).toBe(159000);
    expect(toGatewayMinorUnits(999, "USD")).toBe(99900);
    expect(toGatewayMinorUnits(319, "KWD")).toBe(319000);
    expect(toGatewayMinorUnits(379, "BHD")).toBe(379000);
    expect(toGatewayMinorUnits(369, "OMR")).toBe(369000);
  });

  it("verifies historical legacy signed tokens strictly via schema + HMAC and rejects tampering", () => {
    const secret = "dedicated-legacy-migration-secret-32-chars-minimum";
    const legacyQuote = {
      quoteId: "TN-Q-20261206-LEG001",
      countryCode: "GB",
      countryName: "United Kingdom",
      packageId: "business-accelerator",
      quotedCurrency: "GBP",
      listAmount: 1799,
      discountTier: "acquisition",
      discountPercent: 10,
      discountAmount: 179.9,
      finalAmount: 1619.1,
      depositAmount: 809.55,
      balanceAmount: 809.55,
      settlementCurrency: "USD",
      settlementDepositAmount: 1030,
      customerName: "Oliver Bennett",
      customerEmail: "oliver@harbourclinic.co.uk",
      issuedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
      pricingEffectiveDate: "2026-12-06",
      status: "accepted",
    };

    const payloadB64 = Buffer.from(JSON.stringify(legacyQuote), "utf8").toString(
      "base64url"
    );
    const sig = crypto
      .createHmac("sha256", secret)
      .update(payloadB64)
      .digest("base64url");

    const ok = verifyLegacySignedQuotationToken(`${payloadB64}.${sig}`, secret);
    expect(ok.ok).toBe(true);

    const tamperedB64 = Buffer.from(
      JSON.stringify({ ...legacyQuote, settlementDepositAmount: 1 }),
      "utf8"
    ).toString("base64url");
    const tampered = verifyLegacySignedQuotationToken(
      `${tamperedB64}.${sig}`,
      secret
    );
    expect(tampered.ok).toBe(false);
  });

  it("exposes all 13 free personalised homepage demo journey steps and localized CTAs", () => {
    expect(FREE_DEMO_JOURNEY_STEPS).toHaveLength(13);
    const inPackages = getLocalizedPackages(getCountryPricingByIso("IN"));
    expect(inPackages).toHaveLength(3);
    for (const pkg of inPackages) {
      expect(pkg.ctaLabel).toBe("Get Your Free Personalised Homepage Demo");
    }
    const ukBudgets = getLocalizedBudgetRanges(getCountryPricingByIso("GB"));
    expect(ukBudgets[0]).toContain("GBP");
  });
});
