/**
 * TeraNova Infotech — Free Personalised Homepage Demo & Client Conversion System
 * Authoritative shared types, constants, lifecycle states, and industry presets.
 */

export type DemoPackageChoiceId =
  | "business-launch"
  | "business-accelerator"
  | "digital-transformation"
  | "not-sure";

export type DemoRequestStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "awaiting_information"
  | "qualified"
  | "demo_in_development"
  | "demo_ready"
  | "demo_shared"
  | "demo_viewed"
  | "changes_requested"
  | "revision_in_progress"
  | "demo_approved"
  | "quotation_issued"
  | "quotation_accepted"
  | "deposit_pending"
  | "deposit_paid"
  | "development_started"
  | "converted"
  | "declined"
  | "cancelled"
  | "archived";

export const DEMO_REQUEST_STATUSES: DemoRequestStatus[] = [
  "draft",
  "submitted",
  "under_review",
  "awaiting_information",
  "qualified",
  "demo_in_development",
  "demo_ready",
  "demo_shared",
  "demo_viewed",
  "changes_requested",
  "revision_in_progress",
  "demo_approved",
  "quotation_issued",
  "quotation_accepted",
  "deposit_pending",
  "deposit_paid",
  "development_started",
  "converted",
  "declined",
  "cancelled",
  "archived",
];

export const DEMO_STATUS_LABELS: Record<DemoRequestStatus, string> = {
  draft: "Draft",
  submitted: "Submitted",
  under_review: "Under Review",
  awaiting_information: "Awaiting Information",
  qualified: "Qualified",
  demo_in_development: "Demo In Development",
  demo_ready: "Demo Ready",
  demo_shared: "Demo Shared",
  demo_viewed: "Demo Viewed",
  changes_requested: "Changes Requested",
  revision_in_progress: "Revision In Progress",
  demo_approved: "Demo Approved",
  quotation_issued: "Quotation Issued",
  quotation_accepted: "Quotation Accepted",
  deposit_pending: "Deposit Pending",
  deposit_paid: "Deposit Paid",
  development_started: "Development Started",
  converted: "Converted",
  declined: "Declined",
  cancelled: "Cancelled",
  archived: "Archived",
};

export type DemoPriority = "low" | "normal" | "high" | "urgent";

export type DemoAssetCategory =
  | "company_logo"
  | "alternate_logo"
  | "brand_guidelines"
  | "company_photo"
  | "product_photo"
  | "service_photo"
  | "founder_photo"
  | "team_photo"
  | "office_photo"
  | "portfolio_image"
  | "marketing_brochure"
  | "company_profile"
  | "approved_testimonial"
  | "promotional_video"
  | "reference_screenshot"
  | "feedback_screenshot";

export const DEMO_ASSET_CATEGORY_LABELS: Record<DemoAssetCategory, string> = {
  company_logo: "Company Logo",
  alternate_logo: "Alternate Logo Version",
  brand_guidelines: "Brand Guidelines (PDF/Doc)",
  company_photo: "Company Photograph",
  product_photo: "Product Photograph",
  service_photo: "Service Photograph",
  founder_photo: "Founder Photograph",
  team_photo: "Team Photograph",
  office_photo: "Office / Facility Photograph",
  portfolio_image: "Portfolio Image",
  marketing_brochure: "Marketing Brochure",
  company_profile: "Company Profile Document",
  approved_testimonial: "Approved Testimonial Proof",
  promotional_video: "Promotional Video",
  reference_screenshot: "Reference / Inspiration Screenshot",
  feedback_screenshot: "Feedback Annotated Screenshot",
};

export type DemoIndustryId =
  | "healthcare"
  | "dental"
  | "physiotherapy"
  | "real-estate"
  | "construction"
  | "hospitality"
  | "legal"
  | "professional-services"
  | "retail"
  | "manufacturing"
  | "education"
  | "fitness"
  | "technology"
  | "other";

export const DEMO_INDUSTRIES: {
  id: DemoIndustryId;
  label: string;
  isHealthcare: boolean;
  recommendedSections: string[];
  industryQuestions: { key: string; label: string; placeholder: string }[];
}[] = [
  {
    id: "healthcare",
    label: "Healthcare & Medical Clinics",
    isHealthcare: true,
    recommendedSections: [
      "hero-banner",
      "services",
      "why-choose-us",
      "team-introduction",
      "awards-certifications",
      "client-testimonials",
      "appointment-booking",
      "faq",
      "google-maps",
      "final-cta",
      "footer",
    ],
    industryQuestions: [
      {
        key: "specialties",
        label: "Clinical Specialties & Departments",
        placeholder: "e.g., Dermatology, Orthopedics, Diagnostics, General Practice",
      },
      {
        key: "bookingWorkflow",
        label: "Patient Booking & Triage Preference",
        placeholder: "e.g., Online slot request, WhatsApp triage, clinic reception callback",
      },
      {
        key: "accreditations",
        label: "Accreditations / Medical Registrations (Non-Patient Data)",
        placeholder: "e.g., CQC, NABH, JCI, Board-certified practitioners",
      },
    ],
  },
  {
    id: "dental",
    label: "Dental Practice & Orthodontics",
    isHealthcare: true,
    recommendedSections: [
      "hero-banner",
      "services",
      "why-choose-us",
      "founder-introduction",
      "team-introduction",
      "gallery",
      "client-testimonials",
      "appointment-booking",
      "faq",
      "google-maps",
      "final-cta",
      "footer",
    ],
    industryQuestions: [
      {
        key: "coreTreatments",
        label: "Flagship Dental Treatments",
        placeholder: "e.g., Invisalign, Dental Implants, Veneers, Emergency Dentistry",
      },
      {
        key: "insurancePlans",
        label: "Insurance / Payment Plan Options",
        placeholder: "e.g., 0% finance available, major dental plans accepted",
      },
    ],
  },
  {
    id: "physiotherapy",
    label: "Physiotherapy & Rehabilitation",
    isHealthcare: true,
    recommendedSections: [
      "hero-banner",
      "services",
      "process-methodology",
      "founder-introduction",
      "client-testimonials",
      "appointment-booking",
      "faq",
      "google-maps",
      "final-cta",
      "footer",
    ],
    industryQuestions: [
      {
        key: "rehabFocus",
        label: "Primary Rehabilitation Areas",
        placeholder: "e.g., Sports injury rehab, post-op recovery, spine & posture care",
      },
      {
        key: "deliveryMode",
        label: "Clinic vs Home-Visit vs Tele-Rehab",
        placeholder: "e.g., In-clinic assessments + home exercise programs",
      },
    ],
  },
  {
    id: "real-estate",
    label: "Real Estate & Property Development",
    isHealthcare: false,
    recommendedSections: [
      "hero-banner",
      "portfolio",
      "services",
      "business-statistics",
      "why-choose-us",
      "client-testimonials",
      "lead-generation-form",
      "google-maps",
      "final-cta",
      "footer",
    ],
    industryQuestions: [
      {
        key: "propertyTypes",
        label: "Property Segments",
        placeholder: "e.g., Luxury residential, commercial leasing, off-plan developments",
      },
      {
        key: "listingNeeds",
        label: "Listing Search / Filter Needs",
        placeholder: "e.g., Filter by neighborhood, bedrooms, price range, viewing request",
      },
    ],
  },
  {
    id: "construction",
    label: "Construction, Architecture & Home Services",
    isHealthcare: false,
    recommendedSections: [
      "hero-banner",
      "services",
      "portfolio",
      "process-methodology",
      "awards-certifications",
      "client-testimonials",
      "lead-generation-form",
      "faq",
      "final-cta",
      "footer",
    ],
    industryQuestions: [
      {
        key: "projectScale",
        label: "Typical Project Scale & Licenses",
        placeholder: "e.g., Commercial fit-outs, custom builds, licensed & bonded contractors",
      },
      {
        key: "quoteProcess",
        label: "Site Estimate / Survey Workflow",
        placeholder: "e.g., Request free site survey, upload blueprints for estimate",
      },
    ],
  },
  {
    id: "hospitality",
    label: "Hospitality, Hotels & Dining",
    isHealthcare: false,
    recommendedSections: [
      "hero-banner",
      "about-company",
      "gallery",
      "services",
      "video-introduction",
      "client-testimonials",
      "appointment-booking",
      "google-maps",
      "final-cta",
      "footer",
    ],
    industryQuestions: [
      {
        key: "bookingEngine",
        label: "Reservation / Booking Channel",
        placeholder: "e.g., Direct table/room booking, OpenTable, Cloudbeds, WhatsApp concierge",
      },
      {
        key: "signatureExperience",
        label: "Signature Guest Experience",
        placeholder: "e.g., Boutique coastal suites, chef's tasting menu, private events",
      },
    ],
  },
  {
    id: "legal",
    label: "Legal & Law Firms",
    isHealthcare: false,
    recommendedSections: [
      "hero-banner",
      "services",
      "why-choose-us",
      "team-introduction",
      "case-studies",
      "awards-certifications",
      "faq",
      "lead-generation-form",
      "final-cta",
      "footer",
    ],
    industryQuestions: [
      {
        key: "practiceAreas",
        label: "Practice Areas",
        placeholder: "e.g., Corporate M&A, Commercial Litigation, Immigration, Estate Law",
      },
      {
        key: "jurisdictions",
        label: "Bar Admissions / Jurisdictions",
        placeholder: "e.g., England & Wales, New York, California, DIFC",
      },
    ],
  },
  {
    id: "professional-services",
    label: "Consulting, Finance & Professional Services",
    isHealthcare: false,
    recommendedSections: [
      "hero-banner",
      "services",
      "case-studies",
      "process-methodology",
      "client-logos",
      "founder-introduction",
      "client-testimonials",
      "lead-generation-form",
      "final-cta",
      "footer",
    ],
    industryQuestions: [
      {
        key: "engagementModel",
        label: "Primary Engagement Model",
        placeholder: "e.g., Advisory retainers, fixed-scope audits, executive coaching",
      },
      {
        key: "buyerPersona",
        label: "Primary Decision Maker",
        placeholder: "e.g., Founders, CFOs, HR Directors, Operations VPs",
      },
    ],
  },
  {
    id: "retail",
    label: "Retail, Luxury & E-Commerce",
    isHealthcare: false,
    recommendedSections: [
      "hero-banner",
      "products",
      "why-choose-us",
      "gallery",
      "client-testimonials",
      "faq",
      "newsletter-signup",
      "final-cta",
      "footer",
    ],
    industryQuestions: [
      {
        key: "skuCount",
        label: "Approximate SKU / Product Count",
        placeholder: "e.g., 15 flagship products, 200+ catalog items, bespoke made-to-order",
      },
      {
        key: "fulfillmentRegions",
        label: "Shipping & Fulfillment Regions",
        placeholder: "e.g., Domestic next-day, EU/UK/US international shipping",
      },
    ],
  },
  {
    id: "manufacturing",
    label: "Manufacturing & Industrial B2B",
    isHealthcare: false,
    recommendedSections: [
      "hero-banner",
      "products",
      "about-company",
      "process-methodology",
      "awards-certifications",
      "business-statistics",
      "lead-generation-form",
      "contact-information",
      "final-cta",
      "footer",
    ],
    industryQuestions: [
      {
        key: "certifications",
        label: "ISO / Quality / Export Certifications",
        placeholder: "e.g., ISO 9001:2015, CE Marking, RoHS, AS9100",
      },
      {
        key: "rfqRequirements",
        label: "RFQ / Spec Sheet Download Needs",
        placeholder: "e.g., Downloadable datasheets, bulk MOQ inquiry form",
      },
    ],
  },
  {
    id: "education",
    label: "Education, Coaching & EdTech",
    isHealthcare: false,
    recommendedSections: [
      "hero-banner",
      "services",
      "why-choose-us",
      "process-methodology",
      "client-testimonials",
      "pricing-packages",
      "faq",
      "lead-generation-form",
      "final-cta",
      "footer",
    ],
    industryQuestions: [
      {
        key: "programFormat",
        label: "Program / Course Format",
        placeholder: "e.g., Cohort-based workshops, self-paced LMS, 1:1 executive tutoring",
      },
      {
        key: "enrollmentFlow",
        label: "Enrollment / Admissions Flow",
        placeholder: "e.g., Application form, prospectus download, open day registration",
      },
    ],
  },
  {
    id: "fitness",
    label: "Fitness, Wellness & Sports Studios",
    isHealthcare: false,
    recommendedSections: [
      "hero-banner",
      "services",
      "team-introduction",
      "pricing-packages",
      "gallery",
      "client-testimonials",
      "appointment-booking",
      "google-maps",
      "final-cta",
      "footer",
    ],
    industryQuestions: [
      {
        key: "membershipTypes",
        label: "Membership / Trial Offers",
        placeholder: "e.g., 7-day trial pass, personal training packages, class packs",
      },
      {
        key: "schedulingTool",
        label: "Class Booking Software (if any)",
        placeholder: "e.g., Mindbody, Glofox, Calendly, custom inquiry form",
      },
    ],
  },
  {
    id: "technology",
    label: "Technology, SaaS & Startups",
    isHealthcare: false,
    recommendedSections: [
      "hero-banner",
      "products",
      "process-methodology",
      "client-logos",
      "case-studies",
      "pricing-packages",
      "faq",
      "final-cta",
      "footer",
    ],
    industryQuestions: [
      {
        key: "productStage",
        label: "Product Stage & Demo Motion",
        placeholder: "e.g., Seed-stage SaaS, book a live demo, waitlist, self-serve trial",
      },
      {
        key: "integrations",
        label: "Key Ecosystem Integrations to Highlight",
        placeholder: "e.g., Slack, HubSpot, Salesforce, REST API, SOC2 readiness",
      },
    ],
  },
  {
    id: "other",
    label: "Other Commercial Business",
    isHealthcare: false,
    recommendedSections: [
      "hero-banner",
      "about-company",
      "services",
      "why-choose-us",
      "client-testimonials",
      "process-methodology",
      "faq",
      "lead-generation-form",
      "final-cta",
      "footer",
    ],
    industryQuestions: [
      {
        key: "customIndustryNote",
        label: "Describe Your Niche or Regulatory Environment",
        placeholder: "Any sector-specific standards or buying triggers our designers should reflect",
      },
    ],
  },
];

export const BRAND_PERSONALITY_OPTIONS = [
  "Luxury",
  "Professional",
  "Corporate",
  "Modern",
  "Friendly",
  "Minimalist",
  "Innovative",
  "Bold",
  "Trustworthy",
  "Futuristic",
  "Traditional",
  "Elegant",
] as const;

export const DESIGN_STYLE_CARDS = [
  {
    id: "premium-luxurious",
    label: "Premium and luxurious",
    palette: ["#05070D", "#D4AF37", "#F5F7FF"],
    tagline: "Editorial authority, gilded accents, bespoke spacing",
  },
  {
    id: "modern-corporate",
    label: "Modern corporate",
    palette: ["#0F172A", "#2563EB", "#F8FAFC"],
    tagline: "Executive precision, trust-first enterprise clarity",
  },
  {
    id: "minimalist-clean",
    label: "Minimalist and clean",
    palette: ["#FFFFFF", "#111827", "#E5E7EB"],
    tagline: "Crisp whitespace, Swiss grids, distraction-free conversion",
  },
  {
    id: "futuristic-tech",
    label: "Futuristic technology",
    palette: ["#040816", "#38BDF8", "#A855F7"],
    tagline: "High-tech depth, glowing telemetry, next-gen positioning",
  },
  {
    id: "cinematic-storytelling",
    label: "Cinematic storytelling",
    palette: ["#09090B", "#EAB308", "#D4D4D8"],
    tagline: "Scroll chapters, full-bleed visuals, atmospheric pacing",
  },
  {
    id: "interactive-3d",
    label: "Interactive 3D",
    palette: ["#070B19", "#F59E0B", "#22D3EE"],
    tagline: "Spatial depth, tactile 3D focal points, memorable polish",
  },
  {
    id: "bold-creative",
    label: "Bold and creative",
    palette: ["#18181B", "#F97316", "#FDE047"],
    tagline: "High-contrast typography, expressive layouts, standout energy",
  },
  {
    id: "elegant-sophisticated",
    label: "Elegant and sophisticated",
    palette: ["#1C1917", "#C29B61", "#FAF7F2"],
    tagline: "Refined serifs, understated luxury, timeless balance",
  },
  {
    id: "friendly-approachable",
    label: "Friendly and approachable",
    palette: ["#FFFBEB", "#0D9488", "#1E293B"],
    tagline: "Warm hospitality, welcoming tone, human-centered clarity",
  },
  {
    id: "dark-luxury",
    label: "Dark luxury",
    palette: ["#030407", "#FFD36A", "#94A3B8"],
    tagline: "Obsidian surfaces, subtle metallic light, prestige finish",
  },
  {
    id: "light-professional",
    label: "Light and professional",
    palette: ["#F8FAFC", "#0F766E", "#0F172A"],
    tagline: "Bright clarity, clinical/advisory confidence, crisp readability",
  },
  {
    id: "editorial-artistic",
    label: "Editorial and artistic",
    palette: ["#FAF8F5", "#7C2D12", "#292524"],
    tagline: "Magazine pacing, curated imagery, gallery sensibility",
  },
] as const;

export const ANIMATION_PREFERENCE_OPTIONS = [
  "Minimal animations",
  "Smooth professional animations",
  "Advanced scroll animations",
  "Cinematic transitions",
  "Interactive 3D elements",
  "Recommend the best option",
] as const;

export const HOMEPAGE_SECTION_CATALOG = [
  { id: "hero-banner", label: "Hero banner", group: "Core" },
  { id: "about-company", label: "About the company", group: "Story" },
  { id: "mission-vision", label: "Mission and vision", group: "Story" },
  { id: "products", label: "Products", group: "Offerings" },
  { id: "services", label: "Services", group: "Offerings" },
  { id: "why-choose-us", label: "Why choose us", group: "Trust" },
  { id: "business-statistics", label: "Business statistics", group: "Trust" },
  { id: "founder-introduction", label: "Founder introduction", group: "Team" },
  { id: "team-introduction", label: "Team introduction", group: "Team" },
  { id: "portfolio", label: "Portfolio", group: "Proof" },
  { id: "case-studies", label: "Case studies", group: "Proof" },
  { id: "client-testimonials", label: "Client testimonials", group: "Proof" },
  { id: "client-logos", label: "Client logos", group: "Proof" },
  { id: "awards-certifications", label: "Awards and certifications", group: "Trust" },
  { id: "pricing-packages", label: "Pricing and packages", group: "Conversion" },
  { id: "process-methodology", label: "Process and methodology", group: "Trust" },
  { id: "faq", label: "Frequently asked questions", group: "Conversion" },
  { id: "gallery", label: "Gallery", group: "Visuals" },
  { id: "video-introduction", label: "Video introduction", group: "Visuals" },
  { id: "appointment-booking", label: "Appointment booking", group: "Conversion" },
  { id: "lead-generation-form", label: "Lead generation form", group: "Conversion" },
  { id: "contact-information", label: "Contact information", group: "Conversion" },
  { id: "google-maps", label: "Google Maps", group: "Location" },
  { id: "social-media-links", label: "Social media links", group: "Engagement" },
  { id: "newsletter-signup", label: "Newsletter signup", group: "Engagement" },
  { id: "final-cta", label: "Final call to action", group: "Conversion" },
  { id: "footer", label: "Footer", group: "Core" },
] as const;

export const FUNCTIONALITY_CATALOG = [
  { id: "contact-forms", label: "Contact forms", illustrativeInDemo: true },
  { id: "whatsapp-integration", label: "WhatsApp integration", illustrativeInDemo: true },
  { id: "click-to-call", label: "Click-to-call", illustrativeInDemo: true },
  { id: "appointment-booking", label: "Appointment booking", illustrativeInDemo: true },
  { id: "online-payments", label: "Online payments", illustrativeInDemo: true },
  { id: "product-catalogue", label: "Product catalogue", illustrativeInDemo: true },
  { id: "ecommerce", label: "E-commerce", illustrativeInDemo: true },
  { id: "customer-login", label: "Customer login", illustrativeInDemo: true },
  { id: "customer-dashboard", label: "Customer dashboard", illustrativeInDemo: true },
  { id: "admin-dashboard", label: "Admin dashboard", illustrativeInDemo: true },
  { id: "online-chat", label: "Online chat", illustrativeInDemo: true },
  { id: "ai-chatbot", label: "AI chatbot", illustrativeInDemo: true },
  { id: "crm-integration", label: "CRM integration", illustrativeInDemo: true },
  { id: "newsletter-integration", label: "Newsletter integration", illustrativeInDemo: true },
  { id: "google-maps", label: "Google Maps", illustrativeInDemo: true },
  { id: "multi-language", label: "Multi-language support", illustrativeInDemo: true },
  { id: "multi-currency", label: "Multi-currency support", illustrativeInDemo: true },
  { id: "blog-management", label: "Blog management", illustrativeInDemo: true },
  { id: "search-functionality", label: "Search functionality", illustrativeInDemo: true },
  { id: "advanced-filters", label: "Advanced filters", illustrativeInDemo: true },
  { id: "membership-system", label: "Membership system", illustrativeInDemo: true },
  { id: "file-uploads", label: "File uploads", illustrativeInDemo: true },
  { id: "lead-management", label: "Lead management", illustrativeInDemo: true },
  { id: "analytics", label: "Analytics", illustrativeInDemo: false },
  { id: "seo-optimisation", label: "SEO optimisation", illustrativeInDemo: false },
  { id: "third-party-apis", label: "Third-party API integrations", illustrativeInDemo: true },
  { id: "custom-functionality", label: "Custom functionality", illustrativeInDemo: true },
] as const;

export const BUSINESS_GOALS_OPTIONS = [
  "Generate more enquiries",
  "Increase phone calls",
  "Increase appointment bookings",
  "Sell products online",
  "Build brand credibility",
  "Attract international customers",
  "Showcase a portfolio",
  "Generate qualified leads",
  "Improve search engine visibility",
  "Recruit employees",
  "Attract investors",
  "Modernise an existing website",
] as const;

export const TIMELINE_OPTIONS = [
  "As soon as possible",
  "Within 2–4 weeks",
  "Within 1–2 months",
  "Within 3 months",
  "Flexible",
  "Currently exploring options",
] as const;

export const EXISTING_TECH_ITEMS = [
  "Domain name",
  "Hosting",
  "Existing website",
  "Business email",
  "Google Analytics",
  "Google Search Console",
  "CRM",
  "Booking software",
  "E-commerce platform",
  "Payment gateway",
  "Existing content management system",
] as const;

import type {
  PackageCapabilityFeatureId,
  WebsitePageTypeId,
} from "@/config/package-capabilities";

export interface DemoProductServiceItem {
  id: string;
  name: string;
  shortDescription: string;
  detailedDescription: string;
  targetCustomer: string;
  keyBenefits: string;
  pricingDisplay: string;
  supportingImageAssetId?: string;
  priority: "high" | "medium" | "standard";
  desiredCta: string;
}

export interface DemoReferenceSiteItem {
  id: string;
  url: string;
  likes: string;
  dislikes: string;
  preferredSections: string;
  preferredAnimations: string;
  preferredColors: string;
  preferredFunctionality: string;
}

export interface DemoFeatureSelection {
  id: string;
  label: string;
  priority: "essential" | "preferred" | "future";
}

export interface DemoSelectedWebsitePage {
  pageId: WebsitePageTypeId;
  label: string;
  customName?: string;
}

export interface DemoAdditionalRequestedPage {
  pageId: WebsitePageTypeId;
  label: string;
  customName?: string;
  classification: "optional_paid_addon" | "requires_upgrade" | "custom_quote";
  reason: string;
}

export interface DemoAdditionalRequestedFeature {
  featureId: string;
  label: string;
  classification: "optional_paid_addon" | "requires_upgrade" | "custom_quote";
  reason: string;
}

export interface DemoPackageRequirements {
  includedPages: DemoSelectedWebsitePage[];
  additionalPages: DemoAdditionalRequestedPage[];
  includedFunctionality: PackageCapabilityFeatureId[];
  additionalFunctionalityRequest: string;
  additionalRequestedFeatures: DemoAdditionalRequestedFeature[];
  customSoftwareAndIntegrations: string;
}

export interface DemoUploadedAssetSummary {
  assetId: string;
  category: DemoAssetCategory;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  scanStatus: "pending" | "clean" | "quarantined";
  createdAt: string;
}

export interface DemoProjectBrief {
  // Package & Regional Context
  selectedPackageId: DemoPackageChoiceId;
  countryCode: string;

  // Authoritative Package-Aware Website Requirements (Step 2)
  packageRequirements: DemoPackageRequirements;

  // Step 1 — Contact Information
  contact: {
    fullName: string;
    businessEmail: string;
    phoneDialCode: string;
    phoneNumber: string;
    whatsappNumber: string;
    designation: string;
    preferredChannel: "email" | "phone" | "whatsapp" | "video_call";
    country: string;
    city: string;
    timeZone: string;
    preferredLanguage: string;
    preferredContactTime: string;
    whatsappConsent: boolean;
    promotionalConsent: boolean;
  };

  // Step 2 — About Your Company
  company: {
    companyName: string;
    tagline: string;
    industry: DemoIndustryId;
    businessCategory: string;
    description: string;
    isNewBusiness: boolean;
    yearEstablished: string;
    companySize: string;
    numberOfLocations: string;
    businessAddress: string;
    existingWebsiteUrl: string;
    socialProfiles: string;
    googleBusinessProfileUrl: string;
    geographicServiceAreas: string;
    mission: string;
    vision: string;
    coreValues: string;
    majorAchievements: string;
    awardsAndCertifications: string;
    uniqueSellingPropositions: string;
    industrySpecificAnswers: Record<string, string>;
  };

  // Step 3 — Products & Services
  offerings: {
    items: DemoProductServiceItem[];
    homepagePriorityServices: string;
    topRevenueOfferings: string;
    competitorDifferentiator: string;
    specialOffersToHighlight: string;
  };

  // Step 4 — Target Audience & Business Objectives
  audience: {
    idealCustomer: string;
    demographics: string;
    businessModel: "B2B" | "B2C" | "Both";
    targetLocations: string;
    customerProblems: string;
    customerExpectations: string;
    whyCustomersChooseUs: string;
    primaryObjective: string;
    secondaryObjectives: string[];
    singleMostImportantAction: string;
  };

  // Step 5 — Brand Identity & Asset Uploads
  branding: {
    logoStatus:
      | "have_logo"
      | "need_new_logo"
      | "no_guidelines"
      | "recommend_identity";
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    preferredTypography: string;
    hasBrandGuidelines: boolean;
    brandGuidelinesNotes: string;
    brandPersonalities: string[];
    assetOwnershipConfirmed: boolean;
    healthcareNoPhiConfirmed: boolean;
    uploadedAssetIds: string[];
  };

  // Step 6 — Website Design Expectations
  design: {
    preferredStyles: string[];
    preferredTheme: string;
    colorMode: "light" | "dark" | "both";
    preferredColorScheme: string;
    preferredLayout: string;
    animationPreference: string;
    photographyPreference: string;
    typographyPreference: string;
    visualAtmosphere: string;
    mobileExpectations: string;
    lookAndFeelDescription: string;
  };

  // Step 7 — Reference Websites & Competitors
  references: {
    referenceSites: DemoReferenceSiteItem[];
    competitorWebsites: string;
    admiredWebsitesNotes: string;
    outperformCompetitorsNotes: string;
    thingsToAvoid: string;
  };

  // Step 8 — Homepage Structure & Content
  structure: {
    selectedSections: string[];
    contentReadiness:
      | "provide_all"
      | "have_some"
      | "use_existing_website"
      | "help_prepare_content";
    specificHeadlinesSlogans: string;
    specificOffersMessages: string;
    additionalContentNotes: string;
  };

  // Step 9 — Website Functionality Requirements
  functionality: {
    selectedFeatures: DemoFeatureSelection[];
    customJourneyDescription: string;
  };

  // Step 10 — Existing Website & Technical Requirements
  technical: {
    existingAssets: string[];
    hasExistingWebsite: boolean;
    redesignReasons: string;
    currentProblems: string;
    featuresToPreserve: string;
    requiresContentMigration: boolean;
    requiresSeoMigration: boolean;
    technicalNotes: string;
  };

  // Step 11 — Project Timeline & Commercial Qualification
  commercial: {
    preferredLaunchDate: string;
    urgency: string;
    budgetRange: string;
    isDecisionMaker: "yes" | "shared" | "no";
    otherStakeholdersInvolved: string;
    interestMaintenance: boolean;
    interestSeo: boolean;
    interestAdditionalDev: boolean;
  };

  // Step 12 — Final Expectations & Consent
  finalNotes: {
    successDefinition: string;
    topThreeExpectations: string;
    avoidList: string;
    additionalRequirements: string;
    designerNotes: string;
    privacyAndDemoTermsAccepted: boolean;
    marketingConsent: boolean;
  };
}

export interface DemoFeedbackPayload {
  overallFeedback: string;
  colorChanges: string;
  typographyChanges: string;
  layoutChanges: string;
  homepageSectionChanges: string;
  imageChanges: string;
  contentChanges: string;
  animationChanges: string;
  functionalityChanges: string;
  mobileExperienceChanges: string;
  additionalComments: string;
  attachmentAssetIds?: string[];
}

export interface DemoCommercialPolicy {
  maxFreeRevisions: number;
  reviewLinkDefaultDays: number;
  turnaroundNotice: string;
  aiBriefEnhancementEnabled: boolean;
}

export function getDemoCommercialPolicy(): DemoCommercialPolicy {
  const maxRevisionsRaw = Number(process.env.DEMO_MAX_FREE_REVISIONS || 1);
  const reviewDaysRaw = Number(process.env.DEMO_REVIEW_LINK_DAYS || 14);
  return {
    maxFreeRevisions: Number.isFinite(maxRevisionsRaw)
      ? Math.max(0, Math.min(5, Math.floor(maxRevisionsRaw)))
      : 1,
    reviewLinkDefaultDays: Number.isFinite(reviewDaysRaw)
      ? Math.max(3, Math.min(60, Math.floor(reviewDaysRaw)))
      : 14,
    turnaroundNotice:
      process.env.DEMO_TURNAROUND_NOTICE?.trim() ||
      "Prepared after project qualification based on studio queue and scope complexity — we confirm your exact review date by email rather than making unverified turnaround promises.",
    aiBriefEnhancementEnabled: process.env.DEMO_BRIEF_AI_ENHANCEMENT === "1",
  };
}
