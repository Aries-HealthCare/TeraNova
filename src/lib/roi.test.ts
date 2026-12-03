import { describe, expect, it } from "vitest";
import { calculateWebsiteRoi } from "@/lib/roi";

describe("calculateWebsiteRoi", () => {
  it("calculates expected monthly contribution, break-even, payback and annual net", () => {
    const result = calculateWebsiteRoi({
      websiteInvestment: 2499,
      averageCustomerRevenue: 1200,
      contributionMarginPercent: 50,
      estimatedAdditionalCustomersPerMonth: 2,
      monthlyMaintenanceCost: 150,
    });

    expect(result.contributionPerCustomer).toBe(600);
    expect(result.monthlyIncrementalContribution).toBe(1200);
    expect(result.monthlyNetContribution).toBe(1050);
    expect(result.breakEvenCustomers).toBe(5);
    expect(result.paybackPeriodMonths).toBe(2.4);
    expect(result.annualContributionAfterCosts).toBe(1200 * 12 - 150 * 12 - 2499);
    expect(result.isViableMonthly).toBe(true);
  });

  it("handles zero contribution margin gracefully without division by zero", () => {
    const result = calculateWebsiteRoi({
      websiteInvestment: 1000,
      averageCustomerRevenue: 500,
      contributionMarginPercent: 0,
      estimatedAdditionalCustomersPerMonth: 3,
      monthlyMaintenanceCost: 100,
    });

    expect(result.breakEvenCustomers).toBeNull();
    expect(result.paybackPeriodMonths).toBeNull();
    expect(result.isViableMonthly).toBe(false);
  });

  it("returns null payback period when monthly maintenance exceeds incremental contribution", () => {
    const result = calculateWebsiteRoi({
      websiteInvestment: 2500,
      averageCustomerRevenue: 200,
      contributionMarginPercent: 25,
      estimatedAdditionalCustomersPerMonth: 1,
      monthlyMaintenanceCost: 150,
    });

    expect(result.monthlyIncrementalContribution).toBe(50);
    expect(result.monthlyNetContribution).toBe(-100);
    expect(result.paybackPeriodMonths).toBeNull();
    expect(result.isViableMonthly).toBe(false);
  });
});
