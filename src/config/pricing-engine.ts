/**
 * TeraNova Infotech — Centralised Country-Specific Pricing Engine
 *
 * Single authoritative source of truth for all regional pricing across:
 * Homepage, /pricing, /markets/[slug], /services, /industries, /portfolio,
 * ROI Calculator, Website Cost Estimator, Contact/Enquiry Forms, Quotations,
 * Payment Portal (/pay), Razorpay APIs, SEO Metadata & Structured Data.
 *
 * IMPORTANT COMMERCIAL PRINCIPLES:
 * - Every country is independently researched and configured — NOT a naive USD FX multiplier.
 * - Shared-currency countries (e.g., DE, FR, IE, NL, IT, ES, AT, BE, PT, FI in EUR) maintain
 *   independent pricing structures reflecting local agency rates, spending power, and demand.
 * - Target positioning: Mid-to-high tier of comparable professional agencies; never low-cost templates.
 * - Countries without verified market research fall back explicitly to the clearly labelled
 *   International Fallback tier ("International Starting Price — Request Localised Quotation").
 */

export type MarketRegion =
  | "North America"
  | "Europe"
  | "Middle East"
  | "Asia-Pacific"
  | "Africa"
  | "Latin America"
  | "International";

export type PricingVerificationStatus =
  | "verified_researched"
  | "provisional_validated"
  | "international_fallback";

export type TaxDisplayMode =
  | "exclusive_export_zero_rated"
  | "plus_local_gst"
  | "exclusive_vat_reverse_charge"
  | "exclusive_sales_tax";

export type PackageTierId =
  | "business-launch"
  | "business-accelerator"
  | "digital-transformation";

export type MaintenancePlanId = "essential-care" | "growth-care";

export interface ResearchReference {
  source: string;
  url: string;
  benchmarkSummary: string;
}

export interface CountryPricingRecord {
  isoCode: string;
  countryName: string;
  shortName: string;
  flag: string;
  region: MarketRegion;
  currencyCode: string;
  currencyDecimals: 0 | 2 | 3;
  locale: string;
  marketSlug?: string;
  packages: {
    businessLaunch: number;
    businessAccelerator: number;
    digitalTransformation: number;
  };
  maintenance: {
    essentialCareMonthly: number;
    growthCareMonthly: number;
  };
  additionalServices: {
    extraPageRate: number;
    redesignBase: number;
    threeDSiteBase: number;
    ecommerceBase: number;
    interactive3dHeroAddon: number;
    full3dWorldAddon: number;
    technicalSeoAddon: number;
    crmAttributionAddon: number;
    bookingFlowAddon: number;
    aiLeadTriageAddon: number;
    headlessCmsAddon: number;
    multilingualHreflangAddon: number;
  };
  roiDefaults: {
    averageCustomerRevenue: number;
    investmentSliderMax: number;
    revenueSliderMax: number;
    maintenanceSliderMax: number;
    stepInvestment: number;
    stepRevenue: number;
    stepMaintenance: number;
  };
  maxAuthorizedDiscountPercent: number;
  minimumProfitableQuotation: {
    businessLaunch: number;
    businessAccelerator: number;
    digitalTransformation: number;
  };
  taxDisplay: {
    mode: TaxDisplayMode;
    shortLabel: string;
    detailNote: string;
  };
  /**
   * Settlement currencies available for this country.
   * Direct Razorpay card/UPI checkout is additionally gated at runtime by
   * `RAZORPAY_ENABLED_CURRENCIES` (defaults to USD,INR until additional
   * currencies are verified on the live Razorpay merchant account).
   */
  supportedSettlementCurrencies: string[];
  preferredWireSettlementCurrencies: string[];
  verificationStatus: PricingVerificationStatus;
  effectiveDate: string;
  marketRationale: string;
  researchReferences: ResearchReference[];
}

export const PRICING_EFFECTIVE_DATE = "2026-12-06";

/**
 * Countries restricted under international trade/payment sanctions or OFAC/FEMA limits.
 * Requests from these territories are surfaced transparently as requiring legal compliance review.
 */
export const RESTRICTED_TERRITORY_ISO_CODES = new Set<string>([
  "KP",
  "IR",
  "SY",
  "CU",
]);

export const AUTHORIZED_DISCOUNT_TIERS = {
  none: {
    id: "none",
    label: "Standard Public Pricing (0%)",
    maxPercent: 0,
    approvalRequired: "Public standard rate",
  },
  introductory: {
    id: "introductory",
    label: "Qualified Introductory Offer (up to 5%)",
    maxPercent: 5,
    approvalRequired: "Qualified discovery fit",
  },
  acquisition: {
    id: "acquisition",
    label: "Approved Customer Acquisition Offer (up to 10%)",
    maxPercent: 10,
    approvalRequired: "Commercial team approval",
  },
  founder_approved: {
    id: "founder_approved",
    label: "Founder-Approved Strategic Offer (up to 15%)",
    maxPercent: 15,
    approvalRequired: "Explicit founder sign-off",
  },
} as const;

export type DiscountTierId = keyof typeof AUTHORIZED_DISCOUNT_TIERS;

/**
 * International fallback for serviceable countries without an independently approved
 * country pricing table yet. Explicitly marked so visitors know it is an international
 * starting benchmark rather than a silently converted local rate.
 */
export const INTERNATIONAL_FALLBACK_PRICING: CountryPricingRecord = {
  isoCode: "INTL",
  countryName: "International (Other Countries)",
  shortName: "International",
  flag: "🌐",
  region: "International",
  currencyCode: "USD",
  currencyDecimals: 2,
  locale: "en-US",
  packages: {
    businessLaunch: 999,
    businessAccelerator: 2499,
    digitalTransformation: 4999,
  },
  maintenance: {
    essentialCareMonthly: 149,
    growthCareMonthly: 349,
  },
  additionalServices: {
    extraPageRate: 160,
    redesignBase: 1499,
    threeDSiteBase: 3499,
    ecommerceBase: 2999,
    interactive3dHeroAddon: 1400,
    full3dWorldAddon: 2800,
    technicalSeoAddon: 350,
    crmAttributionAddon: 450,
    bookingFlowAddon: 600,
    aiLeadTriageAddon: 950,
    headlessCmsAddon: 750,
    multilingualHreflangAddon: 550,
  },
  roiDefaults: {
    averageCustomerRevenue: 1200,
    investmentSliderMax: 15000,
    revenueSliderMax: 10000,
    maintenanceSliderMax: 1000,
    stepInvestment: 250,
    stepRevenue: 100,
    stepMaintenance: 25,
  },
  maxAuthorizedDiscountPercent: 15,
  minimumProfitableQuotation: {
    businessLaunch: 849,
    businessAccelerator: 2125,
    digitalTransformation: 4249,
  },
  taxDisplay: {
    mode: "exclusive_export_zero_rated",
    shortLabel: "International Starting Price (USD · Excl. local taxes)",
    detailNote:
      "Country-specific local pricing is not yet published for this region. Displayed figures are international USD starting benchmarks; request a tailored written quotation for your market.",
  },
  supportedSettlementCurrencies: ["USD"],
  preferredWireSettlementCurrencies: ["USD", "EUR", "GBP"],
  verificationStatus: "international_fallback",
  effectiveDate: PRICING_EFFECTIVE_DATE,
  marketRationale:
    "Clear international USD starting benchmark for serviceable countries pending dedicated local competitor validation.",
  researchReferences: [
    {
      source: "WebCostEstimator Global Agency Benchmark",
      url: "https://webcostestimator.com/",
      benchmarkSummary: "Global custom agency website pricing across North America, Europe, APAC & LatAm.",
    },
  ],
};

/**
 * 36 Independently Researched & Configurable Country Pricing Records.
 * Every price point reflects local agency competition, purchasing power,
 * tax environment, payment processing overhead, and psychological pricing conventions.
 */
export const COUNTRY_PRICING_MATRIX: CountryPricingRecord[] = [
  // ───────────────────────────── NORTH AMERICA ─────────────────────────────
  {
    isoCode: "US",
    countryName: "United States",
    shortName: "USA",
    flag: "🇺🇸",
    region: "North America",
    currencyCode: "USD",
    currencyDecimals: 2,
    locale: "en-US",
    marketSlug: "usa",
    packages: {
      businessLaunch: 999,
      businessAccelerator: 2499,
      digitalTransformation: 4999,
    },
    maintenance: {
      essentialCareMonthly: 149,
      growthCareMonthly: 349,
    },
    additionalServices: {
      extraPageRate: 160,
      redesignBase: 1499,
      threeDSiteBase: 3499,
      ecommerceBase: 2999,
      interactive3dHeroAddon: 1400,
      full3dWorldAddon: 2800,
      technicalSeoAddon: 350,
      crmAttributionAddon: 450,
      bookingFlowAddon: 600,
      aiLeadTriageAddon: 950,
      headlessCmsAddon: 750,
      multilingualHreflangAddon: 550,
    },
    roiDefaults: {
      averageCustomerRevenue: 1500,
      investmentSliderMax: 15000,
      revenueSliderMax: 12000,
      maintenanceSliderMax: 1000,
      stepInvestment: 250,
      stepRevenue: 100,
      stepMaintenance: 25,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 849,
      businessAccelerator: 2125,
      digitalTransformation: 4249,
    },
    taxDisplay: {
      mode: "exclusive_sales_tax",
      shortLabel: "USD · Indicative display (excl. applicable taxes)",
      detailNote:
        "Indicative regional pricing in USD. Final written quotations explicitly specify tax treatment (including any export-of-services LUT eligibility or local tax rules) after verifying your billing jurisdiction and business registration.",
    },
    supportedSettlementCurrencies: ["USD"],
    preferredWireSettlementCurrencies: ["USD"],
    verificationStatus: "verified_researched",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "US boutique agencies charge $4,000–$10,000 for 5–10 page custom sites and $12,000–$30,000+ for custom platforms ($150–$300/hr). $999 / $2,499 / $4,999+ captures high-margin remote demand in dental, healthcare, legal, real estate and B2B while avoiding cheap template positioning.",
    researchReferences: [
      {
        source: "UCDreams — Agency Website Cost Benchmarks",
        url: "https://ucdreams.com/",
        benchmarkSummary: "US small business custom agency sites: $4,000–$10,000; agency rates $150–$300/hr.",
      },
      {
        source: "GrowShadow — Custom Website Pricing Guide",
        url: "https://growshadow.com/",
        benchmarkSummary: "US landing pages $1,000–$3,000; custom business websites $4,000–$10,000+.",
      },
    ],
  },
  {
    isoCode: "CA",
    countryName: "Canada",
    shortName: "Canada",
    flag: "🇨🇦",
    region: "North America",
    currencyCode: "CAD",
    currencyDecimals: 2,
    locale: "en-CA",
    marketSlug: "canada",
    packages: {
      businessLaunch: 1399,
      businessAccelerator: 3299,
      digitalTransformation: 6999,
    },
    maintenance: {
      essentialCareMonthly: 199,
      growthCareMonthly: 449,
    },
    additionalServices: {
      extraPageRate: 220,
      redesignBase: 2099,
      threeDSiteBase: 4799,
      ecommerceBase: 4199,
      interactive3dHeroAddon: 1899,
      full3dWorldAddon: 3899,
      technicalSeoAddon: 490,
      crmAttributionAddon: 620,
      bookingFlowAddon: 820,
      aiLeadTriageAddon: 1299,
      headlessCmsAddon: 1050,
      multilingualHreflangAddon: 790,
    },
    roiDefaults: {
      averageCustomerRevenue: 1800,
      investmentSliderMax: 20000,
      revenueSliderMax: 15000,
      maintenanceSliderMax: 1500,
      stepInvestment: 250,
      stepRevenue: 100,
      stepMaintenance: 25,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 1189,
      businessAccelerator: 2805,
      digitalTransformation: 5949,
    },
    taxDisplay: {
      mode: "exclusive_sales_tax",
      shortLabel: "CAD · Excl. local GST/HST (zero-rated export)",
      detailNote:
        "Quoted in Canadian Dollars (CAD). Exported B2B services are zero-rated for Indian GST; Canadian businesses account for self-assessed GST/HST where applicable.",
    },
    supportedSettlementCurrencies: ["CAD", "USD"],
    preferredWireSettlementCurrencies: ["CAD", "USD"],
    verificationStatus: "verified_researched",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Canadian agencies in Toronto, Vancouver, and Montreal quote CA$5,000–$12,000 for custom SMB sites and CA$15,000–$35,000+ for advanced platforms (CA$130–$250/hr). Psychological -99 CAD tiers align with domestic B2B expectations while preserving strong margins.",
    researchReferences: [
      {
        source: "UCDreams — North American Agency Rates",
        url: "https://ucdreams.com/",
        benchmarkSummary: "Canada small business agency builds CA$5,000–$12,000; hourly CA$130–$250.",
      },
    ],
  },
  {
    isoCode: "MX",
    countryName: "Mexico",
    shortName: "Mexico",
    flag: "🇲🇽",
    region: "North America",
    currencyCode: "MXN",
    currencyDecimals: 2,
    locale: "es-MX",
    packages: {
      businessLaunch: 16999,
      businessAccelerator: 39999,
      digitalTransformation: 84999,
    },
    maintenance: {
      essentialCareMonthly: 2499,
      growthCareMonthly: 5999,
    },
    additionalServices: {
      extraPageRate: 2600,
      redesignBase: 24999,
      threeDSiteBase: 58999,
      ecommerceBase: 49999,
      interactive3dHeroAddon: 23500,
      full3dWorldAddon: 47000,
      technicalSeoAddon: 5900,
      crmAttributionAddon: 7500,
      bookingFlowAddon: 9900,
      aiLeadTriageAddon: 15900,
      headlessCmsAddon: 12500,
      multilingualHreflangAddon: 9500,
    },
    roiDefaults: {
      averageCustomerRevenue: 22000,
      investmentSliderMax: 250000,
      revenueSliderMax: 180000,
      maintenanceSliderMax: 18000,
      stepInvestment: 2500,
      stepRevenue: 1000,
      stepMaintenance: 500,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 14449,
      businessAccelerator: 33999,
      digitalTransformation: 72249,
    },
    taxDisplay: {
      mode: "exclusive_export_zero_rated",
      shortLabel: "MXN · Excl. local IVA (international service export)",
      detailNote:
        "Quoted in Mexican Pesos (MXN). Cross-border engineering services are invoiced net of local IVA.",
    },
    supportedSettlementCurrencies: ["MXN", "USD"],
    preferredWireSettlementCurrencies: ["USD", "MXN"],
    verificationStatus: "provisional_validated",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Mexican digital agencies charge $1,500–$4,000 USD for small business websites and $4,000–$12,000 USD for corporate platforms ($35–$85/hr). Priced cleanly in MXN for luxury hospitality, private clinics, and commercial real estate in CDMX, Monterrey, and Guadalajara.",
    researchReferences: [
      {
        source: "WebCostEstimator — LATAM & Mexico Agency Pricing",
        url: "https://webcostestimator.com/",
        benchmarkSummary: "Mexico agency websites $1,500–$4,000 (brochure) and $4,000–$12,000 (corporate).",
      },
    ],
  },

  // ───────────────────────────── EUROPE (NON-EUR) ─────────────────────────────
  {
    isoCode: "GB",
    countryName: "United Kingdom",
    shortName: "UK",
    flag: "🇬🇧",
    region: "Europe",
    currencyCode: "GBP",
    currencyDecimals: 2,
    locale: "en-GB",
    marketSlug: "uk",
    packages: {
      businessLaunch: 799,
      businessAccelerator: 1799,
      digitalTransformation: 3999,
    },
    maintenance: {
      essentialCareMonthly: 129,
      growthCareMonthly: 289,
    },
    additionalServices: {
      extraPageRate: 130,
      redesignBase: 1199,
      threeDSiteBase: 2799,
      ecommerceBase: 2399,
      interactive3dHeroAddon: 1150,
      full3dWorldAddon: 2299,
      technicalSeoAddon: 290,
      crmAttributionAddon: 375,
      bookingFlowAddon: 495,
      aiLeadTriageAddon: 795,
      headlessCmsAddon: 625,
      multilingualHreflangAddon: 450,
    },
    roiDefaults: {
      averageCustomerRevenue: 1100,
      investmentSliderMax: 12000,
      revenueSliderMax: 10000,
      maintenanceSliderMax: 900,
      stepInvestment: 200,
      stepRevenue: 100,
      stepMaintenance: 20,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 679,
      businessAccelerator: 1529,
      digitalTransformation: 3399,
    },
    taxDisplay: {
      mode: "exclusive_vat_reverse_charge",
      shortLabel: "GBP · Indicative display (excl. applicable VAT/taxes)",
      detailNote:
        "Indicative regional pricing in GBP. Final written quotations confirm exact tax treatment and VAT/business registration details based on verified billing jurisdiction.",
    },
    supportedSettlementCurrencies: ["GBP", "USD"],
    preferredWireSettlementCurrencies: ["GBP", "USD"],
    verificationStatus: "verified_researched",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "UK agencies in London, Manchester, and Birmingham charge £3,000–£8,000 for 5–10 page custom sites and £9,000–£25,000+ for bespoke platforms (£110–£220/hr). £799 / £1,799 / £3,999+ gives high-LTV UK private clinics, solicitors, and property firms compelling value without looking budget.",
    researchReferences: [
      {
        source: "UCDreams — UK Web Agency Cost Breakdown",
        url: "https://ucdreams.com/",
        benchmarkSummary: "UK custom small business builds £3,000–£8,000; hourly rates £110–£220.",
      },
      {
        source: "GrowShadow — UK Website Development Costs",
        url: "https://growshadow.com/",
        benchmarkSummary: "UK landing pages £800–£2,500; bespoke business websites £3,000–£8,000+.",
      },
    ],
  },
  {
    isoCode: "CH",
    countryName: "Switzerland",
    shortName: "Switzerland",
    flag: "🇨🇭",
    region: "Europe",
    currencyCode: "CHF",
    currencyDecimals: 2,
    locale: "de-CH",
    marketSlug: "switzerland",
    packages: {
      businessLaunch: 1299,
      businessAccelerator: 2999,
      digitalTransformation: 6499,
    },
    maintenance: {
      essentialCareMonthly: 179,
      growthCareMonthly: 429,
    },
    additionalServices: {
      extraPageRate: 195,
      redesignBase: 1899,
      threeDSiteBase: 4499,
      ecommerceBase: 3899,
      interactive3dHeroAddon: 1790,
      full3dWorldAddon: 3590,
      technicalSeoAddon: 450,
      crmAttributionAddon: 590,
      bookingFlowAddon: 790,
      aiLeadTriageAddon: 1190,
      headlessCmsAddon: 950,
      multilingualHreflangAddon: 750,
    },
    roiDefaults: {
      averageCustomerRevenue: 2400,
      investmentSliderMax: 20000,
      revenueSliderMax: 16000,
      maintenanceSliderMax: 1400,
      stepInvestment: 250,
      stepRevenue: 100,
      stepMaintenance: 25,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 1104,
      businessAccelerator: 2549,
      digitalTransformation: 5524,
    },
    taxDisplay: {
      mode: "exclusive_vat_reverse_charge",
      shortLabel: "CHF · Excl. 8.1% Swiss MWST (B2B cross-border)",
      detailNote:
        "Quoted in Swiss Francs (CHF). Cross-border engineering services are invoiced net of Swiss MWST/TVA.",
    },
    supportedSettlementCurrencies: ["CHF", "USD", "EUR"],
    preferredWireSettlementCurrencies: ["CHF", "EUR", "USD"],
    verificationStatus: "verified_researched",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Swiss agencies in Zurich, Geneva, and Basel quote CHF 5,000–15,000 for SME sites and CHF 15,000–35,000+ for multilingual corporate platforms. CHF 1,299 / 2,999 / 6,499+ reflects Switzerland's high spending capacity and precision quality expectations.",
    researchReferences: [
      {
        source: "Bare Creative — Swiss Website Cost Guide",
        url: "https://bare-creative.ch/",
        benchmarkSummary: "Switzerland SME websites CHF 5,000–15,000; advanced platforms CHF 15,000–50,000+.",
      },
      {
        source: "Alpine Excellence — Corporate Web Pricing CH",
        url: "https://alpineexcellence.ch/",
        benchmarkSummary: "Swiss mid-to-large bespoke corporate platforms CHF 15,000–35,000+.",
      },
    ],
  },
  {
    isoCode: "SE",
    countryName: "Sweden",
    shortName: "Sweden",
    flag: "🇸🇪",
    region: "Europe",
    currencyCode: "SEK",
    currencyDecimals: 0,
    locale: "sv-SE",
    packages: {
      businessLaunch: 11499,
      businessAccelerator: 27999,
      digitalTransformation: 58999,
    },
    maintenance: {
      essentialCareMonthly: 1699,
      growthCareMonthly: 3999,
    },
    additionalServices: {
      extraPageRate: 1850,
      redesignBase: 16999,
      threeDSiteBase: 39999,
      ecommerceBase: 34999,
      interactive3dHeroAddon: 15900,
      full3dWorldAddon: 31900,
      technicalSeoAddon: 3990,
      crmAttributionAddon: 5190,
      bookingFlowAddon: 6900,
      aiLeadTriageAddon: 10900,
      headlessCmsAddon: 8500,
      multilingualHreflangAddon: 6400,
    },
    roiDefaults: {
      averageCustomerRevenue: 15000,
      investmentSliderMax: 180000,
      revenueSliderMax: 120000,
      maintenanceSliderMax: 12000,
      stepInvestment: 2500,
      stepRevenue: 1000,
      stepMaintenance: 250,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 9774,
      businessAccelerator: 23799,
      digitalTransformation: 50149,
    },
    taxDisplay: {
      mode: "exclusive_vat_reverse_charge",
      shortLabel: "SEK · Excl. 25% Swedish Moms (EU B2B reverse charge)",
      detailNote: "Quoted in Swedish Krona (SEK), exclusive of local Swedish VAT (Moms).",
    },
    supportedSettlementCurrencies: ["SEK", "EUR", "USD"],
    preferredWireSettlementCurrencies: ["EUR", "SEK", "USD"],
    verificationStatus: "provisional_validated",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Nordic agencies charge €120–€190/hr and €12,000–€35,000+ for custom corporate sites. Swedish pricing positions TeraNova cleanly for design-conscious Stockholm and Gothenburg B2B brands.",
    researchReferences: [
      {
        source: "UnfoldMart — Nordic Agency Rate Analysis",
        url: "https://unfoldmart.com/",
        benchmarkSummary: "Nordic mid-size agencies bill €120–€190/hr; corporate builds €12,000–€35,000+.",
      },
    ],
  },
  {
    isoCode: "NO",
    countryName: "Norway",
    shortName: "Norway",
    flag: "🇳🇴",
    region: "Europe",
    currencyCode: "NOK",
    currencyDecimals: 0,
    locale: "nb-NO",
    packages: {
      businessLaunch: 11999,
      businessAccelerator: 28999,
      digitalTransformation: 62999,
    },
    maintenance: {
      essentialCareMonthly: 1799,
      growthCareMonthly: 4199,
    },
    additionalServices: {
      extraPageRate: 1950,
      redesignBase: 17999,
      threeDSiteBase: 41999,
      ecommerceBase: 36999,
      interactive3dHeroAddon: 16900,
      full3dWorldAddon: 33900,
      technicalSeoAddon: 4190,
      crmAttributionAddon: 5390,
      bookingFlowAddon: 7200,
      aiLeadTriageAddon: 11400,
      headlessCmsAddon: 8900,
      multilingualHreflangAddon: 6800,
    },
    roiDefaults: {
      averageCustomerRevenue: 16000,
      investmentSliderMax: 190000,
      revenueSliderMax: 130000,
      maintenanceSliderMax: 13000,
      stepInvestment: 2500,
      stepRevenue: 1000,
      stepMaintenance: 250,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 10199,
      businessAccelerator: 24649,
      digitalTransformation: 53549,
    },
    taxDisplay: {
      mode: "exclusive_vat_reverse_charge",
      shortLabel: "NOK · Excl. 25% Norwegian MVA (export service)",
      detailNote: "Quoted in Norwegian Krone (NOK), exclusive of local Norwegian MVA.",
    },
    supportedSettlementCurrencies: ["NOK", "EUR", "USD"],
    preferredWireSettlementCurrencies: ["NOK", "EUR", "USD"],
    verificationStatus: "provisional_validated",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Norway has among Europe's highest agency labor costs (€130–€200+/hr). NOK pricing reflects Oslo/Bergen B2B spending capacity while remaining highly attractive versus local retainers.",
    researchReferences: [
      {
        source: "UnfoldMart — Scandinavian Digital Agency Pricing",
        url: "https://unfoldmart.com/",
        benchmarkSummary: "Nordic agencies charge $100–$200+/hr; custom builds $11,000–$35,000+.",
      },
    ],
  },
  {
    isoCode: "DK",
    countryName: "Denmark",
    shortName: "Denmark",
    flag: "🇩🇰",
    region: "Europe",
    currencyCode: "DKK",
    currencyDecimals: 0,
    locale: "da-DK",
    packages: {
      businessLaunch: 7499,
      businessAccelerator: 17999,
      digitalTransformation: 38999,
    },
    maintenance: {
      essentialCareMonthly: 1099,
      growthCareMonthly: 2599,
    },
    additionalServices: {
      extraPageRate: 1200,
      redesignBase: 11200,
      threeDSiteBase: 26500,
      ecommerceBase: 22900,
      interactive3dHeroAddon: 10500,
      full3dWorldAddon: 20900,
      technicalSeoAddon: 2600,
      crmAttributionAddon: 3400,
      bookingFlowAddon: 4500,
      aiLeadTriageAddon: 7200,
      headlessCmsAddon: 5600,
      multilingualHreflangAddon: 4200,
    },
    roiDefaults: {
      averageCustomerRevenue: 11000,
      investmentSliderMax: 120000,
      revenueSliderMax: 90000,
      maintenanceSliderMax: 8500,
      stepInvestment: 1500,
      stepRevenue: 500,
      stepMaintenance: 200,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 6374,
      businessAccelerator: 15299,
      digitalTransformation: 33149,
    },
    taxDisplay: {
      mode: "exclusive_vat_reverse_charge",
      shortLabel: "DKK · Excl. 25% Danish Moms (EU B2B reverse charge)",
      detailNote: "Quoted in Danish Krone (DKK), exclusive of local Danish VAT.",
    },
    supportedSettlementCurrencies: ["DKK", "EUR", "USD"],
    preferredWireSettlementCurrencies: ["EUR", "DKK", "USD"],
    verificationStatus: "provisional_validated",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Copenhagen design studios command €120–€190/hr. DKK 7,499 / 17,999 / 38,999+ matches Danish design-first B2B positioning with strong margin headroom.",
    researchReferences: [
      {
        source: "UnfoldMart — Nordic Agency Cost Benchmarks",
        url: "https://unfoldmart.com/",
        benchmarkSummary: "Denmark agency builds €10,000–€30,000+ depending on custom UX.",
      },
    ],
  },
  {
    isoCode: "PL",
    countryName: "Poland",
    shortName: "Poland",
    flag: "🇵🇱",
    region: "Europe",
    currencyCode: "PLN",
    currencyDecimals: 2,
    locale: "pl-PL",
    packages: {
      businessLaunch: 3699,
      businessAccelerator: 8999,
      digitalTransformation: 18999,
    },
    maintenance: {
      essentialCareMonthly: 549,
      growthCareMonthly: 1299,
    },
    additionalServices: {
      extraPageRate: 620,
      redesignBase: 5499,
      threeDSiteBase: 12999,
      ecommerceBase: 11299,
      interactive3dHeroAddon: 5200,
      full3dWorldAddon: 10400,
      technicalSeoAddon: 1350,
      crmAttributionAddon: 1750,
      bookingFlowAddon: 2300,
      aiLeadTriageAddon: 3600,
      headlessCmsAddon: 2800,
      multilingualHreflangAddon: 2100,
    },
    roiDefaults: {
      averageCustomerRevenue: 5000,
      investmentSliderMax: 60000,
      revenueSliderMax: 45000,
      maintenanceSliderMax: 4500,
      stepInvestment: 1000,
      stepRevenue: 500,
      stepMaintenance: 100,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 3144,
      businessAccelerator: 7649,
      digitalTransformation: 16149,
    },
    taxDisplay: {
      mode: "exclusive_vat_reverse_charge",
      shortLabel: "PLN · Excl. 23% Polish VAT (B2B reverse charge)",
      detailNote: "Quoted in Polish Złoty (PLN), exclusive of local VAT.",
    },
    supportedSettlementCurrencies: ["PLN", "EUR", "USD"],
    preferredWireSettlementCurrencies: ["EUR", "PLN", "USD"],
    verificationStatus: "provisional_validated",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Polish agencies in Warsaw and Kraków charge $2,000–$5,000 (brochure) and $5,000–$15,000 (corporate) at $60–$130/hr. PLN pricing stays commercially aligned with Warsaw B2B spending power.",
    researchReferences: [
      {
        source: "WebCostEstimator — Central Europe Agency Pricing",
        url: "https://webcostestimator.com/",
        benchmarkSummary: "Poland small business agency sites $2,000–$5,000; corporate $5,000–$15,000.",
      },
    ],
  },

  // ─────────────────── EUROPE (INDEPENDENT EUROZONE MARKETS) ───────────────────
  {
    isoCode: "DE",
    countryName: "Germany",
    shortName: "Germany",
    flag: "🇩🇪",
    region: "Europe",
    currencyCode: "EUR",
    currencyDecimals: 2,
    locale: "de-DE",
    marketSlug: "germany",
    packages: {
      businessLaunch: 999,
      businessAccelerator: 2499,
      digitalTransformation: 4999,
    },
    maintenance: {
      essentialCareMonthly: 149,
      growthCareMonthly: 349,
    },
    additionalServices: {
      extraPageRate: 165,
      redesignBase: 1499,
      threeDSiteBase: 3499,
      ecommerceBase: 2999,
      interactive3dHeroAddon: 1400,
      full3dWorldAddon: 2800,
      technicalSeoAddon: 380,
      crmAttributionAddon: 460,
      bookingFlowAddon: 620,
      aiLeadTriageAddon: 950,
      headlessCmsAddon: 780,
      multilingualHreflangAddon: 590,
    },
    roiDefaults: {
      averageCustomerRevenue: 1400,
      investmentSliderMax: 15000,
      revenueSliderMax: 12000,
      maintenanceSliderMax: 1000,
      stepInvestment: 250,
      stepRevenue: 100,
      stepMaintenance: 25,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 849,
      businessAccelerator: 2124,
      digitalTransformation: 4249,
    },
    taxDisplay: {
      mode: "exclusive_vat_reverse_charge",
      shortLabel: "EUR · Netto zzgl. MwSt (B2B Reverse Charge)",
      detailNote:
        "Quoted in EUR net of German MwSt (19%). Cross-border B2B services are invoiced under reverse-charge rules.",
    },
    supportedSettlementCurrencies: ["EUR", "USD"],
    preferredWireSettlementCurrencies: ["EUR", "USD"],
    verificationStatus: "verified_researched",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "German agencies in Berlin, Munich, and Frankfurt charge €90–€160/hr and €8,000–€25,000 for custom Mittelstand websites with strict DSGVO/GDPR and EAA accessibility standards. Independent EUR positioning at €999 / €2,499 / €4,999+.",
    researchReferences: [
      {
        source: "Pomelio Labs — German Web Agency Pricing",
        url: "https://pomeliolabs.com/",
        benchmarkSummary: "Germany mid-size agency rates €90–€160/hr; enterprise €150–€250+/hr.",
      },
      {
        source: "ICTLab — Western Europe Custom Web Cost",
        url: "https://ictlab.io/",
        benchmarkSummary: "Germany corporate B2B websites €8,000–€25,000.",
      },
    ],
  },
  {
    isoCode: "FR",
    countryName: "France",
    shortName: "France",
    flag: "🇫🇷",
    region: "Europe",
    currencyCode: "EUR",
    currencyDecimals: 2,
    locale: "fr-FR",
    marketSlug: "france",
    packages: {
      businessLaunch: 999,
      businessAccelerator: 2299,
      digitalTransformation: 4999,
    },
    maintenance: {
      essentialCareMonthly: 139,
      growthCareMonthly: 329,
    },
    additionalServices: {
      extraPageRate: 155,
      redesignBase: 1399,
      threeDSiteBase: 3299,
      ecommerceBase: 2799,
      interactive3dHeroAddon: 1350,
      full3dWorldAddon: 2690,
      technicalSeoAddon: 350,
      crmAttributionAddon: 440,
      bookingFlowAddon: 580,
      aiLeadTriageAddon: 890,
      headlessCmsAddon: 720,
      multilingualHreflangAddon: 550,
    },
    roiDefaults: {
      averageCustomerRevenue: 1300,
      investmentSliderMax: 15000,
      revenueSliderMax: 11000,
      maintenanceSliderMax: 1000,
      stepInvestment: 250,
      stepRevenue: 100,
      stepMaintenance: 25,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 849,
      businessAccelerator: 1954,
      digitalTransformation: 4249,
    },
    taxDisplay: {
      mode: "exclusive_vat_reverse_charge",
      shortLabel: "EUR · HT (Excl. French TVA · B2B reverse charge)",
      detailNote:
        "Quoted in EUR Hors Taxes (HT). Cross-border B2B services are invoiced net of French 20% TVA.",
    },
    supportedSettlementCurrencies: ["EUR", "USD"],
    preferredWireSettlementCurrencies: ["EUR", "USD"],
    verificationStatus: "verified_researched",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "French agencies average €80–€140/hr — modestly lower SME mid-tier pricing than Germany/Netherlands, while luxury hospitality and Paris studios demand strong bespoke art direction. Independently calibrated Accelerator tier at €2,299.",
    researchReferences: [
      {
        source: "Fenxi — French Custom Web Development Rates",
        url: "https://fenxi.fr/",
        benchmarkSummary: "France mid-sized agencies €80–€140/hr; custom corporate websites €8,000–€22,000 HT.",
      },
    ],
  },
  {
    isoCode: "IE",
    countryName: "Ireland",
    shortName: "Ireland",
    flag: "🇮🇪",
    region: "Europe",
    currencyCode: "EUR",
    currencyDecimals: 2,
    locale: "en-IE",
    marketSlug: "ireland",
    packages: {
      businessLaunch: 999,
      businessAccelerator: 2499,
      digitalTransformation: 4999,
    },
    maintenance: {
      essentialCareMonthly: 149,
      growthCareMonthly: 349,
    },
    additionalServices: {
      extraPageRate: 160,
      redesignBase: 1499,
      threeDSiteBase: 3499,
      ecommerceBase: 2999,
      interactive3dHeroAddon: 1400,
      full3dWorldAddon: 2800,
      technicalSeoAddon: 360,
      crmAttributionAddon: 450,
      bookingFlowAddon: 600,
      aiLeadTriageAddon: 950,
      headlessCmsAddon: 750,
      multilingualHreflangAddon: 550,
    },
    roiDefaults: {
      averageCustomerRevenue: 1450,
      investmentSliderMax: 15000,
      revenueSliderMax: 12000,
      maintenanceSliderMax: 1000,
      stepInvestment: 250,
      stepRevenue: 100,
      stepMaintenance: 25,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 849,
      businessAccelerator: 2124,
      digitalTransformation: 4249,
    },
    taxDisplay: {
      mode: "exclusive_vat_reverse_charge",
      shortLabel: "EUR · Excl. 23% Irish VAT (B2B reverse charge)",
      detailNote:
        "Quoted in EUR net of Irish VAT (23%). Irish VAT-registered businesses account via reverse charge.",
    },
    supportedSettlementCurrencies: ["EUR", "USD"],
    preferredWireSettlementCurrencies: ["EUR", "USD"],
    verificationStatus: "verified_researched",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Dublin and Cork agencies quote €90–€150/hr with strong B2B SaaS, legal, and private medical spending power alongside strict EU accessibility compliance.",
    researchReferences: [
      {
        source: "TechStorm Ireland — Irish Agency & EAA Compliance Benchmarks",
        url: "https://techstorm.ie/",
        benchmarkSummary: "Ireland agency rates €90–€150/hr; custom corporate builds €8,000–€25,000.",
      },
    ],
  },
  {
    isoCode: "NL",
    countryName: "Netherlands",
    shortName: "Netherlands",
    flag: "🇳🇱",
    region: "Europe",
    currencyCode: "EUR",
    currencyDecimals: 2,
    locale: "nl-NL",
    marketSlug: "netherlands",
    packages: {
      businessLaunch: 1099,
      businessAccelerator: 2499,
      digitalTransformation: 5499,
    },
    maintenance: {
      essentialCareMonthly: 159,
      growthCareMonthly: 369,
    },
    additionalServices: {
      extraPageRate: 175,
      redesignBase: 1599,
      threeDSiteBase: 3699,
      ecommerceBase: 3199,
      interactive3dHeroAddon: 1490,
      full3dWorldAddon: 2990,
      technicalSeoAddon: 390,
      crmAttributionAddon: 490,
      bookingFlowAddon: 650,
      aiLeadTriageAddon: 990,
      headlessCmsAddon: 790,
      multilingualHreflangAddon: 620,
    },
    roiDefaults: {
      averageCustomerRevenue: 1550,
      investmentSliderMax: 16000,
      revenueSliderMax: 12000,
      maintenanceSliderMax: 1100,
      stepInvestment: 250,
      stepRevenue: 100,
      stepMaintenance: 25,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 934,
      businessAccelerator: 2124,
      digitalTransformation: 4674,
    },
    taxDisplay: {
      mode: "exclusive_vat_reverse_charge",
      shortLabel: "EUR · Excl. 21% Dutch BTW (B2B reverse charge)",
      detailNote:
        "Quoted in EUR exclusive of 21% BTW. Cross-border B2B services fall under Dutch reverse-charge accounting.",
    },
    supportedSettlementCurrencies: ["EUR", "USD"],
    preferredWireSettlementCurrencies: ["EUR", "USD"],
    verificationStatus: "verified_researched",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Amsterdam and Rotterdam agencies bill €90–€150/hr with higher design maturity, English/Dutch bilingual demand, and stronger SME digital budgets than southern Eurozone peers — justifying independent €1,099 / €2,499 / €5,499+ pricing.",
    researchReferences: [
      {
        source: "Studio Brabo — Dutch Web Design Pricing",
        url: "https://studiobrabo.nl/",
        benchmarkSummary: "Netherlands bespoke agency websites €8,000–€25,000+; hourly €90–€150.",
      },
    ],
  },
  {
    isoCode: "IT",
    countryName: "Italy",
    shortName: "Italy",
    flag: "🇮🇹",
    region: "Europe",
    currencyCode: "EUR",
    currencyDecimals: 2,
    locale: "it-IT",
    packages: {
      businessLaunch: 849,
      businessAccelerator: 1999,
      digitalTransformation: 4299,
    },
    maintenance: {
      essentialCareMonthly: 119,
      growthCareMonthly: 279,
    },
    additionalServices: {
      extraPageRate: 135,
      redesignBase: 1249,
      threeDSiteBase: 2899,
      ecommerceBase: 2499,
      interactive3dHeroAddon: 1190,
      full3dWorldAddon: 2390,
      technicalSeoAddon: 310,
      crmAttributionAddon: 390,
      bookingFlowAddon: 520,
      aiLeadTriageAddon: 790,
      headlessCmsAddon: 650,
      multilingualHreflangAddon: 490,
    },
    roiDefaults: {
      averageCustomerRevenue: 1050,
      investmentSliderMax: 12000,
      revenueSliderMax: 9000,
      maintenanceSliderMax: 850,
      stepInvestment: 200,
      stepRevenue: 100,
      stepMaintenance: 20,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 722,
      businessAccelerator: 1699,
      digitalTransformation: 3654,
    },
    taxDisplay: {
      mode: "exclusive_vat_reverse_charge",
      shortLabel: "EUR · Esclusa IVA 22% (B2B reverse charge)",
      detailNote:
        "Quoted in EUR net of Italian 22% IVA for cross-border B2B engineering services.",
    },
    supportedSettlementCurrencies: ["EUR", "USD"],
    preferredWireSettlementCurrencies: ["EUR", "USD"],
    verificationStatus: "verified_researched",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Italian agencies quote €60–€110/hr and €4,000–€12,000 for B2B sites — noticeably lower than Germany/Netherlands. Independent EUR pricing (€849 / €1,999 / €4,299+) maximizes conversion among Milan/Rome architecture, hospitality, and manufacturing firms without undercutting margin.",
    researchReferences: [
      {
        source: "UnfoldMart — Southern Europe Agency Benchmarks",
        url: "https://unfoldmart.com/",
        benchmarkSummary: "Italy mid-size agency rates €60–€110/hr; corporate websites €4,000–€12,000.",
      },
    ],
  },
  {
    isoCode: "ES",
    countryName: "Spain",
    shortName: "Spain",
    flag: "🇪🇸",
    region: "Europe",
    currencyCode: "EUR",
    currencyDecimals: 2,
    locale: "es-ES",
    packages: {
      businessLaunch: 899,
      businessAccelerator: 2099,
      digitalTransformation: 4499,
    },
    maintenance: {
      essentialCareMonthly: 129,
      growthCareMonthly: 289,
    },
    additionalServices: {
      extraPageRate: 140,
      redesignBase: 1299,
      threeDSiteBase: 2999,
      ecommerceBase: 2599,
      interactive3dHeroAddon: 1250,
      full3dWorldAddon: 2490,
      technicalSeoAddon: 320,
      crmAttributionAddon: 410,
      bookingFlowAddon: 540,
      aiLeadTriageAddon: 820,
      headlessCmsAddon: 670,
      multilingualHreflangAddon: 510,
    },
    roiDefaults: {
      averageCustomerRevenue: 1100,
      investmentSliderMax: 13000,
      revenueSliderMax: 9500,
      maintenanceSliderMax: 900,
      stepInvestment: 200,
      stepRevenue: 100,
      stepMaintenance: 20,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 764,
      businessAccelerator: 1784,
      digitalTransformation: 3824,
    },
    taxDisplay: {
      mode: "exclusive_vat_reverse_charge",
      shortLabel: "EUR · Sin IVA 21% (B2B reverse charge)",
      detailNote:
        "Quoted in EUR net of Spanish 21% IVA for cross-border B2B services.",
    },
    supportedSettlementCurrencies: ["EUR", "USD"],
    preferredWireSettlementCurrencies: ["EUR", "USD"],
    verificationStatus: "verified_researched",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Spanish agencies in Madrid, Barcelona, and Marbella bill €60–€110/hr (€4,000–€12,000 corporate). Independently priced in EUR for coastal luxury real estate, clinics, and hospitality operators.",
    researchReferences: [
      {
        source: "UnfoldMart — Spain & Southern Europe Web Rates",
        url: "https://unfoldmart.com/",
        benchmarkSummary: "Spain agencies €60–€110/hr; custom corporate builds €4,000–€12,000.",
      },
    ],
  },
  {
    isoCode: "AT",
    countryName: "Austria",
    shortName: "Austria",
    flag: "🇦🇹",
    region: "Europe",
    currencyCode: "EUR",
    currencyDecimals: 2,
    locale: "de-AT",
    packages: {
      businessLaunch: 1049,
      businessAccelerator: 2499,
      digitalTransformation: 5199,
    },
    maintenance: {
      essentialCareMonthly: 149,
      growthCareMonthly: 349,
    },
    additionalServices: {
      extraPageRate: 165,
      redesignBase: 1499,
      threeDSiteBase: 3599,
      ecommerceBase: 3099,
      interactive3dHeroAddon: 1450,
      full3dWorldAddon: 2890,
      technicalSeoAddon: 375,
      crmAttributionAddon: 465,
      bookingFlowAddon: 620,
      aiLeadTriageAddon: 960,
      headlessCmsAddon: 770,
      multilingualHreflangAddon: 590,
    },
    roiDefaults: {
      averageCustomerRevenue: 1450,
      investmentSliderMax: 15000,
      revenueSliderMax: 12000,
      maintenanceSliderMax: 1000,
      stepInvestment: 250,
      stepRevenue: 100,
      stepMaintenance: 25,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 892,
      businessAccelerator: 2124,
      digitalTransformation: 4419,
    },
    taxDisplay: {
      mode: "exclusive_vat_reverse_charge",
      shortLabel: "EUR · Netto exkl. 20% USt (B2B Reverse Charge)",
      detailNote: "Quoted in EUR net of Austrian 20% USt.",
    },
    supportedSettlementCurrencies: ["EUR", "USD"],
    preferredWireSettlementCurrencies: ["EUR", "USD"],
    verificationStatus: "provisional_validated",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Vienna and Salzburg DACH agencies bill €80–€150/hr (€7,000–€25,000 SME corporate). Independent DACH EUR structure aligned with Austrian quality expectations.",
    researchReferences: [
      {
        source: "UnfoldMart — Austria & DACH Agency Benchmarks",
        url: "https://unfoldmart.com/",
        benchmarkSummary: "Austria & Belgium agencies €80–€150/hr; SME builds €7,000–€25,000.",
      },
    ],
  },
  {
    isoCode: "BE",
    countryName: "Belgium",
    shortName: "Belgium",
    flag: "🇧🇪",
    region: "Europe",
    currencyCode: "EUR",
    currencyDecimals: 2,
    locale: "nl-BE",
    packages: {
      businessLaunch: 1049,
      businessAccelerator: 2399,
      digitalTransformation: 5199,
    },
    maintenance: {
      essentialCareMonthly: 149,
      growthCareMonthly: 349,
    },
    additionalServices: {
      extraPageRate: 165,
      redesignBase: 1499,
      threeDSiteBase: 3499,
      ecommerceBase: 2999,
      interactive3dHeroAddon: 1420,
      full3dWorldAddon: 2850,
      technicalSeoAddon: 370,
      crmAttributionAddon: 460,
      bookingFlowAddon: 610,
      aiLeadTriageAddon: 940,
      headlessCmsAddon: 760,
      multilingualHreflangAddon: 620,
    },
    roiDefaults: {
      averageCustomerRevenue: 1400,
      investmentSliderMax: 15000,
      revenueSliderMax: 12000,
      maintenanceSliderMax: 1000,
      stepInvestment: 250,
      stepRevenue: 100,
      stepMaintenance: 25,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 892,
      businessAccelerator: 2039,
      digitalTransformation: 4419,
    },
    taxDisplay: {
      mode: "exclusive_vat_reverse_charge",
      shortLabel: "EUR · Excl. 21% Belgian BTW/TVA (B2B reverse charge)",
      detailNote: "Quoted in EUR exclusive of Belgian 21% VAT.",
    },
    supportedSettlementCurrencies: ["EUR", "USD"],
    preferredWireSettlementCurrencies: ["EUR", "USD"],
    verificationStatus: "provisional_validated",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Brussels and Antwerp agencies charge €80–€150/hr with frequent bilingual Dutch/French/English requirements. Independent EUR pricing calibrated between France and Netherlands.",
    researchReferences: [
      {
        source: "UnfoldMart — Benelux Web Agency Pricing",
        url: "https://unfoldmart.com/",
        benchmarkSummary: "Belgium agencies €80–€150/hr; custom corporate websites €7,000–€25,000.",
      },
    ],
  },
  {
    isoCode: "PT",
    countryName: "Portugal",
    shortName: "Portugal",
    flag: "🇵🇹",
    region: "Europe",
    currencyCode: "EUR",
    currencyDecimals: 2,
    locale: "pt-PT",
    packages: {
      businessLaunch: 799,
      businessAccelerator: 1899,
      digitalTransformation: 3999,
    },
    maintenance: {
      essentialCareMonthly: 109,
      growthCareMonthly: 259,
    },
    additionalServices: {
      extraPageRate: 125,
      redesignBase: 1149,
      threeDSiteBase: 2699,
      ecommerceBase: 2299,
      interactive3dHeroAddon: 1100,
      full3dWorldAddon: 2190,
      technicalSeoAddon: 290,
      crmAttributionAddon: 360,
      bookingFlowAddon: 490,
      aiLeadTriageAddon: 750,
      headlessCmsAddon: 600,
      multilingualHreflangAddon: 450,
    },
    roiDefaults: {
      averageCustomerRevenue: 950,
      investmentSliderMax: 12000,
      revenueSliderMax: 8500,
      maintenanceSliderMax: 800,
      stepInvestment: 200,
      stepRevenue: 100,
      stepMaintenance: 20,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 679,
      businessAccelerator: 1614,
      digitalTransformation: 3399,
    },
    taxDisplay: {
      mode: "exclusive_vat_reverse_charge",
      shortLabel: "EUR · Sem IVA 23% (B2B reverse charge)",
      detailNote: "Quoted in EUR net of Portuguese 23% IVA.",
    },
    supportedSettlementCurrencies: ["EUR", "USD"],
    preferredWireSettlementCurrencies: ["EUR", "USD"],
    verificationStatus: "provisional_validated",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Lisbon, Porto, and Algarve boutique studios price lower than Northern Europe, yet international real estate and hospitality buyers pay premium for custom Next.js/3D craft.",
    researchReferences: [
      {
        source: "UnfoldMart — Southern Europe Digital Benchmarks",
        url: "https://unfoldmart.com/",
        benchmarkSummary: "Iberian custom agency builds start €3,500–€10,000+.",
      },
    ],
  },
  {
    isoCode: "FI",
    countryName: "Finland",
    shortName: "Finland",
    flag: "🇫🇮",
    region: "Europe",
    currencyCode: "EUR",
    currencyDecimals: 2,
    locale: "fi-FI",
    packages: {
      businessLaunch: 1099,
      businessAccelerator: 2599,
      digitalTransformation: 5499,
    },
    maintenance: {
      essentialCareMonthly: 159,
      growthCareMonthly: 379,
    },
    additionalServices: {
      extraPageRate: 175,
      redesignBase: 1599,
      threeDSiteBase: 3799,
      ecommerceBase: 3299,
      interactive3dHeroAddon: 1490,
      full3dWorldAddon: 2990,
      technicalSeoAddon: 390,
      crmAttributionAddon: 490,
      bookingFlowAddon: 650,
      aiLeadTriageAddon: 990,
      headlessCmsAddon: 790,
      multilingualHreflangAddon: 600,
    },
    roiDefaults: {
      averageCustomerRevenue: 1550,
      investmentSliderMax: 16000,
      revenueSliderMax: 12000,
      maintenanceSliderMax: 1100,
      stepInvestment: 250,
      stepRevenue: 100,
      stepMaintenance: 25,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 934,
      businessAccelerator: 2209,
      digitalTransformation: 4674,
    },
    taxDisplay: {
      mode: "exclusive_vat_reverse_charge",
      shortLabel: "EUR · ALV 0% (EU B2B reverse charge)",
      detailNote: "Quoted in EUR exclusive of Finnish ALV (25.5%).",
    },
    supportedSettlementCurrencies: ["EUR", "USD"],
    preferredWireSettlementCurrencies: ["EUR", "USD"],
    verificationStatus: "provisional_validated",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Helsinki digital studios operate at Nordic agency tiers (€100–€170/hr). Independent EUR structure matches Nordic engineering standards.",
    researchReferences: [
      {
        source: "UnfoldMart — Nordic EUR Market Pricing",
        url: "https://unfoldmart.com/",
        benchmarkSummary: "Nordic corporate web projects €10,000–€35,000+.",
      },
    ],
  },

  // ───────────────────────────── MIDDLE EAST ─────────────────────────────
  {
    isoCode: "AE",
    countryName: "United Arab Emirates",
    shortName: "UAE",
    flag: "🇦🇪",
    region: "Middle East",
    currencyCode: "AED",
    currencyDecimals: 2,
    locale: "en-AE",
    marketSlug: "uae",
    packages: {
      businessLaunch: 3499,
      businessAccelerator: 8999,
      digitalTransformation: 17999,
    },
    maintenance: {
      essentialCareMonthly: 549,
      growthCareMonthly: 1299,
    },
    additionalServices: {
      extraPageRate: 590,
      redesignBase: 5499,
      threeDSiteBase: 12999,
      ecommerceBase: 10999,
      interactive3dHeroAddon: 5150,
      full3dWorldAddon: 10200,
      technicalSeoAddon: 1290,
      crmAttributionAddon: 1650,
      bookingFlowAddon: 2200,
      aiLeadTriageAddon: 3490,
      headlessCmsAddon: 2750,
      multilingualHreflangAddon: 2200,
    },
    roiDefaults: {
      averageCustomerRevenue: 6500,
      investmentSliderMax: 55000,
      revenueSliderMax: 45000,
      maintenanceSliderMax: 4000,
      stepInvestment: 500,
      stepRevenue: 500,
      stepMaintenance: 100,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 2974,
      businessAccelerator: 7649,
      digitalTransformation: 15299,
    },
    taxDisplay: {
      mode: "exclusive_vat_reverse_charge",
      shortLabel: "AED · Excl. 5% UAE VAT (export service)",
      detailNote:
        "Quoted in UAE Dirhams (AED). Cross-border engineering exports are billed net of 5% UAE VAT.",
    },
    supportedSettlementCurrencies: ["AED", "USD"],
    preferredWireSettlementCurrencies: ["AED", "USD"],
    verificationStatus: "verified_researched",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Dubai agencies quote AED 8,000–25,000 for SME sites and AED 25,000–60,000 for luxury corporate builds. AED 3,499 / 8,999 / 17,999+ is ideally placed for Dubai luxury real estate, aesthetics clinics, hospitality, and DIFC advisory firms.",
    researchReferences: [
      {
        source: "Innovatrix Infotech — Dubai Website Development Cost",
        url: "https://innovatrixinfotech.com/",
        benchmarkSummary: "UAE SME websites AED 8,000–25,000; corporate bilingual AED 25,000–60,000.",
      },
      {
        source: "CodingClave — UAE Agency VAT & Pricing",
        url: "https://codingclave.com/",
        benchmarkSummary: "Dubai agency quotes exclude 5% UAE VAT; custom sites AED 15,000+.",
      },
    ],
  },
  {
    isoCode: "SA",
    countryName: "Saudi Arabia",
    shortName: "Saudi Arabia",
    flag: "🇸🇦",
    region: "Middle East",
    currencyCode: "SAR",
    currencyDecimals: 2,
    locale: "en-SA",
    marketSlug: "saudi-arabia",
    packages: {
      businessLaunch: 3999,
      businessAccelerator: 9499,
      digitalTransformation: 19999,
    },
    maintenance: {
      essentialCareMonthly: 599,
      growthCareMonthly: 1399,
    },
    additionalServices: {
      extraPageRate: 620,
      redesignBase: 5999,
      threeDSiteBase: 13999,
      ecommerceBase: 11999,
      interactive3dHeroAddon: 5490,
      full3dWorldAddon: 10990,
      technicalSeoAddon: 1390,
      crmAttributionAddon: 1790,
      bookingFlowAddon: 2390,
      aiLeadTriageAddon: 3690,
      headlessCmsAddon: 2990,
      multilingualHreflangAddon: 2490,
    },
    roiDefaults: {
      averageCustomerRevenue: 7500,
      investmentSliderMax: 60000,
      revenueSliderMax: 50000,
      maintenanceSliderMax: 4500,
      stepInvestment: 500,
      stepRevenue: 500,
      stepMaintenance: 100,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 3399,
      businessAccelerator: 8074,
      digitalTransformation: 16999,
    },
    taxDisplay: {
      mode: "exclusive_vat_reverse_charge",
      shortLabel: "SAR · Excl. 15% KSA VAT (cross-border B2B)",
      detailNote:
        "Quoted in Saudi Riyals (SAR), exclusive of 15% KSA VAT and any local withholding obligations.",
    },
    supportedSettlementCurrencies: ["SAR", "USD"],
    preferredWireSettlementCurrencies: ["SAR", "USD"],
    verificationStatus: "verified_researched",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Vision 2030 digital transformation drives Riyadh/Jeddah studio quotes of SAR 6,000–18,000 (brochure) and SAR 20,000–45,000+ (corporate). SAR 3,999 / 9,499 / 19,999+ positions TeraNova squarely for construction, healthcare, and enterprise B2B.",
    researchReferences: [
      {
        source: "DigitalWasfa — Saudi Arabia Corporate Website Cost",
        url: "https://digitalwasfa.com/",
        benchmarkSummary: "KSA full corporate bilingual sites SAR 20,000–45,000; large studios SAR 45,000–150,000+.",
      },
      {
        source: "Webnaa — KSA Web Pricing & 15% VAT",
        url: "https://webnaa.com/",
        benchmarkSummary: "KSA agency quotes exclude 15% VAT; ongoing care 15–20% annually.",
      },
    ],
  },
  {
    isoCode: "QA",
    countryName: "Qatar",
    shortName: "Qatar",
    flag: "🇶🇦",
    region: "Middle East",
    currencyCode: "QAR",
    currencyDecimals: 2,
    locale: "en-QA",
    packages: {
      businessLaunch: 3799,
      businessAccelerator: 9299,
      digitalTransformation: 18999,
    },
    maintenance: {
      essentialCareMonthly: 579,
      growthCareMonthly: 1349,
    },
    additionalServices: {
      extraPageRate: 600,
      redesignBase: 5699,
      threeDSiteBase: 13499,
      ecommerceBase: 11499,
      interactive3dHeroAddon: 5300,
      full3dWorldAddon: 10500,
      technicalSeoAddon: 1350,
      crmAttributionAddon: 1700,
      bookingFlowAddon: 2300,
      aiLeadTriageAddon: 3590,
      headlessCmsAddon: 2850,
      multilingualHreflangAddon: 2350,
    },
    roiDefaults: {
      averageCustomerRevenue: 7000,
      investmentSliderMax: 60000,
      revenueSliderMax: 48000,
      maintenanceSliderMax: 4200,
      stepInvestment: 500,
      stepRevenue: 500,
      stepMaintenance: 100,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 3229,
      businessAccelerator: 7904,
      digitalTransformation: 16149,
    },
    taxDisplay: {
      mode: "exclusive_export_zero_rated",
      shortLabel: "QAR · Net international export quotation",
      detailNote: "Quoted in Qatari Riyals (QAR) for cross-border digital engineering services.",
    },
    supportedSettlementCurrencies: ["QAR", "USD"],
    preferredWireSettlementCurrencies: ["QAR", "USD"],
    verificationStatus: "verified_researched",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Doha agencies quote QAR 20,000–80,000 for bilingual corporate sites. Independent QAR pricing captures premium Doha construction, medical, and real estate budgets.",
    researchReferences: [
      {
        source: "WebShark Tech — Qatar Website Development Pricing",
        url: "https://webshark.tech/",
        benchmarkSummary: "Qatar corporate websites QAR 20,000–80,000; enterprise Doha agencies QAR 80,000–150,000+.",
      },
    ],
  },
  {
    isoCode: "KW",
    countryName: "Kuwait",
    shortName: "Kuwait",
    flag: "🇰🇼",
    region: "Middle East",
    currencyCode: "KWD",
    currencyDecimals: 3,
    locale: "en-KW",
    packages: {
      businessLaunch: 319,
      businessAccelerator: 779,
      digitalTransformation: 1599,
    },
    maintenance: {
      essentialCareMonthly: 49,
      growthCareMonthly: 109,
    },
    additionalServices: {
      extraPageRate: 50,
      redesignBase: 479,
      threeDSiteBase: 1129,
      ecommerceBase: 949,
      interactive3dHeroAddon: 450,
      full3dWorldAddon: 890,
      technicalSeoAddon: 115,
      crmAttributionAddon: 145,
      bookingFlowAddon: 195,
      aiLeadTriageAddon: 299,
      headlessCmsAddon: 240,
      multilingualHreflangAddon: 195,
    },
    roiDefaults: {
      averageCustomerRevenue: 600,
      investmentSliderMax: 5000,
      revenueSliderMax: 4000,
      maintenanceSliderMax: 350,
      stepInvestment: 50,
      stepRevenue: 25,
      stepMaintenance: 10,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 271,
      businessAccelerator: 662,
      digitalTransformation: 1359,
    },
    taxDisplay: {
      mode: "exclusive_export_zero_rated",
      shortLabel: "KWD · Net international export quotation",
      detailNote: "Quoted in Kuwaiti Dinars (KWD).",
    },
    supportedSettlementCurrencies: ["KWD", "USD"],
    preferredWireSettlementCurrencies: ["KWD", "USD"],
    verificationStatus: "provisional_validated",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Kuwait agencies price starter sites at KWD 1,000–3,500 and corporate builds at KWD 4,000–12,000+. KWD pricing honours local currency conventions and strong private-clinic/real-estate spend.",
    researchReferences: [
      {
        source: "WebShark Tech — GCC Website Pricing Benchmarks",
        url: "https://webshark.tech/",
        benchmarkSummary: "Kuwait starter websites KWD 1,000–3,500; corporate KWD 4,000–12,000+.",
      },
    ],
  },
  {
    isoCode: "BH",
    countryName: "Bahrain",
    shortName: "Bahrain",
    flag: "🇧🇭",
    region: "Middle East",
    currencyCode: "BHD",
    currencyDecimals: 3,
    locale: "en-BH",
    packages: {
      businessLaunch: 379,
      businessAccelerator: 929,
      digitalTransformation: 1899,
    },
    maintenance: {
      essentialCareMonthly: 59,
      growthCareMonthly: 135,
    },
    additionalServices: {
      extraPageRate: 60,
      redesignBase: 569,
      threeDSiteBase: 1349,
      ecommerceBase: 1149,
      interactive3dHeroAddon: 530,
      full3dWorldAddon: 1050,
      technicalSeoAddon: 135,
      crmAttributionAddon: 170,
      bookingFlowAddon: 230,
      aiLeadTriageAddon: 359,
      headlessCmsAddon: 285,
      multilingualHreflangAddon: 225,
    },
    roiDefaults: {
      averageCustomerRevenue: 700,
      investmentSliderMax: 6000,
      revenueSliderMax: 5000,
      maintenanceSliderMax: 450,
      stepInvestment: 50,
      stepRevenue: 50,
      stepMaintenance: 10,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 322,
      businessAccelerator: 790,
      digitalTransformation: 1614,
    },
    taxDisplay: {
      mode: "exclusive_vat_reverse_charge",
      shortLabel: "BHD · Excl. 10% Bahrain VAT (export service)",
      detailNote: "Quoted in Bahraini Dinars (BHD), exclusive of local 10% VAT.",
    },
    supportedSettlementCurrencies: ["BHD", "USD"],
    preferredWireSettlementCurrencies: ["BHD", "USD"],
    verificationStatus: "provisional_validated",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Manama financial, hospitality, and healthcare firms evaluate agencies against GCC standards; BHD pricing offers clear local budgeting without FX guesswork.",
    researchReferences: [
      {
        source: "WebShark Tech — GCC Agency Benchmarks",
        url: "https://webshark.tech/",
        benchmarkSummary: "GCC mid-market corporate web agencies average $5,000–$20,000 equivalent.",
      },
    ],
  },
  {
    isoCode: "OM",
    countryName: "Oman",
    shortName: "Oman",
    flag: "🇴🇲",
    region: "Middle East",
    currencyCode: "OMR",
    currencyDecimals: 3,
    locale: "en-OM",
    packages: {
      businessLaunch: 369,
      businessAccelerator: 899,
      digitalTransformation: 1849,
    },
    maintenance: {
      essentialCareMonthly: 55,
      growthCareMonthly: 129,
    },
    additionalServices: {
      extraPageRate: 58,
      redesignBase: 549,
      threeDSiteBase: 1299,
      ecommerceBase: 1099,
      interactive3dHeroAddon: 510,
      full3dWorldAddon: 1020,
      technicalSeoAddon: 130,
      crmAttributionAddon: 165,
      bookingFlowAddon: 220,
      aiLeadTriageAddon: 349,
      headlessCmsAddon: 275,
      multilingualHreflangAddon: 215,
    },
    roiDefaults: {
      averageCustomerRevenue: 650,
      investmentSliderMax: 5500,
      revenueSliderMax: 4500,
      maintenanceSliderMax: 400,
      stepInvestment: 50,
      stepRevenue: 50,
      stepMaintenance: 10,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 314,
      businessAccelerator: 764,
      digitalTransformation: 1572,
    },
    taxDisplay: {
      mode: "exclusive_vat_reverse_charge",
      shortLabel: "OMR · Excl. 5% Oman VAT (export service)",
      detailNote: "Quoted in Omani Rials (OMR), exclusive of 5% local VAT.",
    },
    supportedSettlementCurrencies: ["OMR", "USD"],
    preferredWireSettlementCurrencies: ["OMR", "USD"],
    verificationStatus: "provisional_validated",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Muscat hospitality, logistics, and private medical providers represent growing GCC demand priced cleanly in OMR.",
    researchReferences: [
      {
        source: "WebShark Tech — GCC Digital Market Analysis",
        url: "https://webshark.tech/",
        benchmarkSummary: "GCC agency websites scale from $3,500–$18,000+ depending on bilingual scope.",
      },
    ],
  },
  {
    isoCode: "IL",
    countryName: "Israel",
    shortName: "Israel",
    flag: "🇮🇱",
    region: "Middle East",
    currencyCode: "ILS",
    currencyDecimals: 2,
    locale: "he-IL",
    packages: {
      businessLaunch: 3899,
      businessAccelerator: 9499,
      digitalTransformation: 19499,
    },
    maintenance: {
      essentialCareMonthly: 579,
      growthCareMonthly: 1349,
    },
    additionalServices: {
      extraPageRate: 620,
      redesignBase: 5799,
      threeDSiteBase: 13699,
      ecommerceBase: 11699,
      interactive3dHeroAddon: 5390,
      full3dWorldAddon: 10700,
      technicalSeoAddon: 1390,
      crmAttributionAddon: 1750,
      bookingFlowAddon: 2350,
      aiLeadTriageAddon: 3690,
      headlessCmsAddon: 2900,
      multilingualHreflangAddon: 2250,
    },
    roiDefaults: {
      averageCustomerRevenue: 6500,
      investmentSliderMax: 60000,
      revenueSliderMax: 45000,
      maintenanceSliderMax: 4200,
      stepInvestment: 500,
      stepRevenue: 500,
      stepMaintenance: 100,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 3314,
      businessAccelerator: 8074,
      digitalTransformation: 16574,
    },
    taxDisplay: {
      mode: "exclusive_vat_reverse_charge",
      shortLabel: "ILS · Excl. Israeli VAT (cross-border B2B)",
      detailNote: "Quoted in Israeli New Shekels (ILS), exclusive of local VAT.",
    },
    supportedSettlementCurrencies: ["ILS", "USD"],
    preferredWireSettlementCurrencies: ["USD", "ILS"],
    verificationStatus: "provisional_validated",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Tel Aviv agencies quote ILS 35,000–90,000 for React/Next.js startup sites ($80–$160/hr). ILS pricing aligns with Israel's strong tech and high-growth B2B market.",
    researchReferences: [
      {
        source: "WebCostEstimator — Israel Tech Agency Pricing",
        url: "https://webcostestimator.com/",
        benchmarkSummary: "Israel tech agencies charge $80–$160/hr; startup corporate sites ILS 35,000–90,000.",
      },
    ],
  },

  // ───────────────────────────── ASIA-PACIFIC ─────────────────────────────
  {
    isoCode: "AU",
    countryName: "Australia",
    shortName: "Australia",
    flag: "🇦🇺",
    region: "Asia-Pacific",
    currencyCode: "AUD",
    currencyDecimals: 2,
    locale: "en-AU",
    marketSlug: "australia",
    packages: {
      businessLaunch: 1499,
      businessAccelerator: 3499,
      digitalTransformation: 7499,
    },
    maintenance: {
      essentialCareMonthly: 219,
      growthCareMonthly: 499,
    },
    additionalServices: {
      extraPageRate: 240,
      redesignBase: 2249,
      threeDSiteBase: 5199,
      ecommerceBase: 4499,
      interactive3dHeroAddon: 2090,
      full3dWorldAddon: 4190,
      technicalSeoAddon: 530,
      crmAttributionAddon: 680,
      bookingFlowAddon: 890,
      aiLeadTriageAddon: 1420,
      headlessCmsAddon: 1120,
      multilingualHreflangAddon: 820,
    },
    roiDefaults: {
      averageCustomerRevenue: 2000,
      investmentSliderMax: 22000,
      revenueSliderMax: 16000,
      maintenanceSliderMax: 1600,
      stepInvestment: 250,
      stepRevenue: 100,
      stepMaintenance: 25,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 1274,
      businessAccelerator: 2974,
      digitalTransformation: 6374,
    },
    taxDisplay: {
      mode: "exclusive_export_zero_rated",
      shortLabel: "AUD · Excl. Australian GST (cross-border B2B)",
      detailNote:
        "Quoted in Australian Dollars (AUD). Cross-border B2B engineering services are billed net of Australian 10% GST.",
    },
    supportedSettlementCurrencies: ["AUD", "USD"],
    preferredWireSettlementCurrencies: ["AUD", "USD"],
    verificationStatus: "verified_researched",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Sydney, Melbourne, and Brisbane agencies bill A$6,000–$14,000 for SMB sites and A$18,000–$40,000+ for custom platforms (A$140–$260/hr). A$1,499 / A$3,499 / A$7,499+ converts dental, physio, builder, and legal practices cleanly.",
    researchReferences: [
      {
        source: "Neweb.ai — Australian Web Agency Cost Guide",
        url: "https://neweb.ai/",
        benchmarkSummary: "Australia custom small business sites A$6,000–$14,000; hourly A$140–$260.",
      },
    ],
  },
  {
    isoCode: "NZ",
    countryName: "New Zealand",
    shortName: "New Zealand",
    flag: "🇳🇿",
    region: "Asia-Pacific",
    currencyCode: "NZD",
    currencyDecimals: 2,
    locale: "en-NZ",
    marketSlug: "new-zealand",
    packages: {
      businessLaunch: 1599,
      businessAccelerator: 3799,
      digitalTransformation: 7999,
    },
    maintenance: {
      essentialCareMonthly: 239,
      growthCareMonthly: 549,
    },
    additionalServices: {
      extraPageRate: 260,
      redesignBase: 2399,
      threeDSiteBase: 5599,
      ecommerceBase: 4799,
      interactive3dHeroAddon: 2250,
      full3dWorldAddon: 4490,
      technicalSeoAddon: 560,
      crmAttributionAddon: 720,
      bookingFlowAddon: 950,
      aiLeadTriageAddon: 1490,
      headlessCmsAddon: 1190,
      multilingualHreflangAddon: 880,
    },
    roiDefaults: {
      averageCustomerRevenue: 2100,
      investmentSliderMax: 24000,
      revenueSliderMax: 16000,
      maintenanceSliderMax: 1800,
      stepInvestment: 250,
      stepRevenue: 100,
      stepMaintenance: 25,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 1359,
      businessAccelerator: 3229,
      digitalTransformation: 6799,
    },
    taxDisplay: {
      mode: "exclusive_export_zero_rated",
      shortLabel: "NZD · Excl. 15% NZ GST (cross-border B2B)",
      detailNote:
        "Quoted in New Zealand Dollars (NZD), net of 15% NZ GST for GST-registered B2B buyers.",
    },
    supportedSettlementCurrencies: ["NZD", "USD"],
    preferredWireSettlementCurrencies: ["NZD", "USD"],
    verificationStatus: "verified_researched",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Auckland and Wellington agencies quote NZ$6,000–$14,000+ for custom SME websites. NZ$1,599 / NZ$3,799 / NZ$7,999+ protects NZD margin while offering clear value over local retainers.",
    researchReferences: [
      {
        source: "Neweb.ai — ANZ Agency Pricing Report",
        url: "https://neweb.ai/",
        benchmarkSummary: "New Zealand custom SMB builds NZ$6,000–$14,000; agency hourly NZ$140–$260.",
      },
    ],
  },
  {
    isoCode: "SG",
    countryName: "Singapore",
    shortName: "Singapore",
    flag: "🇸🇬",
    region: "Asia-Pacific",
    currencyCode: "SGD",
    currencyDecimals: 2,
    locale: "en-SG",
    marketSlug: "singapore",
    packages: {
      businessLaunch: 1499,
      businessAccelerator: 3499,
      digitalTransformation: 6999,
    },
    maintenance: {
      essentialCareMonthly: 199,
      growthCareMonthly: 469,
    },
    additionalServices: {
      extraPageRate: 220,
      redesignBase: 2199,
      threeDSiteBase: 4899,
      ecommerceBase: 4199,
      interactive3dHeroAddon: 1950,
      full3dWorldAddon: 3890,
      technicalSeoAddon: 490,
      crmAttributionAddon: 620,
      bookingFlowAddon: 830,
      aiLeadTriageAddon: 1320,
      headlessCmsAddon: 1050,
      multilingualHreflangAddon: 780,
    },
    roiDefaults: {
      averageCustomerRevenue: 2200,
      investmentSliderMax: 20000,
      revenueSliderMax: 16000,
      maintenanceSliderMax: 1500,
      stepInvestment: 250,
      stepRevenue: 100,
      stepMaintenance: 25,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 1274,
      businessAccelerator: 2974,
      digitalTransformation: 5949,
    },
    taxDisplay: {
      mode: "exclusive_export_zero_rated",
      shortLabel: "SGD · Excl. 9% SG GST (international service export)",
      detailNote:
        "Quoted in Singapore Dollars (SGD), net of local 9% GST for cross-border B2B engineering.",
    },
    supportedSettlementCurrencies: ["SGD", "USD"],
    preferredWireSettlementCurrencies: ["SGD", "USD"],
    verificationStatus: "verified_researched",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Singapore agencies quote S$3,000–S$8,000 for SME sites and S$8,000–S$25,000 for custom corporate builds. S$1,499 / S$3,499 / S$6,999+ hits the sweet spot for APAC SaaS, private clinics, and wealth/legal advisory.",
    researchReferences: [
      {
        source: "ChillyBin — Singapore Website Design Pricing",
        url: "https://chillybin.co/",
        benchmarkSummary: "Singapore SME sites S$3,000–S$8,000; corporate custom S$8,000–S$25,000.",
      },
      {
        source: "Lemonade IT — Singapore Web Agency Costs",
        url: "https://lemonade-it.com/",
        benchmarkSummary: "Singapore landing pages S$1,500–S$2,000; full corporate S$8,000–S$25,000.",
      },
    ],
  },
  {
    isoCode: "IN",
    countryName: "India",
    shortName: "India",
    flag: "🇮🇳",
    region: "Asia-Pacific",
    currencyCode: "INR",
    currencyDecimals: 0,
    locale: "en-IN",
    marketSlug: "india",
    packages: {
      businessLaunch: 49999,
      businessAccelerator: 119999,
      digitalTransformation: 249999,
    },
    maintenance: {
      essentialCareMonthly: 7999,
      growthCareMonthly: 18999,
    },
    additionalServices: {
      extraPageRate: 7500,
      redesignBase: 74999,
      threeDSiteBase: 179999,
      ecommerceBase: 149999,
      interactive3dHeroAddon: 69000,
      full3dWorldAddon: 139000,
      technicalSeoAddon: 18000,
      crmAttributionAddon: 24000,
      bookingFlowAddon: 32000,
      aiLeadTriageAddon: 49000,
      headlessCmsAddon: 39000,
      multilingualHreflangAddon: 28000,
    },
    roiDefaults: {
      averageCustomerRevenue: 45000,
      investmentSliderMax: 750000,
      revenueSliderMax: 500000,
      maintenanceSliderMax: 60000,
      stepInvestment: 10000,
      stepRevenue: 5000,
      stepMaintenance: 1000,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 42499,
      businessAccelerator: 101999,
      digitalTransformation: 212499,
    },
    taxDisplay: {
      mode: "plus_local_gst",
      shortLabel: "INR · Excl. applicable Indian GST (18% on domestic invoices)",
      detailNote:
        "Indicative regional pricing in INR. Applicable Indian GST (18%) and GSTIN billing details are explicitly itemized on formal written quotations and tax invoices.",
    },
    supportedSettlementCurrencies: ["INR"],
    preferredWireSettlementCurrencies: ["INR"],
    verificationStatus: "verified_researched",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Established Indian custom agencies charge ₹25,000–₹80,000 (brochure), ₹80,000–₹3,00,000 (corporate), and ₹1,20,000–₹7,00,000+ (custom platforms). ₹49,999 / ₹1,19,999 / ₹2,49,999+ positions TeraNova firmly in India's premium mid-to-high tier (luxury clinics, developers, D2C & B2B exporters), avoiding ₹10k template mills.",
    researchReferences: [
      {
        source: "DigiStreet Media — Indian Corporate Web Pricing",
        url: "https://digistreetmedia.com/",
        benchmarkSummary: "India corporate/B2B websites ₹80,000–₹3,00,000.",
      },
      {
        source: "OughtSolution — India Custom Website Development Cost",
        url: "https://oughtsolution.com/",
        benchmarkSummary: "India SMB custom sites ₹25,000–₹80,000; custom portals ₹1,20,000–₹7,00,000+.",
      },
    ],
  },
  {
    isoCode: "JP",
    countryName: "Japan",
    shortName: "Japan",
    flag: "🇯🇵",
    region: "Asia-Pacific",
    currencyCode: "JPY",
    currencyDecimals: 0,
    locale: "ja-JP",
    packages: {
      businessLaunch: 159000,
      businessAccelerator: 389000,
      digitalTransformation: 799000,
    },
    maintenance: {
      essentialCareMonthly: 22900,
      growthCareMonthly: 54900,
    },
    additionalServices: {
      extraPageRate: 25000,
      redesignBase: 239000,
      threeDSiteBase: 559000,
      ecommerceBase: 479000,
      interactive3dHeroAddon: 220000,
      full3dWorldAddon: 440000,
      technicalSeoAddon: 55000,
      crmAttributionAddon: 72000,
      bookingFlowAddon: 95000,
      aiLeadTriageAddon: 149000,
      headlessCmsAddon: 119000,
      multilingualHreflangAddon: 89000,
    },
    roiDefaults: {
      averageCustomerRevenue: 220000,
      investmentSliderMax: 2400000,
      revenueSliderMax: 1800000,
      maintenanceSliderMax: 160000,
      stepInvestment: 25000,
      stepRevenue: 10000,
      stepMaintenance: 5000,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 135150,
      businessAccelerator: 330650,
      digitalTransformation: 679150,
    },
    taxDisplay: {
      mode: "exclusive_export_zero_rated",
      shortLabel: "JPY · Excl. 10% Japanese Consumption Tax (export)",
      detailNote: "Quoted in Japanese Yen (JPY), exclusive of local consumption tax.",
    },
    supportedSettlementCurrencies: ["JPY", "USD"],
    preferredWireSettlementCurrencies: ["JPY", "USD"],
    verificationStatus: "verified_researched",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Japanese agencies charge ¥600,000–¥1,500,000+ for corporate sites ($70–$160/hr) with meticulous QA expectations. Clean rounded ¥159,000 / ¥389,000 / ¥799,000+ honors Japanese pricing conventions.",
    researchReferences: [
      {
        source: "WebCostEstimator — Japan Web Agency Pricing",
        url: "https://webcostestimator.com/",
        benchmarkSummary: "Japan small business agency builds ¥600,000–¥1,500,000+; corporate ¥1.5M–¥4.5M+.",
      },
    ],
  },
  {
    isoCode: "KR",
    countryName: "South Korea",
    shortName: "South Korea",
    flag: "🇰🇷",
    region: "Asia-Pacific",
    currencyCode: "KRW",
    currencyDecimals: 0,
    locale: "ko-KR",
    packages: {
      businessLaunch: 1390000,
      businessAccelerator: 3390000,
      digitalTransformation: 6990000,
    },
    maintenance: {
      essentialCareMonthly: 199000,
      growthCareMonthly: 479000,
    },
    additionalServices: {
      extraPageRate: 220000,
      redesignBase: 2090000,
      threeDSiteBase: 4890000,
      ecommerceBase: 4190000,
      interactive3dHeroAddon: 1950000,
      full3dWorldAddon: 3890000,
      technicalSeoAddon: 490000,
      crmAttributionAddon: 620000,
      bookingFlowAddon: 830000,
      aiLeadTriageAddon: 1320000,
      headlessCmsAddon: 1050000,
      multilingualHreflangAddon: 780000,
    },
    roiDefaults: {
      averageCustomerRevenue: 1900000,
      investmentSliderMax: 20000000,
      revenueSliderMax: 15000000,
      maintenanceSliderMax: 1400000,
      stepInvestment: 250000,
      stepRevenue: 100000,
      stepMaintenance: 50000,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 1181500,
      businessAccelerator: 2881500,
      digitalTransformation: 5941500,
    },
    taxDisplay: {
      mode: "exclusive_export_zero_rated",
      shortLabel: "KRW · Excl. 10% Korean VAT (export service)",
      detailNote: "Quoted in South Korean Won (KRW), exclusive of local 10% VAT.",
    },
    supportedSettlementCurrencies: ["KRW", "USD"],
    preferredWireSettlementCurrencies: ["USD", "KRW"],
    verificationStatus: "provisional_validated",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Seoul agencies charge $3,500–$8,000 for SMB sites and $8,000–$25,000 for corporate platforms. KRW pricing matches local psychological rounding (10,000-won increments).",
    researchReferences: [
      {
        source: "WebCostEstimator — South Korea Digital Agency Costs",
        url: "https://webcostestimator.com/",
        benchmarkSummary: "South Korea agencies $50–$120/hr; corporate websites $8,000–$25,000.",
      },
    ],
  },
  {
    isoCode: "HK",
    countryName: "Hong Kong",
    shortName: "Hong Kong",
    flag: "🇭🇰",
    region: "Asia-Pacific",
    currencyCode: "HKD",
    currencyDecimals: 2,
    locale: "en-HK",
    packages: {
      businessLaunch: 8499,
      businessAccelerator: 19999,
      digitalTransformation: 39999,
    },
    maintenance: {
      essentialCareMonthly: 1199,
      growthCareMonthly: 2799,
    },
    additionalServices: {
      extraPageRate: 1290,
      redesignBase: 12499,
      threeDSiteBase: 27999,
      ecommerceBase: 23999,
      interactive3dHeroAddon: 11200,
      full3dWorldAddon: 22400,
      technicalSeoAddon: 2800,
      crmAttributionAddon: 3600,
      bookingFlowAddon: 4800,
      aiLeadTriageAddon: 7500,
      headlessCmsAddon: 5900,
      multilingualHreflangAddon: 4500,
    },
    roiDefaults: {
      averageCustomerRevenue: 12000,
      investmentSliderMax: 120000,
      revenueSliderMax: 90000,
      maintenanceSliderMax: 8500,
      stepInvestment: 2000,
      stepRevenue: 1000,
      stepMaintenance: 200,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 7224,
      businessAccelerator: 16999,
      digitalTransformation: 33999,
    },
    taxDisplay: {
      mode: "exclusive_export_zero_rated",
      shortLabel: "HKD · No local VAT/GST",
      detailNote: "Quoted in Hong Kong Dollars (HKD). Hong Kong levies no GST/VAT.",
    },
    supportedSettlementCurrencies: ["HKD", "USD"],
    preferredWireSettlementCurrencies: ["HKD", "USD"],
    verificationStatus: "provisional_validated",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Hong Kong agencies bill HK$40,000–120,000 for SME sites ($70–$150/hr). HK$8,499 / 19,999 / 39,999+ targets financial advisory, clinics, and commercial real estate.",
    researchReferences: [
      {
        source: "WebCostEstimator — Hong Kong Agency Pricing",
        url: "https://webcostestimator.com/",
        benchmarkSummary: "Hong Kong SMB agency websites HK$40,000–120,000; corporate portals HK$150,000+.",
      },
    ],
  },
  {
    isoCode: "MY",
    countryName: "Malaysia",
    shortName: "Malaysia",
    flag: "🇲🇾",
    region: "Asia-Pacific",
    currencyCode: "MYR",
    currencyDecimals: 2,
    locale: "en-MY",
    packages: {
      businessLaunch: 3499,
      businessAccelerator: 8499,
      digitalTransformation: 17999,
    },
    maintenance: {
      essentialCareMonthly: 529,
      growthCareMonthly: 1199,
    },
    additionalServices: {
      extraPageRate: 560,
      redesignBase: 5199,
      threeDSiteBase: 12499,
      ecommerceBase: 10499,
      interactive3dHeroAddon: 4900,
      full3dWorldAddon: 9800,
      technicalSeoAddon: 1250,
      crmAttributionAddon: 1600,
      bookingFlowAddon: 2150,
      aiLeadTriageAddon: 3390,
      headlessCmsAddon: 2650,
      multilingualHreflangAddon: 1990,
    },
    roiDefaults: {
      averageCustomerRevenue: 4500,
      investmentSliderMax: 50000,
      revenueSliderMax: 35000,
      maintenanceSliderMax: 3500,
      stepInvestment: 500,
      stepRevenue: 250,
      stepMaintenance: 100,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 2974,
      businessAccelerator: 7224,
      digitalTransformation: 15299,
    },
    taxDisplay: {
      mode: "exclusive_export_zero_rated",
      shortLabel: "MYR · Excl. Malaysian SST (cross-border B2B)",
      detailNote: "Quoted in Malaysian Ringgit (MYR), exclusive of local SST.",
    },
    supportedSettlementCurrencies: ["MYR", "USD"],
    preferredWireSettlementCurrencies: ["MYR", "USD"],
    verificationStatus: "provisional_validated",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Kuala Lumpur agencies price SME corporate sites at MYR 8,000–25,000 ($30–$70/hr). MYR 3,499 / 8,499 / 17,999+ captures mid-to-high Malaysian specialist clinics, property developers, and exporters.",
    researchReferences: [
      {
        source: "WebCostEstimator — Malaysia Agency Cost",
        url: "https://webcostestimator.com/",
        benchmarkSummary: "Malaysia corporate agency sites MYR 8,000–25,000; web apps MYR 30,000–90,000+.",
      },
    ],
  },

  // ───────────────────────────── AFRICA ─────────────────────────────
  {
    isoCode: "ZA",
    countryName: "South Africa",
    shortName: "South Africa",
    flag: "🇿🇦",
    region: "Africa",
    currencyCode: "ZAR",
    currencyDecimals: 2,
    locale: "en-ZA",
    packages: {
      businessLaunch: 14999,
      businessAccelerator: 36999,
      digitalTransformation: 74999,
    },
    maintenance: {
      essentialCareMonthly: 2299,
      growthCareMonthly: 5499,
    },
    additionalServices: {
      extraPageRate: 2400,
      redesignBase: 22499,
      threeDSiteBase: 51999,
      ecommerceBase: 44999,
      interactive3dHeroAddon: 20900,
      full3dWorldAddon: 41900,
      technicalSeoAddon: 5300,
      crmAttributionAddon: 6800,
      bookingFlowAddon: 8900,
      aiLeadTriageAddon: 14200,
      headlessCmsAddon: 11200,
      multilingualHreflangAddon: 8200,
    },
    roiDefaults: {
      averageCustomerRevenue: 20000,
      investmentSliderMax: 220000,
      revenueSliderMax: 160000,
      maintenanceSliderMax: 16000,
      stepInvestment: 2500,
      stepRevenue: 1000,
      stepMaintenance: 500,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 12749,
      businessAccelerator: 31449,
      digitalTransformation: 63749,
    },
    taxDisplay: {
      mode: "exclusive_export_zero_rated",
      shortLabel: "ZAR · Excl. 15% SA VAT (international export)",
      detailNote: "Quoted in South African Rand (ZAR), net of 15% South African VAT.",
    },
    supportedSettlementCurrencies: ["ZAR", "USD"],
    preferredWireSettlementCurrencies: ["USD", "ZAR"],
    verificationStatus: "verified_researched",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Johannesburg and Cape Town agencies charge R18,000–R55,000 (brochure) and R55,000–R150,000 (corporate). R14,999 / R36,999 / R74,999+ delivers strong positioning for private medical groups, law firms, and luxury estates.",
    researchReferences: [
      {
        source: "WebCostEstimator — South Africa Web Agency Benchmarks",
        url: "https://webcostestimator.com/",
        benchmarkSummary: "South Africa agency builds R18,000–R55,000 (brochure) and R55,000–R150,000 (corporate).",
      },
    ],
  },
  {
    isoCode: "KE",
    countryName: "Kenya",
    shortName: "Kenya",
    flag: "🇰🇪",
    region: "Africa",
    currencyCode: "KES",
    currencyDecimals: 0,
    locale: "en-KE",
    packages: {
      businessLaunch: 99999,
      businessAccelerator: 249999,
      digitalTransformation: 529999,
    },
    maintenance: {
      essentialCareMonthly: 14999,
      growthCareMonthly: 34999,
    },
    additionalServices: {
      extraPageRate: 16000,
      redesignBase: 149999,
      threeDSiteBase: 369999,
      ecommerceBase: 319999,
      interactive3dHeroAddon: 145000,
      full3dWorldAddon: 290000,
      technicalSeoAddon: 37000,
      crmAttributionAddon: 48000,
      bookingFlowAddon: 64000,
      aiLeadTriageAddon: 99000,
      headlessCmsAddon: 78000,
      multilingualHreflangAddon: 58000,
    },
    roiDefaults: {
      averageCustomerRevenue: 140000,
      investmentSliderMax: 1500000,
      revenueSliderMax: 1000000,
      maintenanceSliderMax: 120000,
      stepInvestment: 25000,
      stepRevenue: 10000,
      stepMaintenance: 2500,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 84999,
      businessAccelerator: 212499,
      digitalTransformation: 450499,
    },
    taxDisplay: {
      mode: "exclusive_export_zero_rated",
      shortLabel: "KES · Excl. 16% Kenya VAT (export service)",
      detailNote: "Quoted in Kenyan Shillings (KES), net of local VAT.",
    },
    supportedSettlementCurrencies: ["KES", "USD"],
    preferredWireSettlementCurrencies: ["USD", "KES"],
    verificationStatus: "provisional_validated",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Nairobi's growing fintech, luxury safari hospitality, and private healthcare sectors spend strongly on modern React/Next.js builds while requiring locally calibrated KES pricing.",
    researchReferences: [
      {
        source: "WebCostEstimator — Emerging Africa Digital Benchmarks",
        url: "https://webcostestimator.com/",
        benchmarkSummary: "East Africa established agency websites range $800–$4,500+ USD equivalent.",
      },
    ],
  },
  {
    isoCode: "NG",
    countryName: "Nigeria",
    shortName: "Nigeria",
    flag: "🇳🇬",
    region: "Africa",
    currencyCode: "USD",
    currencyDecimals: 2,
    locale: "en-NG",
    packages: {
      businessLaunch: 799,
      businessAccelerator: 1999,
      digitalTransformation: 4199,
    },
    maintenance: {
      essentialCareMonthly: 119,
      growthCareMonthly: 279,
    },
    additionalServices: {
      extraPageRate: 130,
      redesignBase: 1199,
      threeDSiteBase: 2899,
      ecommerceBase: 2499,
      interactive3dHeroAddon: 1150,
      full3dWorldAddon: 2300,
      technicalSeoAddon: 290,
      crmAttributionAddon: 375,
      bookingFlowAddon: 500,
      aiLeadTriageAddon: 790,
      headlessCmsAddon: 620,
      multilingualHreflangAddon: 460,
    },
    roiDefaults: {
      averageCustomerRevenue: 1000,
      investmentSliderMax: 12000,
      revenueSliderMax: 8000,
      maintenanceSliderMax: 800,
      stepInvestment: 200,
      stepRevenue: 100,
      stepMaintenance: 20,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 679,
      businessAccelerator: 1699,
      digitalTransformation: 3569,
    },
    taxDisplay: {
      mode: "exclusive_export_zero_rated",
      shortLabel: "USD · International B2B billing (FX-stable)",
      detailNote:
        "Quoted in USD to protect Lagos/Abuja B2B engagements from Naira FX volatility.",
    },
    supportedSettlementCurrencies: ["USD"],
    preferredWireSettlementCurrencies: ["USD"],
    verificationStatus: "provisional_validated",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Premium Lagos real estate, fintech, and energy firms standardise cross-border agency contracts in USD to avoid NGN FX volatility; calibrated independently below US domestic rates.",
    researchReferences: [
      {
        source: "WebCostEstimator — International Agency Benchmarks",
        url: "https://webcostestimator.com/",
        benchmarkSummary: "West Africa premium corporate builds typically contract in USD ($800–$5,000+).",
      },
    ],
  },

  // ───────────────────────────── LATIN AMERICA ─────────────────────────────
  {
    isoCode: "BR",
    countryName: "Brazil",
    shortName: "Brazil",
    flag: "🇧🇷",
    region: "Latin America",
    currencyCode: "BRL",
    currencyDecimals: 2,
    locale: "pt-BR",
    packages: {
      businessLaunch: 4499,
      businessAccelerator: 10999,
      digitalTransformation: 22999,
    },
    maintenance: {
      essentialCareMonthly: 699,
      growthCareMonthly: 1649,
    },
    additionalServices: {
      extraPageRate: 720,
      redesignBase: 6799,
      threeDSiteBase: 15999,
      ecommerceBase: 13499,
      interactive3dHeroAddon: 6400,
      full3dWorldAddon: 12800,
      technicalSeoAddon: 1650,
      crmAttributionAddon: 2100,
      bookingFlowAddon: 2800,
      aiLeadTriageAddon: 4400,
      headlessCmsAddon: 3500,
      multilingualHreflangAddon: 2600,
    },
    roiDefaults: {
      averageCustomerRevenue: 6500,
      investmentSliderMax: 70000,
      revenueSliderMax: 50000,
      maintenanceSliderMax: 5000,
      stepInvestment: 1000,
      stepRevenue: 500,
      stepMaintenance: 100,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 3824,
      businessAccelerator: 9349,
      digitalTransformation: 19549,
    },
    taxDisplay: {
      mode: "exclusive_export_zero_rated",
      shortLabel: "BRL · Net international service quotation",
      detailNote:
        "Quoted in Brazilian Reais (BRL), net of local Brazilian cross-border remittance taxes (IOF/IRRF).",
    },
    supportedSettlementCurrencies: ["BRL", "USD"],
    preferredWireSettlementCurrencies: ["USD", "BRL"],
    verificationStatus: "verified_researched",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "São Paulo and Rio agencies quote $1,200–$3,500 (SMB) and $3,500–$10,000 (corporate) at $30–$75/hr. BRL 4,499 / 10,999 / 22,999+ matches Brazil's premium private clinic, architecture, and SaaS buyers.",
    researchReferences: [
      {
        source: "WebCostEstimator — Brazil Digital Agency Pricing",
        url: "https://webcostestimator.com/",
        benchmarkSummary: "Brazil agencies charge $30–$75/hr; corporate websites $3,500–$10,000 USD equivalent.",
      },
    ],
  },
  {
    isoCode: "CL",
    countryName: "Chile",
    shortName: "Chile",
    flag: "🇨🇱",
    region: "Latin America",
    currencyCode: "USD",
    currencyDecimals: 2,
    locale: "es-CL",
    packages: {
      businessLaunch: 849,
      businessAccelerator: 2099,
      digitalTransformation: 4399,
    },
    maintenance: {
      essentialCareMonthly: 125,
      growthCareMonthly: 295,
    },
    additionalServices: {
      extraPageRate: 135,
      redesignBase: 1249,
      threeDSiteBase: 2999,
      ecommerceBase: 2599,
      interactive3dHeroAddon: 1190,
      full3dWorldAddon: 2390,
      technicalSeoAddon: 310,
      crmAttributionAddon: 390,
      bookingFlowAddon: 520,
      aiLeadTriageAddon: 810,
      headlessCmsAddon: 650,
      multilingualHreflangAddon: 490,
    },
    roiDefaults: {
      averageCustomerRevenue: 1100,
      investmentSliderMax: 13000,
      revenueSliderMax: 9000,
      maintenanceSliderMax: 900,
      stepInvestment: 200,
      stepRevenue: 100,
      stepMaintenance: 20,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 722,
      businessAccelerator: 1784,
      digitalTransformation: 3739,
    },
    taxDisplay: {
      mode: "exclusive_export_zero_rated",
      shortLabel: "USD · Excl. 19% Chile IVA (export service)",
      detailNote:
        "Quoted in USD (standard for Santiago cross-border B2B software contracts), net of local IVA.",
    },
    supportedSettlementCurrencies: ["USD"],
    preferredWireSettlementCurrencies: ["USD"],
    verificationStatus: "provisional_validated",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Chile has Latin America's highest GDP per capita and widespread B2B USD contracting for cross-border engineering; priced independently from USA.",
    researchReferences: [
      {
        source: "WebCostEstimator — LATAM Agency Market",
        url: "https://webcostestimator.com/",
        benchmarkSummary: "LATAM custom agency builds range $1,200–$12,000 USD depending on scope.",
      },
    ],
  },
  {
    isoCode: "CO",
    countryName: "Colombia",
    shortName: "Colombia",
    flag: "🇨🇴",
    region: "Latin America",
    currencyCode: "USD",
    currencyDecimals: 2,
    locale: "es-CO",
    packages: {
      businessLaunch: 799,
      businessAccelerator: 1899,
      digitalTransformation: 3999,
    },
    maintenance: {
      essentialCareMonthly: 119,
      growthCareMonthly: 279,
    },
    additionalServices: {
      extraPageRate: 125,
      redesignBase: 1199,
      threeDSiteBase: 2799,
      ecommerceBase: 2399,
      interactive3dHeroAddon: 1120,
      full3dWorldAddon: 2240,
      technicalSeoAddon: 290,
      crmAttributionAddon: 370,
      bookingFlowAddon: 490,
      aiLeadTriageAddon: 770,
      headlessCmsAddon: 610,
      multilingualHreflangAddon: 460,
    },
    roiDefaults: {
      averageCustomerRevenue: 1000,
      investmentSliderMax: 12000,
      revenueSliderMax: 8500,
      maintenanceSliderMax: 800,
      stepInvestment: 200,
      stepRevenue: 100,
      stepMaintenance: 20,
    },
    maxAuthorizedDiscountPercent: 15,
    minimumProfitableQuotation: {
      businessLaunch: 679,
      businessAccelerator: 1614,
      digitalTransformation: 3399,
    },
    taxDisplay: {
      mode: "exclusive_export_zero_rated",
      shortLabel: "USD · Excl. 19% Colombia IVA (export service)",
      detailNote:
        "Quoted in USD for Bogotá/Medellín international B2B clarity, net of local IVA.",
    },
    supportedSettlementCurrencies: ["USD"],
    preferredWireSettlementCurrencies: ["USD"],
    verificationStatus: "provisional_validated",
    effectiveDate: PRICING_EFFECTIVE_DATE,
    marketRationale:
      "Bogotá and Medellín tech, dental tourism, and luxury hospitality firms routinely budget cross-border digital work in USD at LatAm-calibrated tiers.",
    researchReferences: [
      {
        source: "WebCostEstimator — LATAM Custom Web Pricing",
        url: "https://webcostestimator.com/",
        benchmarkSummary: "LATAM professional agency sites typically $1,200–$10,000 USD.",
      },
    ],
  },
];

const PRICING_BY_ISO = new Map<string, CountryPricingRecord>(
  COUNTRY_PRICING_MATRIX.map((record) => [record.isoCode.toUpperCase(), record])
);

const PRICING_BY_MARKET_SLUG = new Map<string, CountryPricingRecord>(
  COUNTRY_PRICING_MATRIX.filter((r) => Boolean(r.marketSlug)).map((record) => [
    record.marketSlug!,
    record,
  ])
);

const PRICING_BY_NAME = new Map<string, CountryPricingRecord>(
  COUNTRY_PRICING_MATRIX.flatMap((record) => [
    [record.countryName.toLowerCase(), record],
    [record.shortName.toLowerCase(), record],
  ])
);

/**
 * Resolves a country pricing record strictly by ISO-2 code.
 * Never silently converts USD — returns INTERNATIONAL_FALLBACK_PRICING with
 * `verificationStatus: "international_fallback"` if unresearched.
 */
export function getCountryPricingByIso(
  isoCode?: string | null
): CountryPricingRecord {
  if (!isoCode) return INTERNATIONAL_FALLBACK_PRICING;
  const normalized = isoCode.trim().toUpperCase();
  if (normalized === "INTL") return INTERNATIONAL_FALLBACK_PRICING;
  // Common alias normalization (UK -> GB)
  const lookup = normalized === "UK" ? "GB" : normalized;
  return PRICING_BY_ISO.get(lookup) ?? INTERNATIONAL_FALLBACK_PRICING;
}

export function isSupportedCountryIso(isoCode?: string | null): boolean {
  if (!isoCode) return false;
  const normalized = isoCode.trim().toUpperCase();
  if (normalized === "INTL") return true;
  const lookup = normalized === "UK" ? "GB" : normalized;
  return PRICING_BY_ISO.has(lookup);
}

export function isRestrictedTerritory(isoCode?: string | null): boolean {
  if (!isoCode) return false;
  return RESTRICTED_TERRITORY_ISO_CODES.has(isoCode.trim().toUpperCase());
}

export function getCountryPricingByMarketSlug(
  slug?: string | null
): CountryPricingRecord {
  if (!slug) return INTERNATIONAL_FALLBACK_PRICING;
  return (
    PRICING_BY_MARKET_SLUG.get(slug.trim().toLowerCase()) ??
    INTERNATIONAL_FALLBACK_PRICING
  );
}

export function getCountryPricingByName(
  countryName?: string | null
): CountryPricingRecord {
  if (!countryName) return INTERNATIONAL_FALLBACK_PRICING;
  const key = countryName.trim().toLowerCase();
  return PRICING_BY_NAME.get(key) ?? INTERNATIONAL_FALLBACK_PRICING;
}

export function getAllSelectableCountries(): CountryPricingRecord[] {
  return [...COUNTRY_PRICING_MATRIX, INTERNATIONAL_FALLBACK_PRICING];
}

export const COUNTRY_PRICING_COOKIE_NAME = "tn_pricing_country";
export const COUNTRY_PRICING_STORAGE_KEY = "teranova_pricing_country_v1";
