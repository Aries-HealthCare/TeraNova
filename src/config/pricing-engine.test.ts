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
import {
  issueAuthoritativeQuotation,
  verifyQuotationToken,
} from "@/lib/quotation.server";

describe("centralised country-specific pricing engine", () => {
  it("validates structural integrity and profitability floors for all configured countries", () => {
    expect(COUNTRY_PRICING_MATRIX.length).toBeGreaterThanOrEqual(30);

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

      // Profitability floor must be positive and allow standard pricing cleanly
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

      // Intl.NumberFormat must format cleanly without throwing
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

    expect(de.currencyCode).toBe("EUR");
    expect(fr.currencyCode).toBe("EUR");
    expect(nl.currencyCode).toBe("EUR");
    expect(itPricing.currencyCode).toBe("EUR");
    expect(es.currencyCode).toBe("EUR");

    // Commercially distinct prices despite sharing EUR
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
    expect(isSupportedCountryIso("UK")).toBe(true); // alias normalized to GB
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
    expect(intro5.finalAmount).toBeLessThan(uk.packages.businessAccelerator);
    expect(intro5.finalAmount).toBeGreaterThanOrEqual(
      uk.minimumProfitableQuotation.businessAccelerator
    );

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
    expect(founder15.finalAmount).toBeGreaterThanOrEqual(
      uk.minimumProfitableQuotation.businessAccelerator
    );

    const overMax20 = calculateDiscountedQuotation({
      pricing: uk,
      packageId: "business-accelerator",
      discountTier: "founder_approved",
      requestedDiscountPercent: 20,
    });
    expect(overMax20.ok).toBe(false);

    // Custom low base breaching profitability floor must be blocked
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

  it("computes exact 50% deposit + balance arithmetic with zero rounding loss across 0-, 2-, and 3-decimal currencies", () => {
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

    // Specific exact values
    const usd999 = calculateExactSplitDeposit(999, 2);
    expect(usd999.depositMajor).toBe(499.5);
    expect(usd999.balanceMajor).toBe(499.5);

    const inr49999 = calculateExactSplitDeposit(49999, 0);
    expect(inr49999.depositMajor).toBe(25000);
    expect(inr49999.balanceMajor).toBe(24999);
  });

  it("issues and verifies tamper-proof signed quotations and preserves accepted prices", () => {
    const issued = issueAuthoritativeQuotation({
      countryCode: "GB",
      packageId: "business-accelerator",
      customerName: "Oliver Bennett",
      customerEmail: "oliver@harbourclinic.co.uk",
      company: "Harbour Dental Clinic",
      discountTier: "acquisition",
      discountPercent: 10,
      settlementCurrency: "USD",
      settlementDepositAmount: 1030,
      settlementApprovalNote: "Client approved USD settlement in writing.",
    });

    expect(issued.ok).toBe(true);
    if (!issued.ok) return;

    const verified = verifyQuotationToken(issued.token);
    expect(verified.ok).toBe(true);
    if (verified.ok) {
      expect(verified.quotation.quoteId).toBe(issued.quotation.quoteId);
      expect(verified.quotation.quotedCurrency).toBe("GBP");
      expect(verified.quotation.settlementCurrency).toBe("USD");
      expect(verified.quotation.discountPercent).toBe(10);
    }

    // Tampering with token payload must fail HMAC verification
    const [payload, sig] = issued.token.split(".");
    const tamperedPayload = Buffer.from(
      JSON.stringify({ ...issued.quotation, settlementDepositAmount: 1 }),
      "utf8"
    ).toString("base64url");
    const tamperedCheck = verifyQuotationToken(`${tamperedPayload}.${sig}`);
    expect(tamperedCheck.ok).toBe(false);
    expect(payload).not.toBe(tamperedPayload);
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
