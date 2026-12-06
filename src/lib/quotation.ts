import {
  AUTHORIZED_DISCOUNT_TIERS,
  type CountryPricingRecord,
  type DiscountTierId,
  type MaintenancePlanId,
  type PackageTierId,
} from "@/config/pricing-engine";

export interface LocalizedPackageOffer {
  id: PackageTierId;
  name: string;
  amount: number;
  isStartingPlus: boolean;
  formattedPrice: string;
  formattedStartingLabel: string;
  exactDeposit50: number;
  formattedDeposit50: string;
  tagline: string;
  highlighted?: boolean;
  badge?: string;
  features: string[];
  ctaLabel: string;
  idealFor: string;
  timeline: string;
}

export interface LocalizedMaintenanceOffer {
  id: MaintenancePlanId | "scale-partner";
  name: string;
  monthlyAmount: number | null;
  formattedMonthlyPrice: string;
  summary: string;
  features: string[];
}

export interface ComparisonRow {
  feature: string;
  launch: string;
  accelerator: string;
  transformation: string;
}

export const PACKAGE_COMPARISON_ROWS: ComparisonRow[] = [
  {
    feature: "Custom Pages / Templates",
    launch: "Up to 5 custom pages",
    accelerator: "Up to 10 custom pages",
    transformation: "Unlimited / Custom architecture",
  },
  {
    feature: "Free Personalised Homepage Concept",
    launch: "Included (design concept)",
    accelerator: "Included (design concept)",
    transformation: "Included (concept & architecture)",
  },
  {
    feature: "Design & Brand Authority",
    launch: "Bespoke responsive UI",
    accelerator: "Full brand design system & motion",
    transformation: "Cinematic 3D / WebGL + design system",
  },
  {
    feature: "Conversion & Enquiry Workflows",
    launch: "Validated enquiry & spam protection",
    accelerator: "Booking, quoting & CRM webhooks",
    transformation: "Custom portals, AI triage & APIs",
  },
  {
    feature: "Technical SEO & Performance",
    launch: "On-page SEO & schema basics",
    accelerator: "Core Web Vitals & event tracking",
    transformation: "Multi-region SEO & security hardening",
  },
  {
    feature: "Revision Rounds & Handover",
    launch: "2 rounds · Full repo ownership",
    accelerator: "3 rounds · Full repo ownership",
    transformation: "Milestone QA · Full IP & docs",
  },
  {
    feature: "Payment Structure (After Approval)",
    launch: "50% kickoff / 50% on approval",
    accelerator: "50% kickoff / 50% on approval",
    transformation: "50% kickoff / milestone / handover",
  },
];

/**
 * Exact 13-step customer journey (zero upfront payment for the personalised homepage concept).
 */
export interface JourneyMilestone {
  step: number;
  phase: "Discovery & Free Concept" | "Quotation & Approval" | "Build & Handover";
  title: string;
  detail: string;
}

export const FREE_DEMO_JOURNEY_STEPS: JourneyMilestone[] = [
  {
    step: 1,
    phase: "Discovery & Free Concept",
    title: "View Country-Specific Pricing",
    detail: "Explore transparent regional pricing calibrated to your local business market.",
  },
  {
    step: 2,
    phase: "Discovery & Free Concept",
    title: "Request Free Homepage Demo",
    detail: "Submit a quick request for your complimentary personalised homepage design concept.",
  },
  {
    step: 3,
    phase: "Discovery & Free Concept",
    title: "Business Qualification",
    detail: "TeraNova reviews commercial fit so senior designers dedicate genuine craft to your concept.",
  },
  {
    step: 4,
    phase: "Discovery & Free Concept",
    title: "Submit Business Requirements",
    detail: "Share your brand positioning, target customers, services, and inspiration references.",
  },
  {
    step: 5,
    phase: "Discovery & Free Concept",
    title: "Personalised Homepage Concept",
    detail: "TeraNova creates a bespoke homepage design concept tailored specifically to your business (design concept, not a complete production site).",
  },
  {
    step: 6,
    phase: "Quotation & Approval",
    title: "Review & Approve Concept",
    detail: "Evaluate the visual direction, messaging hierarchy, and aesthetic quality with zero upfront obligation.",
  },
  {
    step: 7,
    phase: "Quotation & Approval",
    title: "Final Written Quotation",
    detail: "Receive a fixed-scope, itemized written quotation in your approved regional currency.",
  },
  {
    step: 8,
    phase: "Quotation & Approval",
    title: "Accept Scope & Pricing",
    detail: "Approve deliverables, milestones, settlement currency, and timeline in writing.",
  },
  {
    step: 9,
    phase: "Quotation & Approval",
    title: "Pay 50% Kickoff Advance",
    detail: "Settle the exact 50% kickoff advance via verified secure payment link or approved invoice.",
  },
  {
    step: 10,
    phase: "Build & Handover",
    title: "Full Engineering & Development",
    detail: "TeraNova builds your production Next.js website, integrations, SEO architecture, and QA checks.",
  },
  {
    step: 11,
    phase: "Build & Handover",
    title: "Approve Completed Website",
    detail: "Review the live staging build across desktop and mobile and confirm every deliverable.",
  },
  {
    step: 12,
    phase: "Build & Handover",
    title: "Pay Remaining 50% Balance",
    detail: "Settle the remaining balance upon final staging sign-off.",
  },
  {
    step: 13,
    phase: "Build & Handover",
    title: "Deployment & Full Ownership Handover",
    detail: "Production launch, DNS/SSL verification, clean source repository, and 100% IP transfer.",
  },
];

/**
 * Formats an amount using Intl.NumberFormat with appropriate locale and currency code.
 * Avoids floating point artifacts and displays clean currency conventions per country.
 */
export function formatRegionalMoney(
  amount: number,
  pricing: Pick<CountryPricingRecord, "locale" | "currencyCode" | "currencyDecimals">,
  options?: {
    showDecimals?: boolean;
    includeCode?: boolean;
  }
): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const hasFraction = Math.abs(safeAmount - Math.round(safeAmount)) > 0.0001;
  const maxFrac =
    pricing.currencyDecimals === 0
      ? 0
      : options?.showDecimals || hasFraction
        ? pricing.currencyDecimals
        : 0;
  const minFrac =
    pricing.currencyDecimals === 0
      ? 0
      : options?.showDecimals || hasFraction
        ? pricing.currencyDecimals
        : 0;

  let formatted: string;
  try {
    formatted = new Intl.NumberFormat(pricing.locale, {
      style: "currency",
      currency: pricing.currencyCode,
      minimumFractionDigits: minFrac,
      maximumFractionDigits: maxFrac,
    }).format(safeAmount);
  } catch {
    formatted = `${pricing.currencyCode} ${safeAmount.toLocaleString("en-US", {
      minimumFractionDigits: minFrac,
      maximumFractionDigits: maxFrac,
    })}`;
  }

  if (pricing.currencyCode === "USD") {
    formatted = formatted.replace(/US\$\s?/, "$");
  }

  if (options?.includeCode && !formatted.includes(pricing.currencyCode)) {
    return `${formatted} ${pricing.currencyCode}`;
  }
  return formatted;
}

/**
 * Computes exact integer-subunit 50% kickoff advance and remaining balance.
 * Guarantees depositMajor + balanceMajor === totalMajor to the exact subunit.
 */
export function calculateExactSplitDeposit(
  totalMajor: number,
  currencyDecimals: 0 | 2 | 3 = 2
): {
  subunitFactor: number;
  totalSubunits: number;
  depositSubunits: number;
  balanceSubunits: number;
  totalMajor: number;
  depositMajor: number;
  balanceMajor: number;
} {
  const subunitFactor = Math.pow(10, currencyDecimals);
  const totalSubunits = Math.round(totalMajor * subunitFactor);
  const depositSubunits = Math.ceil(totalSubunits / 2);
  const balanceSubunits = totalSubunits - depositSubunits;

  return {
    subunitFactor,
    totalSubunits,
    depositSubunits,
    balanceSubunits,
    totalMajor: totalSubunits / subunitFactor,
    depositMajor: depositSubunits / subunitFactor,
    balanceMajor: balanceSubunits / subunitFactor,
  };
}

export function getPackageListPrice(
  pricing: CountryPricingRecord,
  packageId: PackageTierId
): number {
  switch (packageId) {
    case "business-launch":
      return pricing.packages.businessLaunch;
    case "business-accelerator":
      return pricing.packages.businessAccelerator;
    case "digital-transformation":
      return pricing.packages.digitalTransformation;
  }
}

export function getPackageProfitabilityFloor(
  pricing: CountryPricingRecord,
  packageId: PackageTierId
): number {
  switch (packageId) {
    case "business-launch":
      return pricing.minimumProfitableQuotation.businessLaunch;
    case "business-accelerator":
      return pricing.minimumProfitableQuotation.businessAccelerator;
    case "digital-transformation":
      return pricing.minimumProfitableQuotation.digitalTransformation;
  }
}

export interface DiscountedQuotationCalculation {
  ok: boolean;
  error?: string;
  countryCode: string;
  countryName: string;
  currencyCode: string;
  packageId: PackageTierId;
  listAmount: number;
  discountTier: DiscountTierId;
  requestedDiscountPercent: number;
  appliedDiscountPercent: number;
  discountAmount: number;
  finalAmount: number;
  minimumProfitableFloor: number;
  depositAmount: number;
  balanceAmount: number;
  depositSubunits: number;
  totalSubunits: number;
  breachesProfitabilityFloor: boolean;
}

/**
 * Authoritative selective discount engine:
 * - Standard public pricing: 0%
 * - Introductory offer: up to 5%
 * - Acquisition offer: up to 10%
 * - Founder approval: up to 15%
 * Strictly rejects any discount exceeding tier caps, country max discount,
 * or the approved minimum profitable quotation threshold.
 */
export function calculateDiscountedQuotation(input: {
  pricing: CountryPricingRecord;
  packageId: PackageTierId;
  discountTier?: DiscountTierId;
  requestedDiscountPercent?: number;
  customBaseAmount?: number;
}): DiscountedQuotationCalculation {
  const { pricing, packageId } = input;
  const discountTier: DiscountTierId = input.discountTier ?? "none";
  const tierConfig = AUTHORIZED_DISCOUNT_TIERS[discountTier];
  const requestedPercent = input.requestedDiscountPercent ?? 0;

  const listAmount =
    typeof input.customBaseAmount === "number" && input.customBaseAmount > 0
      ? input.customBaseAmount
      : getPackageListPrice(pricing, packageId);

  const floor = getPackageProfitabilityFloor(pricing, packageId);
  const factor = Math.pow(10, pricing.currencyDecimals);

  const buildError = (error: string, breachesFloor = false): DiscountedQuotationCalculation => {
    const split = calculateExactSplitDeposit(listAmount, pricing.currencyDecimals);
    return {
      ok: false,
      error,
      countryCode: pricing.isoCode,
      countryName: pricing.countryName,
      currencyCode: pricing.currencyCode,
      packageId,
      listAmount,
      discountTier,
      requestedDiscountPercent: requestedPercent,
      appliedDiscountPercent: 0,
      discountAmount: 0,
      finalAmount: listAmount,
      minimumProfitableFloor: floor,
      depositAmount: split.depositMajor,
      balanceAmount: split.balanceMajor,
      depositSubunits: split.depositSubunits,
      totalSubunits: split.totalSubunits,
      breachesProfitabilityFloor: breachesFloor,
    };
  };

  if (!Number.isFinite(requestedPercent) || requestedPercent < 0) {
    return buildError("Discount percentage cannot be negative.");
  }

  if (requestedPercent > tierConfig.maxPercent) {
    return buildError(
      `Requested ${requestedPercent}% discount exceeds the maximum ${tierConfig.maxPercent}% allowed for ${tierConfig.label}.`
    );
  }

  if (requestedPercent > pricing.maxAuthorizedDiscountPercent) {
    return buildError(
      `Requested ${requestedPercent}% discount exceeds the country maximum authorized discount of ${pricing.maxAuthorizedDiscountPercent}%.`
    );
  }

  const rawDiscountSubunits = Math.floor(
    (listAmount * factor * requestedPercent) / 100
  );
  const listSubunits = Math.round(listAmount * factor);
  const finalSubunits = listSubunits - rawDiscountSubunits;
  const finalAmount = finalSubunits / factor;
  const discountAmount = rawDiscountSubunits / factor;

  if (finalAmount < floor) {
    return buildError(
      `Discounted quotation (${formatRegionalMoney(finalAmount, pricing)}) falls below the approved profitability floor (${formatRegionalMoney(floor, pricing)}) for ${pricing.countryName}.`,
      true
    );
  }

  const split = calculateExactSplitDeposit(finalAmount, pricing.currencyDecimals);

  return {
    ok: true,
    countryCode: pricing.isoCode,
    countryName: pricing.countryName,
    currencyCode: pricing.currencyCode,
    packageId,
    listAmount,
    discountTier,
    requestedDiscountPercent: requestedPercent,
    appliedDiscountPercent: requestedPercent,
    discountAmount,
    finalAmount: split.totalMajor,
    minimumProfitableFloor: floor,
    depositAmount: split.depositMajor,
    balanceAmount: split.balanceMajor,
    depositSubunits: split.depositSubunits,
    totalSubunits: split.totalSubunits,
    breachesProfitabilityFloor: false,
  };
}

/**
 * Generates localized package cards directly from the single country pricing record.
 */
export function getLocalizedPackages(
  pricing: CountryPricingRecord
): LocalizedPackageOffer[] {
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

  const launchFormatted = formatRegionalMoney(
    pricing.packages.businessLaunch,
    pricing,
    { includeCode: true }
  );
  const accelFormatted = formatRegionalMoney(
    pricing.packages.businessAccelerator,
    pricing,
    { includeCode: true }
  );
  const transformFormatted = formatRegionalMoney(
    pricing.packages.digitalTransformation,
    pricing,
    { includeCode: true }
  );

  return [
    {
      id: "business-launch",
      name: "Business Launch",
      amount: pricing.packages.businessLaunch,
      isStartingPlus: false,
      formattedPrice: launchFormatted,
      formattedStartingLabel: launchFormatted,
      exactDeposit50: launchSplit.depositMajor,
      formattedDeposit50: formatRegionalMoney(launchSplit.depositMajor, pricing, {
        includeCode: true,
      }),
      tagline:
        "A sharp, credible flagship website for clinics, specialist practices, and ambitious service businesses.",
      features: [
        "Free personalised homepage concept before commitment",
        "Up to five custom-designed responsive pages",
        "Validated enquiry forms with spam protection",
        "On-page technical SEO & structured schema setup",
        "Two structured revision rounds",
        "Clean deployment & 100% ownership handover",
      ],
      ctaLabel: "Get Your Free Personalised Homepage Demo",
      idealFor: "Specialist clinics, consultants & growing practices",
      timeline: "2 – 3 weeks",
    },
    {
      id: "business-accelerator",
      name: "Business Accelerator",
      amount: pricing.packages.businessAccelerator,
      isStartingPlus: false,
      formattedPrice: accelFormatted,
      formattedStartingLabel: accelFormatted,
      exactDeposit50: accelSplit.depositMajor,
      formattedDeposit50: formatRegionalMoney(accelSplit.depositMajor, pricing, {
        includeCode: true,
      }),
      tagline:
        "Elevated custom design, interactive visual polish, and integrated booking or quoting workflows for scaling brands.",
      highlighted: true,
      badge: "Most Popular for High-Value Brands",
      features: [
        "Free personalised homepage concept before commitment",
        "Up to ten custom-designed conversion pages",
        "Bespoke brand design system & smooth motion",
        "Appointment booking or quotation workflow integration",
        "Analytics, Consent Mode v2 & event tracking",
        "Core Web Vitals performance optimization",
        "Three structured revision rounds & full IP handover",
      ],
      ctaLabel: "Get Your Free Personalised Homepage Demo",
      idealFor: "Dental/healthcare groups, luxury real estate, law & architecture",
      timeline: "3 – 5 weeks",
    },
    {
      id: "digital-transformation",
      name: "Digital Transformation",
      amount: pricing.packages.digitalTransformation,
      isStartingPlus: true,
      formattedPrice: `${transformFormatted}+`,
      formattedStartingLabel: `${transformFormatted}+`,
      exactDeposit50: transformSplit.depositMajor,
      formattedDeposit50: formatRegionalMoney(transformSplit.depositMajor, pricing, {
        includeCode: true,
      }),
      tagline:
        "Bespoke 3D interactive WebGL showcases, full-stack web architecture, and scoped AI or CRM automation systems.",
      features: [
        "Free personalised homepage concept & technical blueprint",
        "Custom software & scalable full-stack web architecture",
        "Advanced 3D & interactive WebGL visual experiences",
        "Scoped CRM, booking, ERP or payment integrations",
        "AI-assisted lead triage & business automation workflows",
        "Comprehensive QA, security hardening & full handover",
      ],
      ctaLabel: "Get Your Free Personalised Homepage Demo",
      idealFor: "Enterprise B2B, construction groups, hospitality & multi-site brands",
      timeline: "5 – 8+ weeks",
    },
  ];
}

export function getLocalizedMaintenancePlans(
  pricing: CountryPricingRecord
): LocalizedMaintenanceOffer[] {
  return [
    {
      id: "essential-care",
      name: "Essential Care",
      monthlyAmount: pricing.maintenance.essentialCareMonthly,
      formattedMonthlyPrice: `${formatRegionalMoney(
        pricing.maintenance.essentialCareMonthly,
        pricing,
        { includeCode: true }
      )} / month`,
      summary:
        "Security, dependency hygiene, and uptime peace of mind for Launch & corporate websites.",
      features: [
        "Monthly framework & dependency updates",
        "Form delivery & broken-link health checks",
        "Security header & SSL monitoring",
        "Up to 1 hour of minor content/copy updates",
      ],
    },
    {
      id: "growth-care",
      name: "Growth Care",
      monthlyAmount: pricing.maintenance.growthCareMonthly,
      formattedMonthlyPrice: `${formatRegionalMoney(
        pricing.maintenance.growthCareMonthly,
        pricing,
        { includeCode: true }
      )} / month`,
      summary:
        "Proactive Core Web Vitals tuning and ongoing conversion iterations for active commercial websites.",
      features: [
        "Everything in Essential Care",
        "Quarterly Core Web Vitals & technical SEO audits",
        "Up to 4 hours of layout, section or landing-page updates",
        "Priority written turnaround within 1–2 business days",
      ],
    },
    {
      id: "scale-partner",
      name: "Dedicated Technical Retainer",
      monthlyAmount: null,
      formattedMonthlyPrice: "Custom Monthly Scope",
      summary:
        "Ongoing full-stack feature development, AI workflow extensions, and white-label engineering support.",
      features: [
        "Scoped monthly engineering hours",
        "CRM, AI & automation workflow maintenance",
        "Staging previews & release management",
        "Direct async developer channel",
      ],
    },
  ];
}

/**
 * Generates localized budget dropdown ranges for Contact & Enquiry forms directly from the pricing engine.
 */
export function getLocalizedBudgetRanges(
  pricing: CountryPricingRecord
): string[] {
  const launch = formatRegionalMoney(pricing.packages.businessLaunch, pricing);
  const accel = formatRegionalMoney(pricing.packages.businessAccelerator, pricing);
  const transform = formatRegionalMoney(
    pricing.packages.digitalTransformation,
    pricing
  );
  const enterprise = formatRegionalMoney(
    pricing.packages.digitalTransformation * 2,
    pricing
  );
  const code = pricing.currencyCode;

  return [
    `${launch} – ${accel} ${code} (Business Launch)`,
    `${accel} – ${transform} ${code} (Business Accelerator)`,
    `${transform} – ${enterprise} ${code} (Digital Transformation)`,
    `${enterprise}+ ${code} (Custom Software / Enterprise Scope)`,
    "Not sure yet — please advise after my free homepage concept",
  ];
}
