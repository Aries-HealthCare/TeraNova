export interface RoiInputs {
  websiteInvestment: number;
  averageCustomerRevenue: number;
  contributionMarginPercent: number;
  estimatedAdditionalCustomersPerMonth: number;
  monthlyMaintenanceCost: number;
}

export interface RoiOutputs {
  contributionPerCustomer: number;
  monthlyIncrementalContribution: number;
  monthlyNetContribution: number;
  breakEvenCustomers: number | null;
  paybackPeriodMonths: number | null;
  annualContributionAfterCosts: number;
  isViableMonthly: boolean;
}

export function calculateWebsiteRoi(inputs: RoiInputs): RoiOutputs {
  const investment = Math.max(0, Number(inputs.websiteInvestment) || 0);
  const avgRevenue = Math.max(0, Number(inputs.averageCustomerRevenue) || 0);
  const marginPct = Math.min(100, Math.max(0, Number(inputs.contributionMarginPercent) || 0));
  const additionalCustomers = Math.max(
    0,
    Number(inputs.estimatedAdditionalCustomersPerMonth) || 0
  );
  const monthlyMaintenance = Math.max(0, Number(inputs.monthlyMaintenanceCost) || 0);

  const contributionPerCustomer = avgRevenue * (marginPct / 100);
  const monthlyIncrementalContribution = contributionPerCustomer * additionalCustomers;
  const monthlyNetContribution = monthlyIncrementalContribution - monthlyMaintenance;

  const breakEvenCustomers =
    contributionPerCustomer > 0
      ? Math.ceil(investment / contributionPerCustomer)
      : null;

  const isViableMonthly = monthlyNetContribution > 0;
  const paybackPeriodMonths =
    investment === 0
      ? 0
      : isViableMonthly
        ? Number((investment / monthlyNetContribution).toFixed(1))
        : null;

  const annualContributionAfterCosts =
    monthlyIncrementalContribution * 12 - monthlyMaintenance * 12 - investment;

  return {
    contributionPerCustomer,
    monthlyIncrementalContribution,
    monthlyNetContribution,
    breakEvenCustomers,
    paybackPeriodMonths,
    annualContributionAfterCosts,
    isViableMonthly,
  };
}
