import {
  getCountryPricingByIso,
  type CountryPricingRecord,
} from "@/config/pricing-engine";
import {
  calculateExactSplitDeposit,
  formatRegionalMoney,
} from "@/lib/quotation";

export type PaymentCurrency = string;

export type PaymentPlanId =
  | "business-launch-deposit"
  | "business-launch-full"
  | "business-accelerator-deposit"
  | "business-accelerator-full"
  | "digital-transformation-deposit"
  | "essential-care"
  | "growth-care"
  | "custom-invoice"
  | "signed-quotation";

export interface RazorpayCatalogItem {
  id: PaymentPlanId;
  label: string;
  category:
    | "Project Deposit (50%)"
    | "Full Package"
    | "Monthly Care Plan"
    | "Custom Milestone / Invoice";
  description: string;
  amountMajor: number | null;
  currencyCode: string;
  badge?: string;
}

/**
 * Client- & server-safe authoritative payment catalog builder derived strictly
 * from the centralised country pricing engine (zero duplicated prices).
 */
export function buildCountryPaymentCatalog(
  pricing: CountryPricingRecord
): RazorpayCatalogItem[] {
  const launchSplit = calculateExactSplitDeposit(
    pricing.packages.businessLaunch,
    pricing.currencyDecimals
  );
  const accelSplit = calculateExactSplitDeposit(
    pricing.packages.businessAccelerator,
    pricing.currencyDecimals
  );
  const transformSplit = calculateExactSplitDeposit(
    pricing.packages.digitalTransformation,
    pricing.currencyDecimals
  );

  const launchFmt = formatRegionalMoney(pricing.packages.businessLaunch, pricing, {
    includeCode: true,
  });
  const accelFmt = formatRegionalMoney(
    pricing.packages.businessAccelerator,
    pricing,
    { includeCode: true }
  );
  const transformFmt = formatRegionalMoney(
    pricing.packages.digitalTransformation,
    pricing,
    { includeCode: true }
  );

  return [
    {
      id: "business-launch-deposit",
      label: "Business Launch — 50% Kickoff Advance",
      category: "Project Deposit (50%)",
      description: `Exact 50% kickoff deposit after homepage concept approval (${launchFmt} total).`,
      amountMajor: launchSplit.depositMajor,
      currencyCode: pricing.currencyCode,
      badge: "50% Kickoff",
    },
    {
      id: "business-launch-full",
      label: "Business Launch — Full Package",
      category: "Full Package",
      description: `Complete 5-page custom website with SEO foundations and validated lead capture (${launchFmt}).`,
      amountMajor: pricing.packages.businessLaunch,
      currencyCode: pricing.currencyCode,
    },
    {
      id: "business-accelerator-deposit",
      label: "Business Accelerator — 50% Kickoff Advance",
      category: "Project Deposit (50%)",
      description: `Exact 50% kickoff deposit after concept & written scope approval (${accelFmt} total).`,
      amountMajor: accelSplit.depositMajor,
      currencyCode: pricing.currencyCode,
      badge: "Most Popular",
    },
    {
      id: "business-accelerator-full",
      label: "Business Accelerator — Full Package",
      category: "Full Package",
      description: `Up to 10 custom conversion pages, smooth motion, booking/quoting flow & Core Web Vitals tuning (${accelFmt}).`,
      amountMajor: pricing.packages.businessAccelerator,
      currencyCode: pricing.currencyCode,
    },
    {
      id: "digital-transformation-deposit",
      label: "Digital Transformation — 50% Kickoff Advance",
      category: "Project Deposit (50%)",
      description: `50% starting kickoff deposit for bespoke 3D WebGL, full-stack apps or AI automation (${transformFmt}+ scope).`,
      amountMajor: transformSplit.depositMajor,
      currencyCode: pricing.currencyCode,
      badge: "3D & Full-Stack",
    },
    {
      id: "essential-care",
      label: "Essential Care — Monthly Maintenance",
      category: "Monthly Care Plan",
      description:
        "Monthly framework updates, SSL/uptime monitoring, form delivery checks, and 1 hr content updates.",
      amountMajor: pricing.maintenance.essentialCareMonthly,
      currencyCode: pricing.currencyCode,
    },
    {
      id: "growth-care",
      label: "Growth Care — Monthly SEO & Care Plan",
      category: "Monthly Care Plan",
      description:
        "Quarterly Core Web Vitals & SEO audits, priority updates (4 hrs/mo), and conversion tuning.",
      amountMajor: pricing.maintenance.growthCareMonthly,
      currencyCode: pricing.currencyCode,
    },
    {
      id: "custom-invoice",
      label: "Approved Written Quotation / Milestone Invoice",
      category: "Custom Milestone / Invoice",
      description:
        "Pay any accepted TeraNova written quotation, balance payment, or milestone invoice using your reference ID.",
      amountMajor: null,
      currencyCode: pricing.currencyCode,
      badge: "Written Quote",
    },
  ];
}

export const RAZORPAY_CATALOG: RazorpayCatalogItem[] = buildCountryPaymentCatalog(
  getCountryPricingByIso("US")
);

export function getRazorpayCatalogItem(
  id: string,
  countryCode = "US"
): RazorpayCatalogItem | undefined {
  const pricing = getCountryPricingByIso(countryCode);
  return buildCountryPaymentCatalog(pricing).find((item) => item.id === id);
}
