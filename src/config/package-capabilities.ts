/**
 * TeraNova Infotech — Single Authoritative Package Capability Architecture
 *
 * Centralises every package rule, page limit, included functionality, design style,
 * animation level, add-on reference, and upgrade path across:
 *  - Pricing page & package comparison table (`src/lib/quotation.ts`, `PricingSection.tsx`)
 *  - Dynamic 3-step `/free-demo` form (`src/components/free-demo/*`)
 *  - Server-side demo validation (`src/lib/demo-validation.ts`, `demo-requests.server.ts`)
 *  - Antigravity brief generator (`src/lib/demo-brief-generator.ts`)
 *  - Admin command center (`AdminDemoDashboardClient.tsx`)
 *  - Authorised regional quotations (`src/lib/quotation.server.ts`)
 *
 * Commercial rules here mirror TeraNova's published pricing architecture strictly —
 * zero duplicated hardcoded rules and zero invented inclusions.
 */

import type { CountryPricingRecord, PackageTierId } from "@/config/pricing-engine";

export type DemoSelectablePackageId = PackageTierId | "not-sure";

export type WebsitePageTypeId =
  | "home"
  | "about-us"
  | "services"
  | "products"
  | "portfolio"
  | "gallery"
  | "testimonials"
  | "our-team"
  | "pricing"
  | "blog"
  | "faq"
  | "contact-us"
  | "custom";

export interface WebsitePageCatalogItem {
  id: WebsitePageTypeId;
  label: string;
  description: string;
  /** Home page is mandatory and always occupies 1 slot in the page count */
  requiredHome?: boolean;
  minimumTier: PackageTierId;
}

export const WEBSITE_PAGE_CATALOG: WebsitePageCatalogItem[] = [
  {
    id: "home",
    label: "Home",
    description: "Main brand conversion landing page (always included & counted)",
    requiredHome: true,
    minimumTier: "business-launch",
  },
  {
    id: "about-us",
    label: "About Us",
    description: "Company story, credibility, leadership & mission",
    minimumTier: "business-launch",
  },
  {
    id: "services",
    label: "Services",
    description: "Core service offerings, process & enquiry CTA",
    minimumTier: "business-launch",
  },
  {
    id: "our-team",
    label: "Our Team",
    description: "Founder & key practitioner / specialist profiles",
    minimumTier: "business-launch",
  },
  {
    id: "testimonials",
    label: "Testimonials",
    description: "Verified client reviews & social proof",
    minimumTier: "business-launch",
  },
  {
    id: "gallery",
    label: "Gallery",
    description: "Curated visual showcase of work, clinic, or premises",
    minimumTier: "business-launch",
  },
  {
    id: "faq",
    label: "FAQ",
    description: "Structured answers removing pre-enquiry friction",
    minimumTier: "business-launch",
  },
  {
    id: "contact-us",
    label: "Contact Us",
    description: "Enquiry form, phone/WhatsApp links & location map",
    minimumTier: "business-launch",
  },
  {
    id: "products",
    label: "Products",
    description: "Structured product showcase or filterable catalog",
    minimumTier: "business-accelerator",
  },
  {
    id: "portfolio",
    label: "Portfolio",
    description: "Detailed case studies & project outcomes",
    minimumTier: "business-accelerator",
  },
  {
    id: "pricing",
    label: "Pricing",
    description: "Interactive packages, tiers & regional pricing clarity",
    minimumTier: "business-accelerator",
  },
  {
    id: "blog",
    label: "Blog",
    description: "SEO articles & editorial publishing layout",
    minimumTier: "business-accelerator",
  },
  {
    id: "custom",
    label: "Custom Page",
    description: "Named specialty page (e.g., Careers, Locations, Booking)",
    minimumTier: "business-launch",
  },
];

export type PackageCapabilityFeatureId =
  | "free-homepage-concept"
  | "responsive-design"
  | "validated-enquiry-forms"
  | "click-to-call-whatsapp"
  | "onpage-seo-schema"
  | "clean-deployment-ip"
  | "location-map-embed"
  | "brand-design-system-motion"
  | "booking-or-quote-workflow"
  | "analytics-consent-tracking"
  | "cwv-performance"
  | "crm-webhook-routing"
  | "blog-portfolio-cms"
  | "custom-software-architecture"
  | "interactive-3d-webgl"
  | "scoped-ecommerce-payments"
  | "customer-admin-portals"
  | "ai-lead-triage-automation"
  | "erp-api-integrations";

export interface PackageFeatureDefinition {
  id: PackageCapabilityFeatureId;
  label: string;
  description: string;
  inclusionType: "included" | "scoped_in_starting_plus";
}

export const PACKAGE_FEATURE_CATALOG: Record<
  PackageCapabilityFeatureId,
  PackageFeatureDefinition
> = {
  "free-homepage-concept": {
    id: "free-homepage-concept",
    label: "Free personalised homepage concept",
    description: "Bespoke visual homepage design evaluation prior to payment commitment",
    inclusionType: "included",
  },
  "responsive-design": {
    id: "responsive-design",
    label: "Mobile-first bespoke responsive UI",
    description: "Tailored desktop, tablet, and smartphone layout architecture",
    inclusionType: "included",
  },
  "validated-enquiry-forms": {
    id: "validated-enquiry-forms",
    label: "Validated enquiry forms with spam protection",
    description: "Conversion-focused lead form with server validation & email routing",
    inclusionType: "included",
  },
  "click-to-call-whatsapp": {
    id: "click-to-call-whatsapp",
    label: "Click-to-call & WhatsApp contact links",
    description: "Direct one-tap phone and WhatsApp enquiry buttons",
    inclusionType: "included",
  },
  "onpage-seo-schema": {
    id: "onpage-seo-schema",
    label: "On-page technical SEO & structured schema",
    description: "Clean metadata hierarchy, sitemap, and Organization/Service schema",
    inclusionType: "included",
  },
  "clean-deployment-ip": {
    id: "clean-deployment-ip",
    label: "Clean deployment & 100% ownership handover",
    description: "Production launch with full source code and repository ownership",
    inclusionType: "included",
  },
  "location-map-embed": {
    id: "location-map-embed",
    label: "Location map & business contact display",
    description: "Embedded map directions and structured business hours",
    inclusionType: "included",
  },
  "brand-design-system-motion": {
    id: "brand-design-system-motion",
    label: "Bespoke brand design system & smooth scroll motion",
    description: "Custom typography/colour tokens with refined GSAP transitions",
    inclusionType: "included",
  },
  "booking-or-quote-workflow": {
    id: "booking-or-quote-workflow",
    label: "Appointment booking or quotation workflow",
    description: "Interactive scheduling embed or multi-field project estimator",
    inclusionType: "included",
  },
  "analytics-consent-tracking": {
    id: "analytics-consent-tracking",
    label: "GA4 analytics, Consent Mode v2 & event tracking",
    description: "Privacy-respecting conversion attribution across lead CTAs",
    inclusionType: "included",
  },
  "cwv-performance": {
    id: "cwv-performance",
    label: "Core Web Vitals performance optimisation",
    description: "Fast LCP, optimised assets, and zero layout-shift tuning",
    inclusionType: "included",
  },
  "crm-webhook-routing": {
    id: "crm-webhook-routing",
    label: "CRM webhook & structured lead routing",
    description: "Automated enquiry dispatch into approved CRM webhooks",
    inclusionType: "included",
  },
  "blog-portfolio-cms": {
    id: "blog-portfolio-cms",
    label: "Editorial blog / portfolio showcase structure",
    description: "Structured case-study or article templates ready for publishing",
    inclusionType: "included",
  },
  "custom-software-architecture": {
    id: "custom-software-architecture",
    label: "Custom software & scalable full-stack architecture",
    description: "Tailored Next.js application modules scoped to your operational workflows",
    inclusionType: "scoped_in_starting_plus",
  },
  "interactive-3d-webgl": {
    id: "interactive-3d-webgl",
    label: "Advanced 3D & interactive WebGL experiences",
    description: "Bespoke 3D hero scenes, lighting, and interactive product/brand stages",
    inclusionType: "scoped_in_starting_plus",
  },
  "scoped-ecommerce-payments": {
    id: "scoped-ecommerce-payments",
    label: "E-commerce storefront & online payment workflows",
    description: "Product catalogue, cart/checkout, and server-verified payment gateway",
    inclusionType: "scoped_in_starting_plus",
  },
  "customer-admin-portals": {
    id: "customer-admin-portals",
    label: "Customer / admin portals & role-based dashboards",
    description: "Authenticated user accounts, client dashboards, and internal ops tools",
    inclusionType: "scoped_in_starting_plus",
  },
  "ai-lead-triage-automation": {
    id: "ai-lead-triage-automation",
    label: "AI-assisted lead triage & workflow automation",
    description: "Intelligent qualification assistants and automated operational pipelines",
    inclusionType: "scoped_in_starting_plus",
  },
  "erp-api-integrations": {
    id: "erp-api-integrations",
    label: "Third-party ERP, booking engine & custom API integrations",
    description: "Secure bi-directional connectors with existing enterprise software",
    inclusionType: "scoped_in_starting_plus",
  },
};

export interface DesignStyleOption {
  id: string;
  label: string;
  tagline: string;
  palette: [string, string, string];
  minimumTier: PackageTierId | "all";
  isRecommendation?: boolean;
}

export const AUTHORITATIVE_DESIGN_STYLES: DesignStyleOption[] = [
  {
    id: "recommend",
    label: "Let TeraNova Recommend",
    tagline: "Our studio selects the highest-converting aesthetic for your brand & tier",
    palette: ["#05070D", "#D4AF37", "#F5F7FF"],
    minimumTier: "all",
    isRecommendation: true,
  },
  {
    id: "minimalist-clean",
    label: "Minimalist & Clean",
    tagline: "Crisp whitespace, clear typography, distraction-free conversion",
    palette: ["#FFFFFF", "#111827", "#E5E7EB"],
    minimumTier: "business-launch",
  },
  {
    id: "modern-corporate",
    label: "Modern Corporate",
    tagline: "Executive precision, trust-first authority & clarity",
    palette: ["#0F172A", "#2563EB", "#F8FAFC"],
    minimumTier: "business-launch",
  },
  {
    id: "light-professional",
    label: "Light & Professional",
    tagline: "Bright clarity tuned for clinics, legal & advisory practices",
    palette: ["#F8FAFC", "#0F766E", "#0F172A"],
    minimumTier: "business-launch",
  },
  {
    id: "friendly-approachable",
    label: "Friendly & Approachable",
    tagline: "Warm hospitality, welcoming tone & human-centred clarity",
    palette: ["#FFFBEB", "#0D9488", "#1E293B"],
    minimumTier: "business-launch",
  },
  {
    id: "elegant-sophisticated",
    label: "Elegant & Sophisticated",
    tagline: "Refined editorial balance and timeless visual poise",
    palette: ["#1C1917", "#C29B61", "#FAF7F2"],
    minimumTier: "business-launch",
  },
  {
    id: "premium-luxurious",
    label: "Premium & Luxurious",
    tagline: "Obsidian surfaces, gilded accents & custom design tokens",
    palette: ["#05070D", "#D4AF37", "#F5F7FF"],
    minimumTier: "business-accelerator",
  },
  {
    id: "dark-luxury",
    label: "Dark Luxury",
    tagline: "Deep architectural slate with subtle metallic highlights",
    palette: ["#030407", "#FFD36A", "#94A3B8"],
    minimumTier: "business-accelerator",
  },
  {
    id: "bold-creative",
    label: "Bold & Creative",
    tagline: "High-contrast typography & expressive conversion sections",
    palette: ["#18181B", "#F97316", "#FDE047"],
    minimumTier: "business-accelerator",
  },
  {
    id: "editorial-artistic",
    label: "Editorial & Storytelling",
    tagline: "Magazine pacing with bespoke scroll choreography",
    palette: ["#FAF8F5", "#7C2D12", "#292524"],
    minimumTier: "business-accelerator",
  },
  {
    id: "cinematic-storytelling",
    label: "Cinematic Storytelling",
    tagline: "Full-bleed visual chapters, atmospheric depth & luxury pacing",
    palette: ["#09090B", "#EAB308", "#D4D4D8"],
    minimumTier: "digital-transformation",
  },
  {
    id: "interactive-3d",
    label: "Interactive 3D / WebGL",
    tagline: "Spatial depth, 3D scenes & real-time interactive focal points",
    palette: ["#070B19", "#F59E0B", "#22D3EE"],
    minimumTier: "digital-transformation",
  },
  {
    id: "futuristic-tech",
    label: "Futuristic Technology",
    tagline: "High-tech depth, glowing telemetry & interactive architecture",
    palette: ["#040816", "#38BDF8", "#A855F7"],
    minimumTier: "digital-transformation",
  },
];

export type AnimationLevelOption =
  | "Minimal animations"
  | "Smooth professional animations"
  | "Advanced scroll animations"
  | "Cinematic transitions"
  | "Interactive 3D elements"
  | "Recommend the best option";

export type AddOnPricingKey = keyof CountryPricingRecord["additionalServices"];

export interface PackageAddOnOption {
  id: string;
  label: string;
  pricingKey: AddOnPricingKey;
  type: "optional_paid_addon" | "requires_upgrade" | "custom_quote";
  recommendedUpgradePackage?: PackageTierId;
}

export interface PackageCapabilitySpec {
  id: DemoSelectablePackageId;
  name: string;
  isStartingPlus: boolean;
  /** null means unlimited / scoped flexibly per approved quotation */
  maxIncludedPages: number | null;
  maxPagesLabel: string;
  tagline: string;
  idealFor: string;
  timeline: string;
  highlighted?: boolean;
  badge?: string;
  revisionRoundsLabel: string;
  supportedPageTypes: WebsitePageTypeId[];
  includedFeatureIds: PackageCapabilityFeatureId[];
  /** Marketing bullet lines consumed verbatim by Pricing cards & SSR offer schema */
  cardFeatureBullets: string[];
  supportedDesignStyleIds: string[];
  supportedAnimationLevels: AnimationLevelOption[];
  limitations: string[];
  scopeClarification: string;
  availableAddOns: PackageAddOnOption[];
  upgradeRecommendation: {
    targetPackageId: PackageTierId;
    targetPackageName: string;
    reason: string;
  } | null;
  requiresCustomQuotationDisclosure: boolean;
}

const TIER_RANK: Record<PackageTierId, number> = {
  "business-launch": 1,
  "business-accelerator": 2,
  "digital-transformation": 3,
};

function pagesForMinimumTier(tier: PackageTierId): WebsitePageTypeId[] {
  const rank = TIER_RANK[tier];
  return WEBSITE_PAGE_CATALOG.filter(
    (p) => TIER_RANK[p.minimumTier] <= rank
  ).map((p) => p.id);
}

function stylesForMinimumTier(tier: PackageTierId): string[] {
  const rank = TIER_RANK[tier];
  return AUTHORITATIVE_DESIGN_STYLES.filter(
    (s) => s.minimumTier === "all" || TIER_RANK[s.minimumTier] <= rank
  ).map((s) => s.id);
}

export const PACKAGE_CAPABILITIES: Record<
  DemoSelectablePackageId,
  PackageCapabilitySpec
> = {
  "business-launch": {
    id: "business-launch",
    name: "Business Launch",
    isStartingPlus: false,
    maxIncludedPages: 5,
    maxPagesLabel: "Up to 5 custom pages",
    tagline:
      "A sharp, credible flagship website for clinics, specialist practices, and ambitious service businesses.",
    idealFor: "Specialist clinics, consultants & growing practices",
    timeline: "2 – 3 weeks",
    revisionRoundsLabel: "2 rounds · Full repo ownership",
    supportedPageTypes: pagesForMinimumTier("business-launch"),
    includedFeatureIds: [
      "free-homepage-concept",
      "responsive-design",
      "validated-enquiry-forms",
      "click-to-call-whatsapp",
      "onpage-seo-schema",
      "location-map-embed",
      "clean-deployment-ip",
    ],
    cardFeatureBullets: [
      "Free personalised homepage concept before commitment",
      "Up to five custom-designed responsive pages",
      "Validated enquiry forms with spam protection",
      "On-page technical SEO & structured schema setup",
      "Two structured revision rounds",
      "Clean deployment & 100% ownership handover",
    ],
    supportedDesignStyleIds: stylesForMinimumTier("business-launch"),
    supportedAnimationLevels: [
      "Minimal animations",
      "Smooth professional animations",
      "Recommend the best option",
    ],
    limitations: [
      "Maximum of 5 custom website pages included (Home page counts toward the 5-page allowance).",
      "Does NOT include e-commerce stores, customer/admin dashboards, custom booking engines, AI chatbots, CRM integrations, or bespoke 3D WebGL worlds.",
    ],
    scopeClarification:
      "Included at the fixed regional Business Launch price. Additional pages or advanced functionality require an optional paid add-on, package upgrade, or custom quotation.",
    availableAddOns: [
      {
        id: "extra-page",
        label: "Additional custom page (beyond 5 pages)",
        pricingKey: "extraPageRate",
        type: "optional_paid_addon",
        recommendedUpgradePackage: "business-accelerator",
      },
      {
        id: "booking-flow",
        label: "Appointment booking integration",
        pricingKey: "bookingFlowAddon",
        type: "requires_upgrade",
        recommendedUpgradePackage: "business-accelerator",
      },
      {
        id: "ecommerce-upgrade",
        label: "E-commerce storefront / payments",
        pricingKey: "ecommerceBase",
        type: "requires_upgrade",
        recommendedUpgradePackage: "digital-transformation",
      },
    ],
    upgradeRecommendation: {
      targetPackageId: "business-accelerator",
      targetPackageName: "Business Accelerator",
      reason:
        "Includes up to 10 pages, bespoke brand design system with motion, appointment/quoting workflows, analytics tracking & CRM routing.",
    },
    requiresCustomQuotationDisclosure: false,
  },

  "business-accelerator": {
    id: "business-accelerator",
    name: "Business Accelerator",
    isStartingPlus: false,
    maxIncludedPages: 10,
    maxPagesLabel: "Up to 10 custom pages",
    tagline:
      "Elevated custom design, interactive visual polish, and integrated booking or quoting workflows for scaling brands.",
    idealFor:
      "Dental/healthcare groups, luxury real estate, law & architecture",
    timeline: "3 – 5 weeks",
    highlighted: true,
    badge: "Most Popular for High-Value Brands",
    revisionRoundsLabel: "3 rounds · Full repo ownership",
    supportedPageTypes: pagesForMinimumTier("business-accelerator"),
    includedFeatureIds: [
      "free-homepage-concept",
      "responsive-design",
      "brand-design-system-motion",
      "validated-enquiry-forms",
      "click-to-call-whatsapp",
      "booking-or-quote-workflow",
      "crm-webhook-routing",
      "analytics-consent-tracking",
      "onpage-seo-schema",
      "cwv-performance",
      "blog-portfolio-cms",
      "location-map-embed",
      "clean-deployment-ip",
    ],
    cardFeatureBullets: [
      "Free personalised homepage concept before commitment",
      "Up to ten custom-designed conversion pages",
      "Bespoke brand design system & smooth motion",
      "Appointment booking or quotation workflow integration",
      "Analytics, Consent Mode v2 & event tracking",
      "Core Web Vitals performance optimization",
      "Three structured revision rounds & full IP handover",
    ],
    supportedDesignStyleIds: stylesForMinimumTier("business-accelerator"),
    supportedAnimationLevels: [
      "Minimal animations",
      "Smooth professional animations",
      "Advanced scroll animations",
      "Recommend the best option",
    ],
    limitations: [
      "Maximum of 10 custom website pages included (Home page counts toward the 10-page allowance).",
      "Does NOT include full e-commerce checkout engines, authenticated customer/admin SaaS dashboards, custom ERP APIs, AI chatbots, or interactive 3D WebGL worlds (reserved for Digital Transformation).",
    ],
    scopeClarification:
      "Included at the Business Accelerator regional price. Custom portals, e-commerce systems, AI automation, or interactive 3D WebGL require upgrading to Digital Transformation or a custom quotation.",
    availableAddOns: [
      {
        id: "extra-page",
        label: "Additional custom page (beyond 10 pages)",
        pricingKey: "extraPageRate",
        type: "optional_paid_addon",
      },
      {
        id: "3d-hero",
        label: "Interactive 3D Hero Stage add-on",
        pricingKey: "interactive3dHeroAddon",
        type: "optional_paid_addon",
        recommendedUpgradePackage: "digital-transformation",
      },
      {
        id: "ecommerce-custom",
        label: "Full E-commerce / Custom Portal System",
        pricingKey: "ecommerceBase",
        type: "requires_upgrade",
        recommendedUpgradePackage: "digital-transformation",
      },
    ],
    upgradeRecommendation: {
      targetPackageId: "digital-transformation",
      targetPackageName: "Digital Transformation",
      reason:
        "Unlocks flexible unlimited-page architecture, custom portals, e-commerce, ERP/API integrations, AI lead triage & interactive 3D/WebGL.",
    },
    requiresCustomQuotationDisclosure: false,
  },

  "digital-transformation": {
    id: "digital-transformation",
    name: "Digital Transformation",
    isStartingPlus: true,
    maxIncludedPages: null,
    maxPagesLabel: "Unlimited / Custom architecture",
    tagline:
      "Bespoke 3D interactive WebGL showcases, full-stack web architecture, and scoped AI or CRM automation systems.",
    idealFor:
      "Enterprise B2B, construction groups, hospitality & multi-site brands",
    timeline: "5 – 8+ weeks",
    revisionRoundsLabel: "Milestone QA · Full IP & docs",
    supportedPageTypes: pagesForMinimumTier("digital-transformation"),
    includedFeatureIds: [
      "free-homepage-concept",
      "responsive-design",
      "brand-design-system-motion",
      "validated-enquiry-forms",
      "click-to-call-whatsapp",
      "booking-or-quote-workflow",
      "crm-webhook-routing",
      "analytics-consent-tracking",
      "onpage-seo-schema",
      "cwv-performance",
      "blog-portfolio-cms",
      "custom-software-architecture",
      "interactive-3d-webgl",
      "scoped-ecommerce-payments",
      "customer-admin-portals",
      "ai-lead-triage-automation",
      "erp-api-integrations",
      "clean-deployment-ip",
    ],
    cardFeatureBullets: [
      "Free personalised homepage concept & technical blueprint",
      "Custom software & scalable full-stack web architecture",
      "Advanced 3D & interactive WebGL visual experiences",
      "Scoped CRM, booking, ERP or payment integrations",
      "AI-assisted lead triage & business automation workflows",
      "Comprehensive QA, security hardening & full handover",
    ],
    supportedDesignStyleIds: stylesForMinimumTier("digital-transformation"),
    supportedAnimationLevels: [
      "Minimal animations",
      "Smooth professional animations",
      "Advanced scroll animations",
      "Cinematic transitions",
      "Interactive 3D elements",
      "Recommend the best option",
    ],
    limitations: [
      "Displayed price is a regional starting price (+). Final fixed quotation depends on the approved page architecture, 3D complexity, portal roles, e-commerce checkout, AI workflows, and third-party API scope.",
      "The complimentary demo delivers one personalised homepage concept for design evaluation; backend portals/integrations appear as illustrative prototypes until development starts.",
    ],
    scopeClarification:
      "Starting price covers core Digital Transformation architecture — final investment depends on the approved written project scope and custom requirements.",
    availableAddOns: [
      {
        id: "full-3d-world",
        label: "Custom Multi-Chapter 3D / WebGL Experience",
        pricingKey: "full3dWorldAddon",
        type: "custom_quote",
      },
      {
        id: "multilingual",
        label: "Multi-Language & Regional Hreflang Architecture",
        pricingKey: "multilingualHreflangAddon",
        type: "custom_quote",
      },
    ],
    upgradeRecommendation: null,
    requiresCustomQuotationDisclosure: true,
  },

  "not-sure": {
    id: "not-sure",
    name: "Not Sure — Help Me Choose",
    isStartingPlus: false,
    maxIncludedPages: 5,
    maxPagesLabel: "Guided recommendation (starts at 5-page Launch)",
    tagline:
      "Tell us what your business needs and TeraNova will recommend the most cost-effective regional package after creating your free homepage concept.",
    idealFor: "Founders comparing Business Launch vs Business Accelerator",
    timeline: "Recommended after review",
    revisionRoundsLabel: "Per recommended package",
    supportedPageTypes: pagesForMinimumTier("business-launch"),
    includedFeatureIds: [
      "free-homepage-concept",
      "responsive-design",
      "validated-enquiry-forms",
      "onpage-seo-schema",
      "clean-deployment-ip",
    ],
    cardFeatureBullets: [
      "TeraNova reviews your goals and recommends the right tier",
      "Free personalised homepage concept before any financial commitment",
    ],
    supportedDesignStyleIds: stylesForMinimumTier("business-launch"),
    supportedAnimationLevels: [
      "Minimal animations",
      "Smooth professional animations",
      "Recommend the best option",
    ],
    limitations: [
      "Standard baseline shown is 5 core pages; list any extra pages or advanced features in Additional Functionality and TeraNova will quote the matching tier transparently.",
    ],
    scopeClarification:
      "Zero automatic upgrades or charges. TeraNova recommends the best-fit package tier when sharing your concept.",
    availableAddOns: [],
    upgradeRecommendation: {
      targetPackageId: "business-accelerator",
      targetPackageName: "Business Accelerator",
      reason: "Upgrade anytime if you need 6–10 pages, booking workflows, or CRM integrations.",
    },
    requiresCustomQuotationDisclosure: true,
  },
};

export interface PackageComparisonRowSpec {
  feature: string;
  launch: string;
  accelerator: string;
  transformation: string;
}

export const AUTHORITATIVE_COMPARISON_ROWS: PackageComparisonRowSpec[] = [
  {
    feature: "Custom Pages / Templates",
    launch: PACKAGE_CAPABILITIES["business-launch"].maxPagesLabel,
    accelerator: PACKAGE_CAPABILITIES["business-accelerator"].maxPagesLabel,
    transformation: PACKAGE_CAPABILITIES["digital-transformation"].maxPagesLabel,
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
    launch: PACKAGE_CAPABILITIES["business-launch"].revisionRoundsLabel,
    accelerator: PACKAGE_CAPABILITIES["business-accelerator"].revisionRoundsLabel,
    transformation: PACKAGE_CAPABILITIES["digital-transformation"].revisionRoundsLabel,
  },
  {
    feature: "Payment Structure (After Approval)",
    launch: "50% kickoff / 50% on approval",
    accelerator: "50% kickoff / 50% on approval",
    transformation: "50% kickoff / milestone / handover",
  },
];

export function getPackageCapabilities(
  packageId: DemoSelectablePackageId
): PackageCapabilitySpec {
  return PACKAGE_CAPABILITIES[packageId] || PACKAGE_CAPABILITIES["business-accelerator"];
}

export function isPageTypeSupportedForPackage(
  packageId: DemoSelectablePackageId,
  pageId: WebsitePageTypeId
): boolean {
  const spec = getPackageCapabilities(packageId);
  return spec.supportedPageTypes.includes(pageId);
}

export function isFeatureIncludedInPackage(
  packageId: DemoSelectablePackageId,
  featureId: PackageCapabilityFeatureId
): boolean {
  const spec = getPackageCapabilities(packageId);
  return spec.includedFeatureIds.includes(featureId);
}

export function isDesignStyleSupportedForPackage(
  packageId: DemoSelectablePackageId,
  styleId: string
): boolean {
  const spec = getPackageCapabilities(packageId);
  return spec.supportedDesignStyleIds.includes(styleId);
}

export function isAnimationSupportedForPackage(
  packageId: DemoSelectablePackageId,
  animation: string
): boolean {
  const spec = getPackageCapabilities(packageId);
  return (spec.supportedAnimationLevels as string[]).includes(animation);
}

export function getDefaultIncludedPagesForPackage(
  packageId: DemoSelectablePackageId
): WebsitePageTypeId[] {
  if (packageId === "business-launch" || packageId === "not-sure") {
    return ["home", "about-us", "services", "contact-us"];
  }
  return ["home", "about-us", "services", "portfolio", "pricing", "contact-us"];
}

export function getDefaultIncludedFeaturesForPackage(
  packageId: DemoSelectablePackageId
): PackageCapabilityFeatureId[] {
  if (packageId === "business-launch" || packageId === "not-sure") {
    return ["responsive-design", "validated-enquiry-forms", "onpage-seo-schema"];
  }
  if (packageId === "business-accelerator") {
    return [
      "responsive-design",
      "brand-design-system-motion",
      "validated-enquiry-forms",
      "booking-or-quote-workflow",
      "analytics-consent-tracking",
      "onpage-seo-schema",
    ];
  }
  return [
    "responsive-design",
    "brand-design-system-motion",
    "validated-enquiry-forms",
    "custom-software-architecture",
    "interactive-3d-webgl",
    "onpage-seo-schema",
  ];
}
