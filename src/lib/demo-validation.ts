import {
  getCountryPricingByIso,
  isSupportedCountryIso,
} from "@/config/pricing-engine";
import { formatRegionalMoney } from "@/lib/quotation";
import {
  AUTHORITATIVE_DESIGN_STYLES,
  PACKAGE_FEATURE_CATALOG,
  WEBSITE_PAGE_CATALOG,
  getDefaultIncludedFeaturesForPackage,
  getDefaultIncludedPagesForPackage,
  getPackageCapabilities,
  isAnimationSupportedForPackage,
  isDesignStyleSupportedForPackage,
  isFeatureIncludedInPackage,
  isPageTypeSupportedForPackage,
  type DemoSelectablePackageId,
  type PackageCapabilityFeatureId,
  type WebsitePageTypeId,
} from "@/config/package-capabilities";
import {
  DEMO_INDUSTRIES,
  DEMO_REQUEST_STATUSES,
  type DemoAdditionalRequestedFeature,
  type DemoAdditionalRequestedPage,
  type DemoAssetCategory,
  type DemoFeedbackPayload,
  type DemoIndustryId,
  type DemoPackageChoiceId,
  type DemoProjectBrief,
  type DemoRequestStatus,
  type DemoSelectedWebsitePage,
} from "@/lib/demo-types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HEX_COLOR_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export function cleanText(value: unknown, maxLen = 2000): string {
  if (typeof value !== "string") return "";
  return value.replace(/\0/g, "").trim().slice(0, maxLen);
}

export function cleanStringArray(
  value: unknown,
  maxItems = 40,
  maxLen = 160
): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  for (const item of value) {
    const cleaned = cleanText(item, maxLen);
    if (cleaned && !out.includes(cleaned)) {
      out.push(cleaned);
    }
    if (out.length >= maxItems) break;
  }
  return out;
}

export function normalizeDemoPackageId(value?: string | null): DemoPackageChoiceId {
  const clean = (value || "").trim().toLowerCase();
  if (
    clean === "business-launch" ||
    clean === "business-accelerator" ||
    clean === "digital-transformation" ||
    clean === "not-sure"
  ) {
    return clean;
  }
  return "business-accelerator";
}

export function normalizeDemoCountryCode(value?: string | null): string {
  const clean = (value || "").trim().toUpperCase();
  if (clean === "INTL") return "INTL";
  if (clean === "UK") return "GB";
  if (isSupportedCountryIso(clean)) return clean;
  return "INTL";
}

export function normalizeIndustryId(value?: string | null): DemoIndustryId {
  const clean = (value || "").trim().toLowerCase();
  const match = DEMO_INDUSTRIES.find(
    (ind) => ind.id === clean || ind.label.toLowerCase() === clean
  );
  return match ? match.id : "other";
}

export function isHealthcareIndustry(industry: DemoIndustryId): boolean {
  return Boolean(
    DEMO_INDUSTRIES.find((ind) => ind.id === industry)?.isHealthcare
  );
}

/**
 * Generates regional budget options dynamically from the authoritative 40-country pricing engine.
 * Never hardcodes USD amounts for international visitors.
 */
export function buildRegionalBudgetOptions(countryCode: string): string[] {
  const config = getCountryPricingByIso(normalizeDemoCountryCode(countryCode));
  const launch = config.packages.businessLaunch;
  const accel = config.packages.businessAccelerator;
  const transform = config.packages.digitalTransformation;
  const enterprise = Math.round(transform * 2);
  const fmt = (n: number) => formatRegionalMoney(n, config, { includeCode: true });

  return [
    `Under ${fmt(launch)}`,
    `${fmt(launch)} – ${fmt(accel)}`,
    `${fmt(accel)} – ${fmt(transform)}`,
    `${fmt(transform)} – ${fmt(enterprise)}`,
    `${fmt(enterprise)}+`,
    "Not Sure",
    "Discuss With Your Team",
  ];
}

export function getAuthoritativeDemoPackageSnapshot(
  countryCode: string,
  packageChoice: DemoPackageChoiceId
) {
  const normalizedCountry = normalizeDemoCountryCode(countryCode);
  const config = getCountryPricingByIso(normalizedCountry);
  const fmt = (n: number) => formatRegionalMoney(n, config, { includeCode: true });
  const spec = getPackageCapabilities(packageChoice);

  const startingPrice =
    packageChoice === "digital-transformation"
      ? config.packages.digitalTransformation
      : packageChoice === "business-accelerator"
        ? config.packages.businessAccelerator
        : config.packages.businessLaunch;

  const formattedStartingPrice =
    packageChoice === "digital-transformation"
      ? `${fmt(startingPrice)}+`
      : packageChoice === "not-sure"
        ? `Starting from ${fmt(startingPrice)}`
        : fmt(startingPrice);

  const formattedAddOns = spec.availableAddOns.map((addon) => ({
    ...addon,
    formattedPrice: fmt(config.additionalServices[addon.pricingKey]),
  }));

  return {
    packageId: packageChoice,
    packageName: spec.name,
    countryCode: config.isoCode,
    countryName: config.countryName,
    currencyCode: config.currencyCode,
    startingPrice,
    formattedStartingPrice,
    maxIncludedPages: spec.maxIncludedPages,
    maxPagesLabel: spec.maxPagesLabel,
    revisionRoundsLabel: spec.revisionRoundsLabel,
    inclusions: spec.cardFeatureBullets,
    includedFeatures: spec.includedFeatureIds.map((id) => PACKAGE_FEATURE_CATALOG[id]),
    supportedPageTypes: WEBSITE_PAGE_CATALOG.filter((p) =>
      spec.supportedPageTypes.includes(p.id)
    ),
    supportedDesignStyles: AUTHORITATIVE_DESIGN_STYLES.filter((s) =>
      spec.supportedDesignStyleIds.includes(s.id)
    ),
    supportedAnimationLevels: spec.supportedAnimationLevels,
    limitations: spec.limitations,
    scopeClarification: spec.scopeClarification,
    availableAddOns: formattedAddOns,
    upgradeRecommendation: spec.upgradeRecommendation,
    requiresCustomQuotationDisclosure: spec.requiresCustomQuotationDisclosure,
    taxDisclosure: config.taxDisplay.detailNote,
    pricingEffectiveDate: config.effectiveDate,
    isFallbackBenchmark: config.isoCode === "INTL",
  };
}

/**
 * Prepends https:// when a user enters a bare public domain like "example.com" without a scheme,
 * while leaving explicit schemes (including unsafe ones like javascript:/ftp:) intact for strict validation.
 */
export function normalizeOptionalPublicUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (
    !trimmed.includes("://") &&
    !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) &&
    /^([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(?:[/:?#].*)?$/.test(trimmed)
  ) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

/**
 * Validates customer-submitted or admin-attached URLs strictly against SSRF and XSS vectors.
 */
export function isSafeHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true; // optional
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "::1" ||
      host === "0.0.0.0" ||
      host.endsWith(".local") ||
      host.endsWith(".internal") ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

const DEFAULT_ALLOWED_PREVIEW_HOST_PATTERNS = [
  ".vercel.app",
  ".netlify.app",
  ".pages.dev",
  ".teranovademos.com",
  ".preview.teranovainfotech.com",
];

/**
 * Validates a private demo preview URL attached by an administrator:
 * - Strictly HTTPS
 * - Never localhost / private IP / metadata address
 * - Never the primary TeraNova admin origin itself (`teranovainfotech.com` root) so customer preview
 *   code is isolated from the trusted admin origin
 * - Must match an approved hosting domain allowlist (configurable via DEMO_ALLOWED_PREVIEW_DOMAINS)
 */
export function validateApprovedPreviewUrl(rawUrl: string):
  | { ok: true; normalizedUrl: string }
  | { ok: false; error: string } {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { ok: false, error: "Preview URL is required." };
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: "Preview URL must be a valid HTTPS URL." };
  }

  if (parsed.protocol !== "https:") {
    return { ok: false, error: "Preview URL must use HTTPS." };
  }
  if (!isSafeHttpUrl(trimmed)) {
    return {
      ok: false,
      error: "Preview URL cannot point to local, private, or internal network addresses.",
    };
  }

  const host = parsed.hostname.toLowerCase();
  // Isolate preview demos from the trusted main application / admin origin
  if (host === "teranovainfotech.com" || host === "www.teranovainfotech.com") {
    return {
      ok: false,
      error:
        "Preview URL must be hosted on an isolated preview domain, never on the primary TeraNova admin origin.",
    };
  }

  const configuredRaw = process.env.DEMO_ALLOWED_PREVIEW_DOMAINS?.trim();
  const allowedPatterns = configuredRaw
    ? configuredRaw
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean)
    : DEFAULT_ALLOWED_PREVIEW_HOST_PATTERNS;

  const isAllowed = allowedPatterns.some((pattern) => {
    if (pattern.startsWith(".")) {
      return host.endsWith(pattern) && host.length > pattern.length;
    }
    return host === pattern || host.endsWith(`.${pattern}`);
  });

  if (!isAllowed) {
    return {
      ok: false,
      error: `Preview domain "${host}" is not in the approved isolated preview domain allowlist (${allowedPatterns.join(", ")}).`,
    };
  }

  return { ok: true, normalizedUrl: parsed.toString() };
}

export function createEmptyDemoBrief(
  packageId: DemoPackageChoiceId = "business-accelerator",
  countryCode = "US"
): DemoProjectBrief {
  const normPkg = normalizeDemoPackageId(packageId);
  const normCountry = normalizeDemoCountryCode(countryCode);
  const defaultPages: DemoSelectedWebsitePage[] = getDefaultIncludedPagesForPackage(
    normPkg
  ).map((pageId) => ({
    pageId,
    label: WEBSITE_PAGE_CATALOG.find((p) => p.id === pageId)?.label || pageId,
  }));
  const defaultStyle =
    normPkg === "digital-transformation"
      ? "interactive-3d"
      : normPkg === "business-accelerator"
        ? "premium-luxurious"
        : "modern-corporate";

  return {
    selectedPackageId: normPkg,
    countryCode: normCountry,
    packageRequirements: {
      includedPages: defaultPages,
      additionalPages: [],
      includedFunctionality: getDefaultIncludedFeaturesForPackage(normPkg),
      additionalFunctionalityRequest: "",
      additionalRequestedFeatures: [],
      customSoftwareAndIntegrations: "",
    },
    contact: {
      fullName: "",
      businessEmail: "",
      phoneDialCode: "+1",
      phoneNumber: "",
      whatsappNumber: "",
      designation: "",
      preferredChannel: "email",
      country: normCountry === "INTL" ? "" : getCountryPricingByIso(normCountry).countryName,
      city: "",
      timeZone: "",
      preferredLanguage: "English",
      preferredContactTime: "Business hours",
      whatsappConsent: false,
      promotionalConsent: false,
    },
    company: {
      companyName: "",
      tagline: "",
      industry: "professional-services",
      businessCategory: "",
      description: "",
      isNewBusiness: false,
      yearEstablished: "",
      companySize: "1-10",
      numberOfLocations: "1",
      businessAddress: "",
      existingWebsiteUrl: "",
      socialProfiles: "",
      googleBusinessProfileUrl: "",
      geographicServiceAreas: "",
      mission: "",
      vision: "",
      coreValues: "",
      majorAchievements: "",
      awardsAndCertifications: "",
      uniqueSellingPropositions: "",
      industrySpecificAnswers: {},
    },
    offerings: {
      items: [
        {
          id: "svc-1",
          name: "",
          shortDescription: "",
          detailedDescription: "",
          targetCustomer: "",
          keyBenefits: "",
          pricingDisplay: "",
          priority: "high",
          desiredCta: "Request Consultation",
        },
      ],
      homepagePriorityServices: "",
      topRevenueOfferings: "",
      competitorDifferentiator: "",
      specialOffersToHighlight: "",
    },
    audience: {
      idealCustomer: "",
      demographics: "",
      businessModel: "B2B",
      targetLocations: "",
      customerProblems: "",
      customerExpectations: "",
      whyCustomersChooseUs: "",
      primaryObjective: "Generate qualified leads",
      secondaryObjectives: ["Build brand credibility"],
      singleMostImportantAction: "",
    },
    branding: {
      logoStatus: "have_logo",
      primaryColor: "#D4AF37",
      secondaryColor: "#05070D",
      accentColor: "#F5F7FF",
      preferredTypography: "Modern Editorial Sans & Serif",
      hasBrandGuidelines: false,
      brandGuidelinesNotes: "",
      brandPersonalities: ["Luxury", "Professional", "Trustworthy"],
      assetOwnershipConfirmed: false,
      healthcareNoPhiConfirmed: false,
      uploadedAssetIds: [],
    },
    design: {
      preferredStyles: [defaultStyle],
      preferredTheme:
        normPkg === "business-launch"
          ? "Clean authoritative business identity"
          : "Dark luxury with refined gold accents",
      colorMode: normPkg === "business-launch" ? "light" : "dark",
      preferredColorScheme: "",
      preferredLayout: "Editorial spacious sections",
      animationPreference: "Smooth professional animations",
      photographyPreference: "Clean high-resolution editorial photography",
      typographyPreference: "Bold display headings with crisp body sans-serif",
      visualAtmosphere: "",
      mobileExpectations: "Fast, thumb-friendly mobile conversion experience",
      lookAndFeelDescription: "",
    },
    references: {
      referenceSites: [],
      competitorWebsites: "",
      admiredWebsitesNotes: "",
      outperformCompetitorsNotes: "",
      thingsToAvoid: "",
    },
    structure: {
      selectedSections: [
        "hero-banner",
        "services",
        "why-choose-us",
        "client-testimonials",
        "process-methodology",
        "faq",
        "lead-generation-form",
        "final-cta",
        "footer",
      ],
      contentReadiness: "have_some",
      specificHeadlinesSlogans: "",
      specificOffersMessages: "",
      additionalContentNotes: "",
    },
    functionality: {
      selectedFeatures: [
        { id: "contact-forms", label: "Contact forms", priority: "essential" },
        { id: "seo-optimisation", label: "SEO optimisation", priority: "essential" },
        { id: "analytics", label: "Analytics", priority: "preferred" },
      ],
      customJourneyDescription: "",
    },
    technical: {
      existingAssets: [],
      hasExistingWebsite: false,
      redesignReasons: "",
      currentProblems: "",
      featuresToPreserve: "",
      requiresContentMigration: false,
      requiresSeoMigration: false,
      technicalNotes: "",
    },
    commercial: {
      preferredLaunchDate: "",
      urgency: "Within 1–2 months",
      budgetRange: "Discuss With Your Team",
      isDecisionMaker: "yes",
      otherStakeholdersInvolved: "",
      interestMaintenance: true,
      interestSeo: true,
      interestAdditionalDev: false,
    },
    finalNotes: {
      successDefinition: "",
      topThreeExpectations: "",
      avoidList: "",
      additionalRequirements: "",
      designerNotes: "",
      privacyAndDemoTermsAccepted: false,
      marketingConsent: false,
    },
  };
}

/**
 * Dynamically switches packages during the wizard while preserving all customer data
 * and moving incompatible/over-limit pages or features cleanly into Additional Requirements
 * instead of silently deleting them.
 */
export function switchPackageWithPreservation(
  prev: DemoProjectBrief,
  nextPackageId: DemoSelectablePackageId
): { nextBrief: DemoProjectBrief; notice: string | null } {
  if (prev.selectedPackageId === nextPackageId) {
    return { nextBrief: prev, notice: null };
  }

  const nextSpec = getPackageCapabilities(nextPackageId);
  const nextIncludedPages: DemoSelectedWebsitePage[] = [];
  const nextAdditionalPages: DemoAdditionalRequestedPage[] = [];
  const movedPageNames: string[] = [];

  // Re-evaluate all previously selected pages (both included and previously additional)
  const seenKeys = new Set<string>();
  const addUniqueKey = (item: { pageId: WebsitePageTypeId; customName?: string; label: string }) =>
    `${item.pageId}:${(item.customName || item.label).toLowerCase()}`;

  // Ensure Home is always first and counted
  nextIncludedPages.push({ pageId: "home", label: "Home" });
  seenKeys.add("home:home");

  const combinedPages: Array<{
    pageId: WebsitePageTypeId;
    label: string;
    customName?: string;
    wasAdditional: boolean;
  }> = [
    ...prev.packageRequirements.includedPages.map((p) => ({ ...p, wasAdditional: false })),
    ...prev.packageRequirements.additionalPages.map((p) => ({ ...p, wasAdditional: true })),
  ];

  for (const p of combinedPages) {
    const key = addUniqueKey(p);
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);

    const typeSupported = isPageTypeSupportedForPackage(nextPackageId, p.pageId);
    const underLimit =
      nextSpec.maxIncludedPages === null ||
      nextIncludedPages.length < nextSpec.maxIncludedPages;

    if (typeSupported && underLimit) {
      nextIncludedPages.push({
        pageId: p.pageId,
        label: p.label,
        customName: p.customName,
      });
    } else {
      const displayName = p.customName ? `${p.label}: ${p.customName}` : p.label;
      if (!p.wasAdditional) movedPageNames.push(displayName);
      nextAdditionalPages.push({
        pageId: p.pageId,
        label: p.label,
        customName: p.customName,
        classification: typeSupported ? "optional_paid_addon" : "requires_upgrade",
        reason: typeSupported
          ? `Exceeds the ${nextSpec.maxIncludedPages}-page allowance in ${nextSpec.name}.`
          : `Requires a package tier supporting "${p.label}".`,
      });
    }
  }

  // Re-evaluate included + additional functionality without silent deletion
  const nextIncludedFeatures: PackageCapabilityFeatureId[] = [];
  const nextAdditionalFeatures: DemoAdditionalRequestedFeature[] = [];
  const movedFeatureNames: string[] = [];
  const seenFeatureIds = new Set<string>();

  for (const fid of prev.packageRequirements.includedFunctionality) {
    if (seenFeatureIds.has(fid)) continue;
    seenFeatureIds.add(fid);
    if (isFeatureIncludedInPackage(nextPackageId, fid)) {
      nextIncludedFeatures.push(fid);
    } else {
      const label = PACKAGE_FEATURE_CATALOG[fid]?.label || fid;
      movedFeatureNames.push(label);
      nextAdditionalFeatures.push({
        featureId: fid,
        label,
        classification: "requires_upgrade",
        reason: `Previously selected, moved to Additional Requirements because "${label}" is not included in ${nextSpec.name}.`,
      });
    }
  }

  for (const prevAdd of prev.packageRequirements.additionalRequestedFeatures) {
    if (seenFeatureIds.has(prevAdd.featureId)) continue;
    seenFeatureIds.add(prevAdd.featureId);
    if (
      prevAdd.featureId in PACKAGE_FEATURE_CATALOG &&
      isFeatureIncludedInPackage(
        nextPackageId,
        prevAdd.featureId as PackageCapabilityFeatureId
      )
    ) {
      nextIncludedFeatures.push(prevAdd.featureId as PackageCapabilityFeatureId);
    } else {
      nextAdditionalFeatures.push(prevAdd);
    }
  }

  if (nextIncludedFeatures.length === 0) {
    nextIncludedFeatures.push(...getDefaultIncludedFeaturesForPackage(nextPackageId));
  }

  // Re-evaluate design style & animation preferences safely
  const supportedStyles = prev.design.preferredStyles.filter((s) =>
    isDesignStyleSupportedForPackage(nextPackageId, s)
  );
  const incompatibleStyles = prev.design.preferredStyles.filter(
    (s) => !isDesignStyleSupportedForPackage(nextPackageId, s)
  );

  const nextAnimation = isAnimationSupportedForPackage(
    nextPackageId,
    prev.design.animationPreference
  )
    ? prev.design.animationPreference
    : "Smooth professional animations";

  let updatedAdditionalNote = prev.packageRequirements.additionalFunctionalityRequest;
  if (incompatibleStyles.length > 0) {
    const styleNote = `Preferred style (${incompatibleStyles.join(", ")}) moved here as additional request for ${nextSpec.name}.`;
    if (!updatedAdditionalNote.includes(styleNote)) {
      updatedAdditionalNote = updatedAdditionalNote
        ? `${updatedAdditionalNote}\n${styleNote}`
        : styleNote;
    }
  }

  const nextBrief: DemoProjectBrief = {
    ...prev,
    selectedPackageId: nextPackageId,
    packageRequirements: {
      ...prev.packageRequirements,
      includedPages: nextIncludedPages,
      additionalPages: nextAdditionalPages,
      includedFunctionality: nextIncludedFeatures,
      additionalRequestedFeatures: nextAdditionalFeatures,
      additionalFunctionalityRequest: updatedAdditionalNote,
    },
    design: {
      ...prev.design,
      preferredStyles: supportedStyles.length > 0 ? supportedStyles : ["recommend"],
      animationPreference: nextAnimation,
    },
  };

  const parts: string[] = [
    `Switched to ${nextSpec.name} (${nextSpec.maxPagesLabel}).`,
  ];
  if (movedPageNames.length > 0) {
    parts.push(
      `Preserved ${movedPageNames.join(", ")} separately under Additional Requested Pages.`
    );
  }
  if (movedFeatureNames.length > 0) {
    parts.push(
      `Moved ${movedFeatureNames.join(", ")} to Additional Requirements.`
    );
  }

  return { nextBrief, notice: parts.join(" ") };
}

/**
 * Sanitizes and validates a complete or draft DemoProjectBrief on the server.
 * Never trusts client-supplied pricing amounts or statuses.
 */
export function sanitizeAndValidateDemoBrief(
  raw: unknown,
  mode: "draft" | "submit"
):
  | { ok: true; brief: DemoProjectBrief }
  | { ok: false; code: string; fieldErrors: Record<string, string>; error: string } {
  if (!raw || typeof raw !== "object") {
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      fieldErrors: { _root: "Project brief payload must be a valid object." },
      error: "Invalid project brief payload.",
    };
  }

  const input = raw as Partial<DemoProjectBrief>;
  const normPkg = normalizeDemoPackageId(input.selectedPackageId);
  const spec = getPackageCapabilities(normPkg);
  const defaults = createEmptyDemoBrief(
    normPkg,
    normalizeDemoCountryCode(input.countryCode)
  );

  const pkgReqRaw = (input.packageRequirements || {}) as Partial<
    DemoProjectBrief["packageRequirements"]
  >;
  const contactRaw = (input.contact || {}) as Partial<DemoProjectBrief["contact"]>;
  const companyRaw = (input.company || {}) as Partial<DemoProjectBrief["company"]>;
  const offeringsRaw = (input.offerings || {}) as Partial<DemoProjectBrief["offerings"]>;
  const audienceRaw = (input.audience || {}) as Partial<DemoProjectBrief["audience"]>;
  const brandingRaw = (input.branding || {}) as Partial<DemoProjectBrief["branding"]>;
  const designRaw = (input.design || {}) as Partial<DemoProjectBrief["design"]>;
  const referencesRaw = (input.references || {}) as Partial<DemoProjectBrief["references"]>;
  const structureRaw = (input.structure || {}) as Partial<DemoProjectBrief["structure"]>;
  const functionalityRaw = (input.functionality || {}) as Partial<
    DemoProjectBrief["functionality"]
  >;
  const technicalRaw = (input.technical || {}) as Partial<DemoProjectBrief["technical"]>;
  const commercialRaw = (input.commercial || {}) as Partial<DemoProjectBrief["commercial"]>;
  const finalRaw = (input.finalNotes || {}) as Partial<DemoProjectBrief["finalNotes"]>;

  const industry = normalizeIndustryId(companyRaw.industry);

  const sanitizedIndustryAnswers: Record<string, string> = {};
  if (
    companyRaw.industrySpecificAnswers &&
    typeof companyRaw.industrySpecificAnswers === "object"
  ) {
    for (const [k, v] of Object.entries(companyRaw.industrySpecificAnswers)) {
      const ck = cleanText(k, 60);
      const cv = cleanText(v, 600);
      if (ck && cv) sanitizedIndustryAnswers[ck] = cv;
    }
  }

  const sanitizedOfferings = Array.isArray(offeringsRaw.items)
    ? offeringsRaw.items.slice(0, 20).map((item, idx) => ({
        id: cleanText(item?.id, 40) || `svc-${idx + 1}`,
        name: cleanText(item?.name, 140),
        shortDescription: cleanText(item?.shortDescription, 400),
        detailedDescription: cleanText(item?.detailedDescription, 1500),
        targetCustomer: cleanText(item?.targetCustomer, 200),
        keyBenefits: cleanText(item?.keyBenefits, 600),
        pricingDisplay: cleanText(item?.pricingDisplay, 120),
        supportingImageAssetId: cleanText(item?.supportingImageAssetId, 80) || undefined,
        priority:
          item?.priority === "high" ||
          item?.priority === "medium" ||
          item?.priority === "standard"
            ? item.priority
            : ("standard" as const),
        desiredCta: cleanText(item?.desiredCta, 100),
      }))
    : [];

  const sanitizedRefs = Array.isArray(referencesRaw.referenceSites)
    ? referencesRaw.referenceSites.slice(0, 12).map((ref, idx) => ({
        id: cleanText(ref?.id, 40) || `ref-${idx + 1}`,
        url: normalizeOptionalPublicUrl(cleanText(ref?.url, 300)),
        likes: cleanText(ref?.likes, 600),
        dislikes: cleanText(ref?.dislikes, 600),
        preferredSections: cleanText(ref?.preferredSections, 400),
        preferredAnimations: cleanText(ref?.preferredAnimations, 400),
        preferredColors: cleanText(ref?.preferredColors, 300),
        preferredFunctionality: cleanText(ref?.preferredFunctionality, 400),
      }))
    : [];

  const sanitizedFeatures = Array.isArray(functionalityRaw.selectedFeatures)
    ? functionalityRaw.selectedFeatures
        .slice(0, 40)
        .filter((f) => f && typeof f.id === "string" && typeof f.label === "string")
        .map((f) => ({
          id: cleanText(f.id, 60),
          label: cleanText(f.label, 120),
          priority:
            f.priority === "essential" ||
            f.priority === "preferred" ||
            f.priority === "future"
              ? f.priority
              : ("preferred" as const),
        }))
    : [];

  const primaryColor = HEX_COLOR_RE.test(cleanText(brandingRaw.primaryColor, 16))
    ? cleanText(brandingRaw.primaryColor, 16)
    : defaults.branding.primaryColor;
  const secondaryColor = HEX_COLOR_RE.test(cleanText(brandingRaw.secondaryColor, 16))
    ? cleanText(brandingRaw.secondaryColor, 16)
    : defaults.branding.secondaryColor;
  const accentColor = HEX_COLOR_RE.test(cleanText(brandingRaw.accentColor, 16))
    ? cleanText(brandingRaw.accentColor, 16)
    : defaults.branding.accentColor;

  const rawIncludedPages = Array.isArray(pkgReqRaw.includedPages)
    ? pkgReqRaw.includedPages
        .slice(0, 40)
        .filter((p) => p && typeof p.pageId === "string")
        .map((p) => ({
          pageId: cleanText(p.pageId, 40) as WebsitePageTypeId,
          label: cleanText(p.label, 80) || cleanText(p.pageId, 40),
          customName: cleanText(p.customName, 80) || undefined,
        }))
    : defaults.packageRequirements.includedPages;

  // Ensure Home page is always counted once when pages are listed
  const hasHome = rawIncludedPages.some((p) => p.pageId === "home");
  const normalizedIncludedPages: DemoSelectedWebsitePage[] = hasHome
    ? rawIncludedPages
    : [{ pageId: "home", label: "Home" }, ...rawIncludedPages];

  const sanitizedAdditionalPages: DemoAdditionalRequestedPage[] = Array.isArray(
    pkgReqRaw.additionalPages
  )
    ? pkgReqRaw.additionalPages
        .slice(0, 25)
        .filter((p) => p && typeof p.pageId === "string")
        .map((p) => ({
          pageId: cleanText(p.pageId, 40) as WebsitePageTypeId,
          label: cleanText(p.label, 80) || cleanText(p.pageId, 40),
          customName: cleanText(p.customName, 80) || undefined,
          classification:
            p.classification === "optional_paid_addon" ||
            p.classification === "requires_upgrade"
              ? p.classification
              : ("custom_quote" as const),
          reason: cleanText(p.reason, 300),
        }))
    : [];

  const sanitizedIncludedFunctionality = Array.isArray(
    pkgReqRaw.includedFunctionality
  )
    ? cleanStringArray(pkgReqRaw.includedFunctionality, 30, 60) as PackageCapabilityFeatureId[]
    : defaults.packageRequirements.includedFunctionality;

  const sanitizedAdditionalFeatures: DemoAdditionalRequestedFeature[] = Array.isArray(
    pkgReqRaw.additionalRequestedFeatures
  )
    ? pkgReqRaw.additionalRequestedFeatures
        .slice(0, 25)
        .filter((f) => f && typeof f.featureId === "string" && typeof f.label === "string")
        .map((f) => ({
          featureId: cleanText(f.featureId, 60),
          label: cleanText(f.label, 120),
          classification:
            f.classification === "optional_paid_addon" ||
            f.classification === "requires_upgrade"
              ? f.classification
              : ("custom_quote" as const),
          reason: cleanText(f.reason, 300),
        }))
    : [];

  const brief: DemoProjectBrief = {
    selectedPackageId: normPkg,
    countryCode: normalizeDemoCountryCode(input.countryCode),
    packageRequirements: {
      includedPages: normalizedIncludedPages,
      additionalPages: sanitizedAdditionalPages,
      includedFunctionality: sanitizedIncludedFunctionality,
      additionalFunctionalityRequest: cleanText(
        pkgReqRaw.additionalFunctionalityRequest,
        2000
      ),
      additionalRequestedFeatures: sanitizedAdditionalFeatures,
      customSoftwareAndIntegrations: cleanText(
        pkgReqRaw.customSoftwareAndIntegrations,
        2000
      ),
    },
    contact: {
      fullName: cleanText(contactRaw.fullName, 120),
      businessEmail: cleanText(contactRaw.businessEmail, 160).toLowerCase(),
      phoneDialCode: cleanText(contactRaw.phoneDialCode, 12) || "+1",
      phoneNumber: cleanText(contactRaw.phoneNumber, 32),
      whatsappNumber: cleanText(contactRaw.whatsappNumber, 36),
      designation: cleanText(contactRaw.designation, 120),
      preferredChannel:
        contactRaw.preferredChannel === "phone" ||
        contactRaw.preferredChannel === "whatsapp" ||
        contactRaw.preferredChannel === "video_call"
          ? contactRaw.preferredChannel
          : "email",
      country: cleanText(contactRaw.country, 100),
      city: cleanText(contactRaw.city, 100),
      timeZone: cleanText(contactRaw.timeZone, 80),
      preferredLanguage: cleanText(contactRaw.preferredLanguage, 60) || "English",
      preferredContactTime: cleanText(contactRaw.preferredContactTime, 80),
      whatsappConsent: Boolean(contactRaw.whatsappConsent),
      promotionalConsent: Boolean(contactRaw.promotionalConsent),
    },
    company: {
      companyName: cleanText(companyRaw.companyName, 160),
      tagline: cleanText(companyRaw.tagline, 200),
      industry,
      businessCategory: cleanText(companyRaw.businessCategory, 140),
      description: cleanText(companyRaw.description, 2500),
      isNewBusiness: Boolean(companyRaw.isNewBusiness),
      yearEstablished: cleanText(companyRaw.yearEstablished, 20),
      companySize: cleanText(companyRaw.companySize, 60),
      numberOfLocations: cleanText(companyRaw.numberOfLocations, 40),
      businessAddress: cleanText(companyRaw.businessAddress, 300),
      existingWebsiteUrl: normalizeOptionalPublicUrl(cleanText(companyRaw.existingWebsiteUrl, 300)),
      socialProfiles: cleanText(companyRaw.socialProfiles, 1000),
      googleBusinessProfileUrl: normalizeOptionalPublicUrl(
        cleanText(companyRaw.googleBusinessProfileUrl, 300)
      ),
      geographicServiceAreas: cleanText(companyRaw.geographicServiceAreas, 500),
      mission: cleanText(companyRaw.mission, 1000),
      vision: cleanText(companyRaw.vision, 1000),
      coreValues: cleanText(companyRaw.coreValues, 800),
      majorAchievements: cleanText(companyRaw.majorAchievements, 1200),
      awardsAndCertifications: cleanText(companyRaw.awardsAndCertifications, 1000),
      uniqueSellingPropositions: cleanText(companyRaw.uniqueSellingPropositions, 1200),
      industrySpecificAnswers: sanitizedIndustryAnswers,
    },
    offerings: {
      items: sanitizedOfferings,
      homepagePriorityServices: cleanText(offeringsRaw.homepagePriorityServices, 800),
      topRevenueOfferings: cleanText(offeringsRaw.topRevenueOfferings, 800),
      competitorDifferentiator: cleanText(offeringsRaw.competitorDifferentiator, 1000),
      specialOffersToHighlight: cleanText(offeringsRaw.specialOffersToHighlight, 800),
    },
    audience: {
      idealCustomer: cleanText(audienceRaw.idealCustomer, 1000),
      demographics: cleanText(audienceRaw.demographics, 600),
      businessModel:
        audienceRaw.businessModel === "B2C" || audienceRaw.businessModel === "Both"
          ? audienceRaw.businessModel
          : "B2B",
      targetLocations: cleanText(audienceRaw.targetLocations, 500),
      customerProblems: cleanText(audienceRaw.customerProblems, 1200),
      customerExpectations: cleanText(audienceRaw.customerExpectations, 1000),
      whyCustomersChooseUs: cleanText(audienceRaw.whyCustomersChooseUs, 1000),
      primaryObjective: cleanText(audienceRaw.primaryObjective, 160),
      secondaryObjectives: cleanStringArray(audienceRaw.secondaryObjectives, 15, 120),
      singleMostImportantAction: cleanText(audienceRaw.singleMostImportantAction, 300),
    },
    branding: {
      logoStatus:
        brandingRaw.logoStatus === "need_new_logo" ||
        brandingRaw.logoStatus === "no_guidelines" ||
        brandingRaw.logoStatus === "recommend_identity"
          ? brandingRaw.logoStatus
          : "have_logo",
      primaryColor,
      secondaryColor,
      accentColor,
      preferredTypography: cleanText(brandingRaw.preferredTypography, 140),
      hasBrandGuidelines: Boolean(brandingRaw.hasBrandGuidelines),
      brandGuidelinesNotes: cleanText(brandingRaw.brandGuidelinesNotes, 800),
      brandPersonalities: cleanStringArray(brandingRaw.brandPersonalities, 12, 60),
      assetOwnershipConfirmed: Boolean(brandingRaw.assetOwnershipConfirmed),
      healthcareNoPhiConfirmed: Boolean(brandingRaw.healthcareNoPhiConfirmed),
      uploadedAssetIds: cleanStringArray(brandingRaw.uploadedAssetIds, 40, 80),
    },
    design: {
      preferredStyles: cleanStringArray(designRaw.preferredStyles, 12, 60),
      preferredTheme: cleanText(designRaw.preferredTheme, 200),
      colorMode:
        designRaw.colorMode === "light" || designRaw.colorMode === "both"
          ? designRaw.colorMode
          : "dark",
      preferredColorScheme: cleanText(designRaw.preferredColorScheme, 200),
      preferredLayout: cleanText(designRaw.preferredLayout, 200),
      animationPreference: cleanText(designRaw.animationPreference, 120),
      photographyPreference: cleanText(designRaw.photographyPreference, 200),
      typographyPreference: cleanText(designRaw.typographyPreference, 200),
      visualAtmosphere: cleanText(designRaw.visualAtmosphere, 300),
      mobileExpectations: cleanText(designRaw.mobileExpectations, 500),
      lookAndFeelDescription: cleanText(designRaw.lookAndFeelDescription, 2500),
    },
    references: {
      referenceSites: sanitizedRefs,
      competitorWebsites: cleanText(referencesRaw.competitorWebsites, 1000),
      admiredWebsitesNotes: cleanText(referencesRaw.admiredWebsitesNotes, 1200),
      outperformCompetitorsNotes: cleanText(
        referencesRaw.outperformCompetitorsNotes,
        1200
      ),
      thingsToAvoid: cleanText(referencesRaw.thingsToAvoid, 1200),
    },
    structure: {
      selectedSections: cleanStringArray(structureRaw.selectedSections, 30, 60),
      contentReadiness:
        structureRaw.contentReadiness === "provide_all" ||
        structureRaw.contentReadiness === "use_existing_website" ||
        structureRaw.contentReadiness === "help_prepare_content"
          ? structureRaw.contentReadiness
          : "have_some",
      specificHeadlinesSlogans: cleanText(structureRaw.specificHeadlinesSlogans, 1000),
      specificOffersMessages: cleanText(structureRaw.specificOffersMessages, 1000),
      additionalContentNotes: cleanText(structureRaw.additionalContentNotes, 1200),
    },
    functionality: {
      selectedFeatures: sanitizedFeatures,
      customJourneyDescription: cleanText(
        functionalityRaw.customJourneyDescription,
        2000
      ),
    },
    technical: {
      existingAssets: cleanStringArray(technicalRaw.existingAssets, 15, 80),
      hasExistingWebsite: Boolean(technicalRaw.hasExistingWebsite),
      redesignReasons: cleanText(technicalRaw.redesignReasons, 1200),
      currentProblems: cleanText(technicalRaw.currentProblems, 1200),
      featuresToPreserve: cleanText(technicalRaw.featuresToPreserve, 1000),
      requiresContentMigration: Boolean(technicalRaw.requiresContentMigration),
      requiresSeoMigration: Boolean(technicalRaw.requiresSeoMigration),
      technicalNotes: cleanText(technicalRaw.technicalNotes, 1000),
    },
    commercial: {
      preferredLaunchDate: cleanText(commercialRaw.preferredLaunchDate, 40),
      urgency: cleanText(commercialRaw.urgency, 80),
      budgetRange: cleanText(commercialRaw.budgetRange, 120) || "Discuss With Your Team",
      isDecisionMaker:
        commercialRaw.isDecisionMaker === "shared" ||
        commercialRaw.isDecisionMaker === "no"
          ? commercialRaw.isDecisionMaker
          : "yes",
      otherStakeholdersInvolved: cleanText(
        commercialRaw.otherStakeholdersInvolved,
        300
      ),
      interestMaintenance: Boolean(commercialRaw.interestMaintenance),
      interestSeo: Boolean(commercialRaw.interestSeo),
      interestAdditionalDev: Boolean(commercialRaw.interestAdditionalDev),
    },
    finalNotes: {
      successDefinition: cleanText(finalRaw.successDefinition, 1500),
      topThreeExpectations: cleanText(finalRaw.topThreeExpectations, 1200),
      avoidList: cleanText(finalRaw.avoidList, 1000),
      additionalRequirements: cleanText(finalRaw.additionalRequirements, 1500),
      designerNotes: cleanText(finalRaw.designerNotes, 1500),
      privacyAndDemoTermsAccepted: Boolean(finalRaw.privacyAndDemoTermsAccepted),
      marketingConsent: Boolean(finalRaw.marketingConsent),
    },
  };

  const fieldErrors: Record<string, string> = {};

  // URL safety checks apply in both draft & submit modes
  if (brief.company.existingWebsiteUrl && !isSafeHttpUrl(brief.company.existingWebsiteUrl)) {
    fieldErrors["company.existingWebsiteUrl"] =
      "Existing website URL must be a valid public HTTP/HTTPS address.";
  }
  if (
    brief.company.googleBusinessProfileUrl &&
    !isSafeHttpUrl(brief.company.googleBusinessProfileUrl)
  ) {
    fieldErrors["company.googleBusinessProfileUrl"] =
      "Google Business Profile URL must be a valid public HTTP/HTTPS address.";
  }
  for (const ref of brief.references.referenceSites) {
    if (ref.url && !isSafeHttpUrl(ref.url)) {
      fieldErrors["references.referenceSites"] =
        "Reference website URLs must be valid public HTTP/HTTPS addresses.";
      break;
    }
  }

  if (mode === "submit") {
    // Enforce server-side package capabilities against tampered client API requests
    for (const p of brief.packageRequirements.includedPages) {
      if (!isPageTypeSupportedForPackage(normPkg, p.pageId)) {
        fieldErrors["packageRequirements.includedPages"] =
          `Page type "${p.label}" is not included in ${spec.name}.`;
        break;
      }
    }
    if (
      spec.maxIncludedPages !== null &&
      brief.packageRequirements.includedPages.length > spec.maxIncludedPages
    ) {
      fieldErrors["packageRequirements.includedPages"] =
        `${spec.name} includes up to ${spec.maxIncludedPages} website pages (selected ${brief.packageRequirements.includedPages.length}). Extra pages must be recorded separately under additional pages.`;
    }
    for (const fid of brief.packageRequirements.includedFunctionality) {
      if (!isFeatureIncludedInPackage(normPkg, fid)) {
        fieldErrors["packageRequirements.includedFunctionality"] =
          `Functionality "${fid}" is not included in ${spec.name} and cannot be submitted as an included feature.`;
        break;
      }
    }
    for (const styleId of brief.design.preferredStyles) {
      if (!isDesignStyleSupportedForPackage(normPkg, styleId)) {
        fieldErrors["design.preferredStyles"] =
          `Design style "${styleId}" requires a higher package tier than ${spec.name}.`;
        break;
      }
    }
    if (
      brief.design.animationPreference &&
      !isAnimationSupportedForPackage(normPkg, brief.design.animationPreference)
    ) {
      fieldErrors["design.animationPreference"] =
        `Animation level "${brief.design.animationPreference}" is not included in ${spec.name}.`;
    }

    if (brief.contact.fullName.length < 2) {
      fieldErrors["contact.fullName"] = "Please enter your full name.";
    }
    if (!EMAIL_RE.test(brief.contact.businessEmail)) {
      fieldErrors["contact.businessEmail"] =
        "Please enter a valid business email address.";
    }
    if (brief.contact.country.length < 2) {
      fieldErrors["contact.country"] = "Please select or enter your country.";
    }
    if (brief.company.companyName.length < 2) {
      fieldErrors["company.companyName"] = "Please enter your company or brand name.";
    }
    if (brief.company.description.length < 15) {
      fieldErrors["company.description"] =
        "Please share a short description of your business (at least 15 characters).";
    }
    if (
      brief.branding.uploadedAssetIds.length > 0 &&
      !brief.branding.assetOwnershipConfirmed
    ) {
      fieldErrors["branding.assetOwnershipConfirmed"] =
        "Please confirm you have permission to share the uploaded brand assets.";
    }
    if (
      isHealthcareIndustry(brief.company.industry) &&
      !brief.branding.healthcareNoPhiConfirmed
    ) {
      fieldErrors["branding.healthcareNoPhiConfirmed"] =
        "Healthcare businesses must confirm that no identifiable patient records or clinical PHI are included.";
    }
    if (!brief.finalNotes.privacyAndDemoTermsAccepted) {
      fieldErrors["finalNotes.privacyAndDemoTermsAccepted"] =
        "Please acknowledge the privacy policy and free personalised demo terms before submitting.";
    }
  } else {
    // Draft save only requires a valid email if provided
    if (
      brief.contact.businessEmail &&
      !EMAIL_RE.test(brief.contact.businessEmail)
    ) {
      fieldErrors["contact.businessEmail"] =
        "Please enter a valid business email address to save your draft.";
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    const isCapabilityViolation = Boolean(
      fieldErrors["packageRequirements.includedPages"] ||
        fieldErrors["packageRequirements.includedFunctionality"] ||
        fieldErrors["design.preferredStyles"] ||
        fieldErrors["design.animationPreference"]
    );
    return {
      ok: false,
      code: isCapabilityViolation
        ? "PACKAGE_CAPABILITY_VIOLATION"
        : "VALIDATION_ERROR",
      fieldErrors,
      error: Object.values(fieldErrors)[0] || "Please review the highlighted fields.",
    };
  }

  return { ok: true, brief };
}

export function sanitizeFeedbackPayload(raw: unknown): DemoFeedbackPayload {
  const input = (raw && typeof raw === "object" ? raw : {}) as Partial<DemoFeedbackPayload>;
  return {
    overallFeedback: cleanText(input.overallFeedback, 2000),
    colorChanges: cleanText(input.colorChanges, 1000),
    typographyChanges: cleanText(input.typographyChanges, 1000),
    layoutChanges: cleanText(input.layoutChanges, 1000),
    homepageSectionChanges: cleanText(input.homepageSectionChanges, 1200),
    imageChanges: cleanText(input.imageChanges, 1000),
    contentChanges: cleanText(input.contentChanges, 1200),
    animationChanges: cleanText(input.animationChanges, 1000),
    functionalityChanges: cleanText(input.functionalityChanges, 1200),
    mobileExperienceChanges: cleanText(input.mobileExperienceChanges, 1000),
    additionalComments: cleanText(input.additionalComments, 1500),
    attachmentAssetIds: cleanStringArray(input.attachmentAssetIds, 8, 80),
  };
}

export function isValidDemoStatus(status: string): status is DemoRequestStatus {
  return (DEMO_REQUEST_STATUSES as string[]).includes(status);
}

export function isValidAssetCategory(category: string): category is DemoAssetCategory {
  return [
    "company_logo",
    "alternate_logo",
    "brand_guidelines",
    "company_photo",
    "product_photo",
    "service_photo",
    "founder_photo",
    "team_photo",
    "office_photo",
    "portfolio_image",
    "marketing_brochure",
    "company_profile",
    "approved_testimonial",
    "promotional_video",
    "reference_screenshot",
    "feedback_screenshot",
  ].includes(category);
}
