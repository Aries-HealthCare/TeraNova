export interface MarketFaq {
  question: string;
  answer: string;
}

export interface GlobalMarket {
  id: string;
  slug: string;
  shortLabel: string;
  name: string;
  countryCode: string;
  hreflang: string;
  primaryLanguage: string;
  spellingVariant: "US" | "GB";
  currencyCode: string;
  region: string;
  priorityTier: "Priority Market" | "International Market";
  lat: number;
  lng: number;
  timezone: string;
  overlapWindow: string;
  currencyHint: string;
  keyCities: string[];
  complianceNote: string;
  focus: string;
  businessProblems: string[];
  heroHeadline: string;
  leadHook: string;
  seoTitle: string;
  seoDescription: string;
  whatsappPrefill: string;
  topServices: string[];
  recommendedServiceSlugs: string[];
  recommendedIndustrySlugs: string[];
  lastModified: string;
  faqs: MarketFaq[];
}

export interface SecondaryMarketCoverage {
  name: string;
  countryCode: string;
  region: string;
  tier: "Secondary Market" | "Additional Market";
  currencyCode: string;
  timezone: string;
  primaryFocus: string;
}

/**
 * 13 Researched Dedicated Country Landing Pages:
 * - 12 Priority International Markets (USA, UK, Canada, Australia, UAE, Singapore,
 *   New Zealand, Ireland, Switzerland, Netherlands, Germany, Saudi Arabia)
 * - Plus India (Home Engineering Hub & Export B2B Market)
 *
 * Every hreflang uses `en-<REGION>` because all current content is written in English.
 * Never assign non-English hreflang codes (e.g. `de-DE`, `ar-SA`) until native translations exist.
 */
export const globalMarkets: GlobalMarket[] = [
  {
    id: "usa",
    slug: "usa",
    shortLabel: "USA",
    name: "United States",
    countryCode: "US",
    hreflang: "en-US",
    primaryLanguage: "English (US)",
    spellingVariant: "US",
    currencyCode: "USD",
    region: "North America · Priority Market",
    priorityTier: "Priority Market",
    lat: 39.8,
    lng: -98.5,
    timezone: "EST / CST / PST",
    overlapWindow:
      "US East & Central morning overlap plus overnight sprint milestones ready by 09:00 EST",
    currencyHint:
      "Direct fixed USD billing ($999 / $2,499 / $4,999+) with itemized milestones and zero currency conversion friction",
    keyCities: [
      "New York",
      "Los Angeles",
      "Chicago",
      "Miami",
      "Houston",
      "Dallas",
      "Austin",
      "Seattle",
      "Boston",
      "San Francisco",
      "San Diego",
      "Atlanta",
      "Denver",
    ],
    complianceNote:
      "WCAG 2.1 AA accessibility practices, CCPA-aware consent architecture, high-intent US commercial SEO and edge CDN delivery across US East/West.",
    focus:
      "Home-service operators (roofing, HVAC, dental, medical clinics), B2B SaaS startups, real estate teams and US creative agencies needing senior white-label execution.",
    businessProblems: [
      "Slow WordPress or builder templates losing high-CPC Google Ads and organic leads on mobile.",
      "Local US agency retainers quoting $15,000–$40,000+ with multi-month waits for straightforward custom builds.",
      "Disconnected enquiry forms that fail to qualify leads or route cleanly into HubSpot, Salesforce, Jobber or GoHighLevel.",
    ],
    heroHeadline:
      "Custom Website Development, 3D Web & AI Automation for US Businesses",
    leadHook:
      "Remote-first senior engineering serving growth-focused teams in New York, Austin, Chicago, Miami, San Francisco and nationwide — fixed USD scopes built to convert organic search visitors into qualified enquiries.",
    seoTitle:
      "Custom Website Development, 3D Websites & AI Automation for USA Businesses",
    seoDescription:
      "Remote-first Next.js website development, interactive 3D WebGL experiences, full-stack web applications and AI workflow automation for United States businesses. Fixed USD pricing from $999.",
    whatsappPrefill:
      "Hi TeraNova Infotech, I am reaching out from the USA about a website, 3D experience or AI automation build. Let's discuss scope and timeline.",
    topServices: [
      "High-Converting US Business & Service Websites",
      "Interactive 3D & Three.js Product Showcases",
      "Custom Next.js & Full-Stack SaaS Platforms",
      "AI Lead Qualification & CRM Automation",
      "White-Label Development for US Agencies",
    ],
    recommendedServiceSlugs: [
      "website-development",
      "3d-interactive-websites",
      "ai-solutions",
    ],
    recommendedIndustrySlugs: [
      "roofing-construction",
      "hvac-plumbing",
      "dental-clinics",
      "technology-startups",
    ],
    lastModified: "2026-12-05",
    faqs: [
      {
        question: "How does remote collaboration work across US time zones?",
        answer:
          "We overlap with US East and Central mornings for live reviews when needed, and run structured overnight engineering sprints so feedback shared at 5:00 PM EST is ready on a live preview link by 9:00 AM EST the next morning.",
      },
      {
        question: "Are all packages quoted and invoiced in USD?",
        answer:
          "Yes. All packages are quoted upfront in US Dollars ($999 Business Launch, $2,499 Business Accelerator, $4,999+ Digital Transformation) with clear milestone billing and zero hidden retainers.",
      },
      {
        question:
          "Can you integrate forms with US CRMs like HubSpot, GoHighLevel, Salesforce or Jobber?",
        answer:
          "Yes. We build validated server-side API endpoints and webhook automation pipelines that capture UTM attribution, qualify enquiries and sync directly into your CRM stack.",
      },
    ],
  },
  {
    id: "uk",
    slug: "uk",
    shortLabel: "UK",
    name: "United Kingdom",
    countryCode: "GB",
    hreflang: "en-GB",
    primaryLanguage: "English (UK)",
    spellingVariant: "GB",
    currencyCode: "GBP",
    region: "Europe · Priority Market",
    priorityTier: "Priority Market",
    lat: 51.5,
    lng: -0.12,
    timezone: "GMT / BST",
    overlapWindow:
      "Full UK morning and early afternoon overlap (08:30 – 15:30 GMT/BST) for same-day written updates",
    currencyHint:
      "UK GBP packages (£799 / £1,799 / £3,999+ GBP) with transparent milestone schedules and zero upfront payment for concept review",
    keyCities: [
      "London",
      "Manchester",
      "Birmingham",
      "Liverpool",
      "Leeds",
      "Bristol",
      "Edinburgh",
      "Glasgow",
    ],
    complianceNote:
      "UK GDPR and PECR consent-first analytics and enquiry forms, WCAG 2.1 AA accessibility standards and fast UK/European edge delivery.",
    focus:
      "Private healthcare & cosmetic dental practices, interior architecture studios, B2B consultancies, SaaS founders and UK digital agencies seeking bespoke white-label engineering.",
    businessProblems: [
      "Outdated brochure sites that fail to reflect the calibre of private clinics, studios and specialist UK organisations.",
      "High London agency day rates slowing down website redesigns, Next.js migrations and bespoke interactive prototypes.",
      "Manual email inbox enquiries with no structured qualification, automated acknowledgement or CRM visibility.",
    ],
    heroHeadline:
      "Bespoke Website Development, 3D Web & AI Automation for UK Organisations",
    leadHook:
      "A remote-first international technology studio serving London, Manchester, Birmingham, Edinburgh, Bristol and nationwide UK businesses — combining craft-led design, technical SEO optimisation and clear written delivery.",
    seoTitle:
      "Bespoke Website Development, 3D Web & AI Automation for UK Businesses",
    seoDescription:
      "Remote-first Next.js website development, cinematic 3D web experiences, full-stack software and AI automation for United Kingdom organisations. UK regional GBP packages from £799.",
    whatsappPrefill:
      "Hi TeraNova Infotech, I am reaching out from the UK regarding a bespoke website, 3D experience or AI automation project. Can we review scope and pricing?",
    topServices: [
      "Bespoke UK Commercial & Clinic Websites",
      "Interactive 3D & WebGL Brand Experiences",
      "Next.js & Full-Stack Web Applications",
      "AI Lead Triage & Workflow Automation",
      "White-Label Engineering for UK Agencies",
    ],
    recommendedServiceSlugs: [
      "website-development",
      "3d-interactive-websites",
      "technical-seo-performance",
    ],
    recommendedIndustrySlugs: [
      "healthcare-physiotherapy",
      "dental-clinics",
      "interior-design",
      "professional-services",
    ],
    lastModified: "2026-12-05",
    faqs: [
      {
        question: "Do you work reliably within UK GMT/BST business hours?",
        answer:
          "Yes. Our daily schedule overlaps UK morning and early afternoon hours (08:30–15:30 GMT/BST), with clear written milestone updates, staging preview URLs and optional WhatsApp or email coordination.",
      },
      {
        question:
          "Are websites built with UK GDPR, PECR consent and British spelling?",
        answer:
          "Yes. UK builds ship with opt-in consent controls, privacy-first enquiry architecture, British English copywriting (optimisation, organisation, bespoke) and clean Core Web Vitals.",
      },
      {
        question: "Do you operate a physical office in London?",
        answer:
          "No. TeraNova Infotech is a transparent, remote-first international studio. Working remotely allows us to deliver senior Next.js, 3D and AI engineering without passing city-centre agency overhead onto your budget.",
      },
    ],
  },
  {
    id: "canada",
    slug: "canada",
    shortLabel: "Canada",
    name: "Canada",
    countryCode: "CA",
    hreflang: "en-CA",
    primaryLanguage: "English (CA)",
    spellingVariant: "US",
    currencyCode: "CAD",
    region: "North America · Priority Market",
    priorityTier: "Priority Market",
    lat: 43.65,
    lng: -79.38,
    timezone: "EST / MST / PST",
    overlapWindow:
      "Toronto, Ottawa & Montreal morning overlap plus structured daily async milestones for Vancouver, Calgary & Edmonton",
    currencyHint:
      "Canadian CAD fixed-scope packages (CA$1,399 / CA$3,299 / CA$6,999+ CAD) with itemized deliverables and no surprise retainers",
    keyCities: [
      "Toronto",
      "Vancouver",
      "Calgary",
      "Ottawa",
      "Montreal",
      "Edmonton",
    ],
    complianceNote:
      "PIPEDA-aligned data minimization, CASL-aware consent checkboxes, WCAG 2.1 AA / AODA accessibility practices and North American edge CDN speed.",
    focus:
      "Canadian dental & physiotherapy clinics, roofing & HVAC contractors, real estate brokerages, e-commerce brands and Toronto/Vancouver digital agencies.",
    businessProblems: [
      "Generic agency templates that fail to stand out in competitive Toronto, Vancouver and Calgary local search results.",
      "Accessibility gaps (AODA / WCAG) and sluggish mobile speeds hurting search visibility and enquiry conversion.",
      "Need for bilingual-ready (English/French) architecture without bloated CMS maintenance overhead.",
    ],
    heroHeadline:
      "High-Converting Website Development, 3D Web & AI Automation for Canada",
    leadHook:
      "Remote-first engineering serving ambitious businesses across Toronto, Vancouver, Calgary, Ottawa, Montreal and Edmonton — built for AODA readiness, organic search visibility and consistent lead capture.",
    seoTitle:
      "Website Development, 3D Interactive Websites & AI Automation for Canada",
    seoDescription:
      "TeraNova Infotech delivers custom Next.js websites, interactive 3D WebGL experiences, e-commerce platforms and AI workflow automation remotely for Canadian businesses across Toronto, Vancouver and Calgary.",
    whatsappPrefill:
      "Hi TeraNova Infotech, I am reaching out from Canada regarding a new website, redesign or AI automation project. Could you share availability and scope?",
    topServices: [
      "Custom Service & Clinic Lead Websites",
      "Interactive 3D & Next.js Flagship Builds",
      "Headless E-Commerce & Booking Systems",
      "AI Enquiry Routing & CRM Automation",
      "White-Label Development for Canadian Agencies",
    ],
    recommendedServiceSlugs: [
      "website-development",
      "ecommerce-development",
      "business-automation",
    ],
    recommendedIndustrySlugs: [
      "dental-clinics",
      "hvac-plumbing",
      "real-estate",
      "ecommerce-retail",
    ],
    lastModified: "2026-12-05",
    faqs: [
      {
        question:
          "Do you engineer websites with AODA / WCAG accessibility and PIPEDA-aligned forms?",
        answer:
          "Yes. Every Canadian build implements semantic HTML landmarks, keyboard navigation, accessible contrast ratios, explicit form consent and clean privacy-first data handling.",
      },
      {
        question:
          "Can you architect bilingual English and French routes for Quebec or national Canadian brands?",
        answer:
          "Yes. Next.js App Router supports clean localized route pairs, reciprocal hreflang tags and professionally reviewed French translations whenever required.",
      },
      {
        question: "How are projects billed for Canadian companies?",
        answer:
          "All Canadian packages and custom scopes are clearly quoted in CAD (CA$1,399 Business Launch, CA$3,299 Business Accelerator, CA$6,999+ Digital Transformation) with transparent settlement options and milestone sign-off.",
      },
    ],
  },
  {
    id: "australia",
    slug: "australia",
    shortLabel: "Australia",
    name: "Australia",
    countryCode: "AU",
    hreflang: "en-AU",
    primaryLanguage: "English (AU)",
    spellingVariant: "GB",
    currencyCode: "AUD",
    region: "Oceania · Priority Market",
    priorityTier: "Priority Market",
    lat: -33.86,
    lng: 151.2,
    timezone: "AEST / ACST / AWST",
    overlapWindow:
      "4.5 to 5.5 hours of direct daytime overlap daily across Sydney, Melbourne, Brisbane, Adelaide and Perth",
    currencyHint:
      "Australian AUD fixed scopes (A$1,499 / A$3,499 / A$7,499+ AUD) delivering senior engineering craft without bloated local agency retainers",
    keyCities: [
      "Sydney",
      "Melbourne",
      "Brisbane",
      "Perth",
      "Adelaide",
      "Canberra",
    ],
    complianceNote:
      "Australian Privacy Principles (APP) aligned lead capture, fast Asia-Pacific edge hosting and Australian English optimisation.",
    focus:
      "Allied health & physiotherapy clinics, construction & solar/roofing specialists, property groups, e-commerce brands and boutique agencies across Sydney, Melbourne and Brisbane.",
    businessProblems: [
      "High local Australian agency build costs pricing SMEs out of bespoke Next.js, 3D or custom portal engineering.",
      "Mobile visitors bouncing from slow, image-heavy sites hosted far from APAC edge nodes.",
      "Manual phone-tag booking workflows instead of self-qualifying online quote and appointment funnels.",
    ],
    heroHeadline:
      "Bespoke Website Development, 3D Web & AI Automation for Australia",
    leadHook:
      "Direct daytime collaboration with teams in Sydney, Melbourne, Brisbane, Perth, Adelaide and Canberra — combining fast Asia-Pacific performance, Australian English craft and conversion-led engineering.",
    seoTitle:
      "Website Development, 3D Websites & AI Automation for Australian Businesses",
    seoDescription:
      "Remote-first Next.js websites, interactive 3D web experiences, full-stack software and AI automation engineered for businesses in Sydney, Melbourne, Brisbane and Perth. Australian AUD packages from A$1,499.",
    whatsappPrefill:
      "Hi TeraNova Infotech, I am reaching out from Australia regarding a website, 3D web experience or AI automation build.",
    topServices: [
      "Bespoke Commercial & Allied Health Websites",
      "Interactive 3D & WebGL Showcases",
      "Custom Booking, Quoting & CRM Portals",
      "AI Workflow & Follow-Up Automation",
      "White-Label Engineering for Australian Agencies",
    ],
    recommendedServiceSlugs: [
      "website-development",
      "3d-interactive-websites",
      "full-stack-web-applications",
    ],
    recommendedIndustrySlugs: [
      "healthcare-physiotherapy",
      "roofing-construction",
      "real-estate",
      "hospitality-travel",
    ],
    lastModified: "2026-12-05",
    faqs: [
      {
        question: "How much business-day overlap do you have with Sydney and Melbourne?",
        answer:
          "We share 4.5 to 5.5 core working hours daily with AEST/AEDT (and even more with Perth AWST), allowing fast same-day written feedback, staging reviews and WhatsApp coordination.",
      },
      {
        question: "Are websites optimised for fast loading inside Australia?",
        answer:
          "Yes. Static generation, AVIF/WebP imagery and global edge CDN routing serve pages directly from Sydney and Melbourne edge nodes for low-latency mobile browsing.",
      },
      {
        question: "What currency are quotes issued in?",
        answer:
          "Quotes are issued transparently in Australian Dollars (A$1,499 Business Launch, A$3,499 Business Accelerator, A$7,499+ Digital Transformation) with clear scope milestones agreed in writing upfront.",
      },
    ],
  },
  {
    id: "uae",
    slug: "uae",
    shortLabel: "UAE",
    name: "United Arab Emirates",
    countryCode: "AE",
    hreflang: "en-AE",
    primaryLanguage: "English (AE)",
    spellingVariant: "GB",
    currencyCode: "AED",
    region: "Middle East · Priority Market",
    priorityTier: "Priority Market",
    lat: 25.2,
    lng: 55.27,
    timezone: "GST (UTC+4)",
    overlapWindow:
      "Nearly full workday overlap with Dubai, Abu Dhabi & Sharjah (only 1.5 hours difference)",
    currencyHint:
      "UAE AED fixed-scope packages (AED 3,499 / AED 8,999 / AED 17,999+ AED, excl. 5% VAT)",
    keyCities: ["Dubai", "Abu Dhabi", "Sharjah"],
    complianceNote:
      "UAE PDPL-conscious data handling, WhatsApp-first executive lead flows, RTL-ready architecture for optional Arabic expansion and fast Middle East CDN delivery.",
    focus:
      "Luxury real estate developers, aesthetic & dental clinics, interior architecture ateliers, hospitality venues and high-growth B2B consultancies in Dubai and Abu Dhabi.",
    businessProblems: [
      "Generic template websites undermining luxury brand positioning in Dubai's ultra-competitive property, hospitality and clinic sectors.",
      "Slow lead follow-up without immediate WhatsApp qualification and CRM logging for high-value enquiries.",
      "Need for architectural 3D product/property storytelling that still loads smoothly on flagship mobile devices.",
    ],
    heroHeadline:
      "Luxury 3D Websites, Next.js Engineering & AI Systems for UAE Brands",
    leadHook:
      "Near-real-time collaboration with Dubai, Abu Dhabi and Sharjah teams — crafting cinematic 3D web flagships, WhatsApp-integrated lead funnels and bespoke software engineered for prestige positioning.",
    seoTitle:
      "3D Website Development, Luxury Web Design & AI Automation for Dubai & UAE",
    seoDescription:
      "TeraNova Infotech engineers cinematic 3D websites, bespoke Next.js platforms, luxury real estate showcases and AI automation remotely for businesses in Dubai, Abu Dhabi and the UAE.",
    whatsappPrefill:
      "Hi TeraNova Infotech, I am contacting you from the UAE regarding a luxury website, 3D showcase or AI automation project.",
    topServices: [
      "Cinematic 3D & Luxury Brand Flagships",
      "Real Estate, Clinic & Hospitality Portals",
      "WhatsApp-First Lead & CRM Automation",
      "Custom Full-Stack Web Applications",
      "RTL-Ready Bilingual Architecture",
    ],
    recommendedServiceSlugs: [
      "3d-interactive-websites",
      "website-development",
      "ai-solutions",
    ],
    recommendedIndustrySlugs: [
      "real-estate",
      "interior-design",
      "hospitality-travel",
      "dental-clinics",
    ],
    lastModified: "2026-12-05",
    faqs: [
      {
        question: "Can you integrate instant WhatsApp lead qualification alongside CRM capture?",
        answer:
          "Yes. Because WhatsApp drives rapid deal velocity across Dubai and Abu Dhabi, we pair validated written forms with pre-filled WhatsApp dispatch and structured webhook CRM syncing.",
      },
      {
        question: "Can you build bilingual English and Arabic RTL websites when required?",
        answer:
          "Yes. Our Next.js architecture cleanly supports right-to-left (RTL) layouts and separate localized Arabic routes once professionally reviewed Arabic copy is supplied.",
      },
      {
        question: "How close is your working schedule to Dubai GST?",
        answer:
          "With only a 1.5-hour difference from GST, your team receives virtually real-time same-day communication via WhatsApp, email and live staging previews.",
      },
    ],
  },
  {
    id: "singapore",
    slug: "singapore",
    shortLabel: "Singapore",
    name: "Singapore",
    countryCode: "SG",
    hreflang: "en-SG",
    primaryLanguage: "English (SG)",
    spellingVariant: "GB",
    currencyCode: "SGD",
    region: "Southeast Asia · Priority Market",
    priorityTier: "Priority Market",
    lat: 1.35,
    lng: 103.82,
    timezone: "SGT (UTC+8)",
    overlapWindow:
      "Strong same-day business overlap with Singapore (only 2.5 hours difference)",
    currencyHint:
      "Singapore SGD packages (S$1,499 / S$3,499 / S$6,999+ SGD) tailored for APAC SaaS, clinics, and advisory teams",
    keyCities: ["Singapore CBD", "Marina Bay", "One-North", "Jurong East"],
    complianceNote:
      "PDPA-conscious data minimization, strict TypeScript/CSP security headers and low-latency Singapore edge rendering.",
    focus:
      "Regional B2B SaaS startups, fintech & advisory consultancies, specialist medical clinics and cross-border commerce brands headquartered in Singapore.",
    businessProblems: [
      "B2B SaaS and advisory websites struggling to communicate complex product value clearly without interactive demos.",
      "High local Singapore engineering recruitment costs delaying custom dashboards, portals and AI workflow tools.",
      "Strict security, PDPA privacy and Core Web Vitals expectations that template agencies fail to meet.",
    ],
    heroHeadline:
      "Enterprise-Grade Next.js, 3D Web & AI Engineering for Singapore",
    leadHook:
      "Same-day APAC collaboration for Singapore SaaS founders, consultancies and specialist clinics — delivering TypeScript rigor, interactive 3D showcases and clean PDPA-aligned lead funnels.",
    seoTitle:
      "Next.js Website Development, 3D Web & AI Automation Services for Singapore",
    seoDescription:
      "Remote-first Next.js web engineering, interactive 3D product showcases, full-stack SaaS portals and AI workflow automation for Singapore businesses. Regional SGD packages from S$1,499.",
    whatsappPrefill:
      "Hi TeraNova Infotech, I am contacting you from Singapore regarding a website, SaaS product or AI automation build.",
    topServices: [
      "B2B SaaS & Corporate Flagship Websites",
      "Interactive 3D Product Demonstrations",
      "Full-Stack Client Portals & APIs",
      "AI Workflow & Document Automation",
      "Technical SEO & Performance Engineering",
    ],
    recommendedServiceSlugs: [
      "full-stack-web-applications",
      "3d-interactive-websites",
      "ai-solutions",
    ],
    recommendedIndustrySlugs: [
      "technology-startups",
      "professional-services",
      "healthcare-physiotherapy",
      "ecommerce-retail",
    ],
    lastModified: "2026-12-05",
    faqs: [
      {
        question: "Do you sign NDAs and hand over full repository ownership?",
        answer:
          "Yes. Mutual NDA signing is available prior to scoping, and upon final milestone sign-off your organisation receives 100% ownership of the Git repository, source code and documentation.",
      },
      {
        question: "How fast is communication with Singapore SGT hours?",
        answer:
          "Only 2.5 hours separate us from SGT, giving your team full same-day turnaround on written updates, GitHub PR reviews and staging deployments.",
      },
      {
        question: "Can you optimise our platform for both Singapore and broader global search?",
        answer:
          "Yes. We structure semantic HTML, international hreflang architecture, structured data and Singapore edge CDN caching for sub-second regional load times.",
      },
    ],
  },
  {
    id: "new-zealand",
    slug: "new-zealand",
    shortLabel: "New Zealand",
    name: "New Zealand",
    countryCode: "NZ",
    hreflang: "en-NZ",
    primaryLanguage: "English (NZ)",
    spellingVariant: "GB",
    currencyCode: "NZD",
    region: "Oceania · Priority Market",
    priorityTier: "Priority Market",
    lat: -36.85,
    lng: 174.76,
    timezone: "NZST / NZDT",
    overlapWindow:
      "Daily daytime overlap across Auckland, Wellington and Christchurch with reliable written staging handoffs",
    currencyHint:
      "New Zealand NZD packages (NZ$1,599 / NZ$3,799 / NZ$7,999+ NZD) with clear written milestone quotations",
    keyCities: ["Auckland", "Wellington", "Christchurch"],
    complianceNote:
      "NZ Privacy Act 2020 aligned lead capture, clean accessibility standards and low-latency Australasian edge delivery.",
    focus:
      "Specialist trades & architectural builders, allied health clinics, export-led SaaS startups, hospitality operators and boutique agencies across Auckland, Wellington and Christchurch.",
    businessProblems: [
      "Limited specialist Three.js, Next.js and AI automation capacity within small local agency markets.",
      "Older brochure sites failing to rank across Auckland, Wellington and nationwide commercial search terms.",
      "Manual quoting and appointment scheduling costing owner-operators hours every week.",
    ],
    heroHeadline:
      "Bespoke Website Development, 3D Web & AI Automation for New Zealand",
    leadHook:
      "Remote-first engineering for ambitious teams across Auckland, Wellington and Christchurch — delivering custom Next.js craft, technical SEO optimisation and automated enquiry systems without local agency overhead.",
    seoTitle:
      "Custom Website Development, 3D Websites & AI Solutions for New Zealand",
    seoDescription:
      "TeraNova Infotech builds bespoke Next.js websites, interactive 3D showcases, custom web apps and AI automation remotely for businesses in Auckland, Wellington and Christchurch.",
    whatsappPrefill:
      "Hi TeraNova Infotech, I am reaching out from New Zealand regarding a website, 3D showcase or AI automation project.",
    topServices: [
      "Bespoke New Zealand Business Websites",
      "Interactive 3D & Next.js Experiences",
      "Online Quoting & Booking Systems",
      "AI Enquiry & Workflow Automation",
      "White-Label Engineering for NZ Agencies",
    ],
    recommendedServiceSlugs: [
      "website-development",
      "business-automation",
      "technical-seo-performance",
    ],
    recommendedIndustrySlugs: [
      "roofing-construction",
      "healthcare-physiotherapy",
      "hospitality-travel",
      "technology-startups",
    ],
    lastModified: "2026-12-05",
    faqs: [
      {
        question: "How does collaboration work for Auckland and Wellington teams?",
        answer:
          "We share daily morning/afternoon overlap with NZST/NZDT, delivering written milestone updates, live staging URLs and responsive WhatsApp or email communication.",
      },
      {
        question: "Do you use New Zealand / British English spelling?",
        answer:
          "Yes. All copy, metadata and UI microcopy for New Zealand projects follow standard NZ/UK English spelling (optimisation, organisation, bespoke).",
      },
      {
        question: "Can you migrate an existing WordPress or Squarespace site without losing SEO?",
        answer:
          "Yes. We map every existing URL, preserve metadata and configure 301 redirects so your search rankings transition cleanly onto Next.js.",
      },
    ],
  },
  {
    id: "ireland",
    slug: "ireland",
    shortLabel: "Ireland",
    name: "Ireland",
    countryCode: "IE",
    hreflang: "en-IE",
    primaryLanguage: "English (IE)",
    spellingVariant: "GB",
    currencyCode: "EUR",
    region: "Europe · Priority Market",
    priorityTier: "Priority Market",
    lat: 53.35,
    lng: -6.26,
    timezone: "GMT / IST (Dublin)",
    overlapWindow:
      "Full Dublin & Cork morning and early afternoon overlap (08:30 – 15:30 local time)",
    currencyHint:
      "Irish EUR packages (€999 / €2,499 / €4,999+ EUR, excl. VAT) with clear written scopes and international invoicing",
    keyCities: ["Dublin", "Cork"],
    complianceNote:
      "EU GDPR consent-first analytics and enquiry forms, WCAG 2.1 AA accessibility practices and fast Dublin/EU edge CDN routing.",
    focus:
      "Dublin tech & SaaS scale-ups, B2B professional services, private dental/medical practices, architectural firms and Irish digital agencies.",
    businessProblems: [
      "High Dublin technical hiring and agency retainer costs slowing down marketing-site and SaaS launches.",
      "EU GDPR cookie/consent compliance issues caused by bloated third-party marketing scripts.",
      "Need for high-authority B2B websites that convert both Irish and international UK/EU/US buyers.",
    ],
    heroHeadline:
      "Next.js Website Development, 3D Web & AI Automation for Ireland",
    leadHook:
      "Serving Dublin, Cork and nationwide Irish organisations remotely — delivering GDPR-conscious architecture, bespoke 3D product storytelling and reliable written engineering sprints.",
    seoTitle:
      "Website Development, 3D Web & AI Automation Agency Serving Ireland",
    seoDescription:
      "Remote-first Next.js websites, interactive 3D WebGL experiences, SaaS web apps and AI automation for businesses in Dublin, Cork and across Ireland. Irish EUR packages from €999.",
    whatsappPrefill:
      "Hi TeraNova Infotech, I am contacting you from Ireland regarding a website, Next.js build or AI automation project.",
    topServices: [
      "B2B & SaaS Marketing Websites",
      "Interactive 3D & WebGL Brand Experiences",
      "Full-Stack Custom Web Applications",
      "GDPR-Ready Lead & AI Automation",
      "White-Label Engineering for Irish Agencies",
    ],
    recommendedServiceSlugs: [
      "website-development",
      "3d-interactive-websites",
      "full-stack-web-applications",
    ],
    recommendedIndustrySlugs: [
      "technology-startups",
      "professional-services",
      "dental-clinics",
      "interior-design",
    ],
    lastModified: "2026-12-05",
    faqs: [
      {
        question: "Do your builds follow EU GDPR consent standards required in Ireland?",
        answer:
          "Yes. Analytics scripts remain disabled until explicit consent, enquiry forms capture explicit consent records and zero unauthorized tracking pixels are bundled.",
      },
      {
        question: "How does your schedule align with Dublin business hours?",
        answer:
          "Our core engineering day overlaps Dublin mornings and early afternoons (08:30–15:30), making daily written updates and staging reviews effortless.",
      },
      {
        question: "Can you support Irish agencies on a white-label basis?",
        answer:
          "Yes. We partner confidentially under NDA with Dublin and Cork agencies to deliver Next.js, Three.js and custom software sprints seamlessly.",
      },
    ],
  },
  {
    id: "switzerland",
    slug: "switzerland",
    shortLabel: "Switzerland",
    name: "Switzerland",
    countryCode: "CH",
    hreflang: "en-CH",
    primaryLanguage: "English (International Business in Switzerland)",
    spellingVariant: "GB",
    currencyCode: "CHF",
    region: "DACH / Europe · Priority Market",
    priorityTier: "Priority Market",
    lat: 47.37,
    lng: 8.54,
    timezone: "CET / CEST",
    overlapWindow:
      "Direct morning and afternoon overlap with Zurich, Geneva and Basel (09:30 – 16:30 CET/CEST)",
    currencyHint:
      "Swiss CHF packages (CHF 1,299 / CHF 2,999 / CHF 6,499+ CHF) offering precision engineering calibrated to Switzerland",
    keyCities: ["Zurich", "Geneva", "Basel"],
    complianceNote:
      "Swiss FADP & EU GDPR-aligned privacy architecture, strict security headers, multilingual-ready routing (EN/DE/FR/IT when translated) and European edge CDN speed.",
    focus:
      "Zurich fintech & B2B software firms, Geneva advisory & luxury brands, Basel life-sciences/healthcare innovators and private architectural studios.",
    businessProblems: [
      "Uncompromising Swiss design and engineering expectations paired with extremely high domestic agency costs.",
      "Complex B2B, medtech or luxury products that require interactive 3D clarity rather than generic stock imagery.",
      "Need for strict privacy hygiene (Swiss FADP / GDPR) and clean multilingual-ready Next.js foundations.",
    ],
    heroHeadline:
      "Precision Website Engineering, 3D Web & AI Systems for Switzerland",
    leadHook:
      "Remote-first craft serving English-language B2B and international organisations across Zurich, Geneva and Basel — built with architectural precision, privacy discipline and transparent fixed scopes.",
    seoTitle:
      "Bespoke Website Development, 3D Web & AI Engineering for Switzerland",
    seoDescription:
      "Remote-first Next.js engineering, interactive 3D web showcases, custom software and AI automation for international businesses in Zurich, Geneva and Basel. Swiss CHF scopes from CHF 1,299.",
    whatsappPrefill:
      "Hi TeraNova Infotech, I am reaching out from Switzerland regarding a bespoke website, 3D product experience or AI automation scope.",
    topServices: [
      "Precision B2B & Luxury Flagship Websites",
      "Interactive 3D & WebGL Product Showcases",
      "Custom Full-Stack Portals & Dashboards",
      "AI Workflow & Document Automation",
      "Multilingual-Ready Next.js Architecture",
    ],
    recommendedServiceSlugs: [
      "3d-interactive-websites",
      "full-stack-web-applications",
      "website-development",
    ],
    recommendedIndustrySlugs: [
      "technology-startups",
      "professional-services",
      "interior-design",
      "healthcare-physiotherapy",
    ],
    lastModified: "2026-12-05",
    faqs: [
      {
        question: "Can you prepare our site for German, French or Italian expansion later?",
        answer:
          "Yes. We architect clean locale-aware routing and structured content schemas so professionally translated German, French or Italian editions can be added without rebuilding.",
      },
      {
        question: "How do you handle privacy and security for Swiss organisations?",
        answer:
          "We enforce strict Content Security Policy headers, consent-gated analytics, zero third-party data brokers and full source-code ownership under NDA.",
      },
      {
        question: "What working-hour overlap do you have with Zurich and Geneva?",
        answer:
          "We overlap directly from 09:30 to 16:30 CET/CEST every business day, supporting rapid written reviews and staging approvals.",
      },
    ],
  },
  {
    id: "netherlands",
    slug: "netherlands",
    shortLabel: "Netherlands",
    name: "Netherlands",
    countryCode: "NL",
    hreflang: "en-NL",
    primaryLanguage: "English (International Business in Netherlands)",
    spellingVariant: "GB",
    currencyCode: "EUR",
    region: "Benelux / Europe · Priority Market",
    priorityTier: "Priority Market",
    lat: 52.37,
    lng: 4.9,
    timezone: "CET / CEST",
    overlapWindow:
      "Direct daytime overlap with Amsterdam, Rotterdam and Utrecht (09:30 – 16:30 CET/CEST)",
    currencyHint:
      "German EUR packages (€999 / €2,499 / €4,999+ EUR netto) with transparent scope documents and milestone sign-off",
    keyCities: ["Amsterdam", "Rotterdam", "Utrecht"],
    complianceNote:
      "EU GDPR consent controls, WCAG 2.1 AA / European Accessibility Act awareness and ultra-fast Amsterdam edge CDN routing.",
    focus:
      "Amsterdam SaaS & digital product companies, Rotterdam logistics & industrial innovators, design-led agencies and international B2B consultancies.",
    businessProblems: [
      "Design-conscious Dutch buyers expecting modern interactive web craft, crisp typography and sub-second speed.",
      "Scaling digital agencies in Amsterdam and Utrecht facing developer bottlenecks on Next.js and Three.js builds.",
      "Need for direct, no-nonsense written engineering specs without bloated account-management layers.",
    ],
    heroHeadline:
      "Next.js Websites, Interactive 3D & AI Automation for the Netherlands",
    leadHook:
      "Direct, transparent remote engineering for international teams in Amsterdam, Rotterdam and Utrecht — delivering clean TypeScript architecture, WebGL craft and measurable lead funnels.",
    seoTitle:
      "Next.js Website Development, 3D Web & AI Automation for the Netherlands",
    seoDescription:
      "Remote-first Next.js websites, Three.js 3D experiences, full-stack applications and AI workflow automation for businesses and agencies in Amsterdam, Rotterdam and Utrecht.",
    whatsappPrefill:
      "Hi TeraNova Infotech, I am contacting you from the Netherlands regarding a Next.js website, 3D experience or white-label engineering partnership.",
    topServices: [
      "High-Speed Next.js & React Websites",
      "Interactive 3D & WebGL Brand Experiences",
      "SaaS Platforms & Internal Dashboards",
      "AI Process & CRM Automation",
      "White-Label Engineering for Dutch Agencies",
    ],
    recommendedServiceSlugs: [
      "website-development",
      "3d-interactive-websites",
      "ai-solutions",
    ],
    recommendedIndustrySlugs: [
      "technology-startups",
      "ecommerce-retail",
      "professional-services",
      "interior-design",
    ],
    lastModified: "2026-12-05",
    faqs: [
      {
        question: "Do you work in English with international teams based in Amsterdam and Rotterdam?",
        answer:
          "Yes. All project documentation, technical architecture, staging reviews and ongoing communication are delivered clearly in English with direct CET/CEST daytime overlap.",
      },
      {
        question: "Can we add a Dutch-language version later?",
        answer:
          "Yes. We structure localized content cleanly so professionally reviewed Dutch copy can be deployed with proper `nl-NL` and `en-NL` reciprocal hreflang mapping.",
      },
      {
        question: "Do you collaborate with Dutch design studios as a white-label engineering partner?",
        answer:
          "Yes. Design studios frequently send us Figma systems and rely on us to engineer pixel-accurate Next.js, Motion and Three.js builds under strict NDA.",
      },
    ],
  },
  {
    id: "germany",
    slug: "germany",
    shortLabel: "Germany",
    name: "Germany",
    countryCode: "DE",
    hreflang: "en-DE",
    primaryLanguage: "English (International Business in Germany)",
    spellingVariant: "GB",
    currencyCode: "EUR",
    region: "DACH / Europe · Priority Market",
    priorityTier: "Priority Market",
    lat: 52.52,
    lng: 13.4,
    timezone: "CET / CEST",
    overlapWindow:
      "Direct business-day overlap with Berlin, Munich, Hamburg and Frankfurt (09:30 – 16:30 CET/CEST)",
    currencyHint:
      "Dutch EUR packages (€1,099 / €2,499 / €5,499+ EUR excl. BTW) with clear milestone documentation and full IP handover",
    keyCities: ["Berlin", "Munich", "Hamburg", "Frankfurt"],
    complianceNote:
      "Strict EU GDPR / DSGVO consent-first analytics, self-hosted fonts (zero Google Fonts external requests), Impressum/Datenschutz page readiness and EU edge hosting.",
    focus:
      "Berlin SaaS & AI startups, Munich engineering & deep-tech brands, Frankfurt B2B financial/advisory firms and Hamburg commerce companies operating in English internationally.",
    businessProblems: [
      "Strict DSGVO / GDPR compliance failures caused by external font CDNs and unconsented third-party analytics tags.",
      "Industrial, engineering and SaaS products that struggle to stand out visually without interactive 3D product storytelling.",
      "Long hiring cycles for senior Next.js, TypeScript and AI automation engineers across Berlin and Munich.",
    ],
    heroHeadline:
      "DSGVO-Conscious Next.js, 3D Websites & AI Engineering for Germany",
    leadHook:
      "Remote-first engineering serving English-speaking international teams in Berlin, Munich, Hamburg and Frankfurt — featuring self-hosted fonts, consent-gated analytics and high-craft WebGL engineering.",
    seoTitle:
      "Next.js Website Development, 3D Web & AI Solutions for Germany (EN)",
    seoDescription:
      "DSGVO-conscious Next.js website development, interactive 3D product showcases, full-stack software and AI automation remotely for international teams in Berlin, Munich, Hamburg and Frankfurt.",
    whatsappPrefill:
      "Hi TeraNova Infotech, I am contacting you from Germany regarding a Next.js website, 3D product showcase or AI automation project.",
    topServices: [
      "DSGVO-Conscious Next.js Websites",
      "Interactive 3D Hardware & SaaS Showcases",
      "Full-Stack TypeScript Web Applications",
      "AI Workflow & Support Automation",
      "Technical SEO & Core Web Vitals Audits",
    ],
    recommendedServiceSlugs: [
      "full-stack-web-applications",
      "3d-interactive-websites",
      "technical-seo-performance",
    ],
    recommendedIndustrySlugs: [
      "technology-startups",
      "ecommerce-retail",
      "professional-services",
      "education-elearning",
    ],
    lastModified: "2026-12-05",
    faqs: [
      {
        question: "Do your builds avoid external Google Fonts calls for DSGVO / GDPR compliance?",
        answer:
          "Yes. We self-host web fonts directly inside the application bundle and gate all non-essential analytics behind explicit user consent, eliminating unauthorized third-party data transfers.",
      },
      {
        question: "Why is this page in English instead of German?",
        answer:
          "This page serves international English-speaking founders, SaaS teams and agencies operating in Germany (`en-DE`). When clients require German-language (`de-DE`) sites, we integrate professionally reviewed native German copy.",
      },
      {
        question: "Can you support Impressum and Datenschutz page structures?",
        answer:
          "Yes. We include clean, accessible legal routes and structured footer links ready for your German legal counsel's Impressum and Datenschutzerklärung text.",
      },
    ],
  },
  {
    id: "saudi-arabia",
    slug: "saudi-arabia",
    shortLabel: "Saudi Arabia",
    name: "Saudi Arabia",
    countryCode: "SA",
    hreflang: "en-SA",
    primaryLanguage: "English (International Business in Saudi Arabia)",
    spellingVariant: "GB",
    currencyCode: "SAR",
    region: "Middle East · Priority Market",
    priorityTier: "Priority Market",
    lat: 24.71,
    lng: 46.67,
    timezone: "AST (UTC+3)",
    overlapWindow:
      "Strong workday overlap with Riyadh, Jeddah and Dammam (only 2.5 hours difference)",
    currencyHint:
      "Saudi SAR packages (SAR 3,999 / SAR 9,499 / SAR 19,999+ SAR, excl. 15% VAT) with clear written milestones",
    keyCities: ["Riyadh", "Jeddah", "Dammam"],
    complianceNote:
      "Saudi PDPL-conscious data handling, WhatsApp-ready executive lead capture, RTL-capable architecture for Arabic localization and fast Middle East edge routing.",
    focus:
      "Vision 2030 real estate & architectural ventures, private healthcare groups, industrial & contracting enterprises, hospitality brands and B2B technology firms across Riyadh, Jeddah and Dammam.",
    businessProblems: [
      "Enterprise and architectural ventures requiring flagship digital polish that matches Vision 2030 standards.",
      "Slow, generic legacy corporate sites lacking interactive 3D visualization, mobile speed or structured enquiry routing.",
      "Need for clean English-and-Arabic RTL-ready foundations without fragile multi-plugin WordPress stacks.",
    ],
    heroHeadline:
      "Flagship 3D Websites, Next.js Platforms & AI Systems for Saudi Arabia",
    leadHook:
      "Serving ambitious enterprises and ventures across Riyadh, Jeddah and Dammam remotely — combining cinematic 3D storytelling, enterprise Next.js engineering and RTL-ready bilingual foundations.",
    seoTitle:
      "3D Website Development, Next.js Engineering & AI Automation for Saudi Arabia",
    seoDescription:
      "Remote-first cinematic 3D websites, bespoke Next.js corporate platforms, custom software and AI automation for businesses in Riyadh, Jeddah and Dammam. Saudi SAR scopes from SAR 3,999.",
    whatsappPrefill:
      "Hi TeraNova Infotech, I am contacting you from Saudi Arabia regarding a flagship website, 3D showcase or AI automation system.",
    topServices: [
      "Cinematic 3D Corporate & Property Flagships",
      "Custom Enterprise Web Platforms & Portals",
      "AI Workflow & Customer Triage Systems",
      "WhatsApp & CRM Enquiry Automation",
      "Arabic RTL-Ready Bilingual Architecture",
    ],
    recommendedServiceSlugs: [
      "3d-interactive-websites",
      "full-stack-web-applications",
      "ai-solutions",
    ],
    recommendedIndustrySlugs: [
      "real-estate",
      "roofing-construction",
      "hospitality-travel",
      "healthcare-physiotherapy",
    ],
    lastModified: "2026-12-05",
    faqs: [
      {
        question: "Can you architect English and Arabic (RTL) bilingual websites?",
        answer:
          "Yes. Our Next.js and Tailwind CSS architecture cleanly supports bidirectional RTL layouts and dedicated localized routes once professionally reviewed Arabic content is ready.",
      },
      {
        question: "How does collaboration work with teams in Riyadh, Jeddah and Dammam?",
        answer:
          "With only a 2.5-hour time difference from AST, we provide same-day written progress updates, live staging links and direct WhatsApp or email communication.",
      },
      {
        question: "Do you handle custom software, dashboards and AI automation beyond websites?",
        answer:
          "Yes. We engineer full-stack portals, executive KPI dashboards, booking workflows and scoped AI automation pipelines tailored to your operations.",
      },
    ],
  },
  {
    id: "india",
    slug: "india",
    shortLabel: "India",
    name: "India",
    countryCode: "IN",
    hreflang: "en-IN",
    primaryLanguage: "English (IN)",
    spellingVariant: "GB",
    currencyCode: "INR",
    region: "South Asia · Engineering Hub & Export Market",
    priorityTier: "International Market",
    lat: 19.07,
    lng: 72.87,
    timezone: "IST (UTC+5:30)",
    overlapWindow:
      "Direct IST business hours (09:30 – 20:00 IST) with immediate written & WhatsApp access",
    currencyHint:
      "Indian INR packages (₹49,999 / ₹1,19,999 / ₹2,49,999+ INR + 18% GST) for premium domestic & export-focused Indian brands",
    keyCities: [
      "Mumbai",
      "Bengaluru",
      "Delhi NCR",
      "Pune",
      "Hyderabad",
      "Ahmedabad",
    ],
    complianceNote:
      "DPDP-conscious privacy flows, international UX & SEO benchmarks and scalable full-stack cloud architecture.",
    focus:
      "Export-oriented Indian B2B enterprises, SaaS founders targeting US/UK/EU buyers, luxury D2C brands and high-growth technology companies.",
    businessProblems: [
      "Export-focused Indian SaaS and B2B brands losing Western buyers due to outdated design and unconvincing digital trust.",
      "Fragmented freelancers delivering inconsistent code quality without technical SEO, performance tuning or clean architecture.",
      "Need for international-calibre 3D storytelling and AI workflows built right in IST business hours.",
    ],
    heroHeadline:
      "International-Grade 3D Websites, Next.js & AI Engineering in India",
    leadHook:
      "Export-calibre cinematic web craft and full-stack software built for Indian founders, SaaS teams and enterprises competing across global markets.",
    seoTitle:
      "3D Website Development, Next.js Engineering & AI Automation Studio in India",
    seoDescription:
      "TeraNova Infotech builds international-grade Next.js websites, interactive 3D WebGL experiences, full-stack software and AI automation for ambitious Indian and global businesses.",
    whatsappPrefill:
      "Hi TeraNova Infotech, I am reaching out from India to discuss a premium website, 3D web experience or AI automation project.",
    topServices: [
      "Export-Grade B2B & SaaS Flagship Sites",
      "Cinematic 3D & WebGL Product Showcases",
      "Full-Stack Web & Mobile Applications",
      "AI Assistants & Business Automation",
      "Technical SEO & Conversion Redesigns",
    ],
    recommendedServiceSlugs: [
      "website-development",
      "3d-interactive-websites",
      "ai-solutions",
    ],
    recommendedIndustrySlugs: [
      "technology-startups",
      "ecommerce-retail",
      "interior-design",
      "education-elearning",
    ],
    lastModified: "2026-12-05",
    faqs: [
      {
        question: "Do you help Indian SaaS and B2B companies win UK, US and European clients?",
        answer:
          "Yes. Because our core focus is engineering conversion-focused platforms for international buyers in the US, UK, Canada and Europe, we bring that exact visual polish, copy clarity and technical SEO to export-led Indian companies.",
      },
      {
        question: "Can we communicate directly during IST business hours?",
        answer:
          "Yes. Reach our engineering team via our written enquiry form, email (Teranova.infotech@gmail.com) or WhatsApp (+91-9372681410) for structured scoping.",
      },
      {
        question: "What technology stack do you specialize in?",
        answer:
          "Next.js, React, TypeScript, Three.js / React Three Fiber, Tailwind CSS, Node.js, PostgreSQL, Flutter and scoped AI / API automation workflows.",
      },
    ],
  },
];

/**
 * Secondary & Additional International Markets served remotely via our Global Desk.
 * Listed transparently in `/markets` so international visitors verify delivery eligibility
 * without publishing thin or duplicate country landing pages.
 */
export const secondaryMarketsCoverage: SecondaryMarketCoverage[] = [
  // Secondary Markets (18)
  { name: "France", countryCode: "FR", region: "Europe", tier: "Secondary Market", currencyCode: "EUR", timezone: "CET / CEST", primaryFocus: "Luxury brands, SaaS & agencies (EN/FR-ready)" },
  { name: "Sweden", countryCode: "SE", region: "Nordics", tier: "Secondary Market", currencyCode: "SEK", timezone: "CET / CEST", primaryFocus: "B2B SaaS, design-led startups & clean tech" },
  { name: "Norway", countryCode: "NO", region: "Nordics", tier: "Secondary Market", currencyCode: "NOK", timezone: "CET / CEST", primaryFocus: "Maritime, energy tech & B2B portals" },
  { name: "Denmark", countryCode: "DK", region: "Nordics", tier: "Secondary Market", currencyCode: "DKK", timezone: "CET / CEST", primaryFocus: "Architecture, e-commerce & product companies" },
  { name: "Finland", countryCode: "FI", region: "Nordics", tier: "Secondary Market", currencyCode: "EUR", timezone: "EET / EEST", primaryFocus: "Software engineering & industrial tech" },
  { name: "Belgium", countryCode: "BE", region: "Europe", tier: "Secondary Market", currencyCode: "EUR", timezone: "CET / CEST", primaryFocus: "B2B consultancies & agency partnerships" },
  { name: "Austria", countryCode: "AT", region: "DACH", tier: "Secondary Market", currencyCode: "EUR", timezone: "CET / CEST", primaryFocus: "Hospitality, architecture & B2B engineering" },
  { name: "Luxembourg", countryCode: "LU", region: "Europe", tier: "Secondary Market", currencyCode: "EUR", timezone: "CET / CEST", primaryFocus: "Advisory, fintech & corporate flagships" },
  { name: "Qatar", countryCode: "QA", region: "Middle East", tier: "Secondary Market", currencyCode: "QAR", timezone: "AST (UTC+3)", primaryFocus: "Real estate, hospitality & corporate 3D web" },
  { name: "Kuwait", countryCode: "KW", region: "Middle East", tier: "Secondary Market", currencyCode: "KWD", timezone: "AST (UTC+3)", primaryFocus: "Clinics, commerce & custom booking systems" },
  { name: "Bahrain", countryCode: "BH", region: "Middle East", tier: "Secondary Market", currencyCode: "BHD", timezone: "AST (UTC+3)", primaryFocus: "Fintech, advisory & digital transformation" },
  { name: "Oman", countryCode: "OM", region: "Middle East", tier: "Secondary Market", currencyCode: "OMR", timezone: "GST (UTC+4)", primaryFocus: "Hospitality, tourism & service platforms" },
  { name: "Hong Kong", countryCode: "HK", region: "East Asia", tier: "Secondary Market", currencyCode: "HKD", timezone: "HKT (UTC+8)", primaryFocus: "Cross-border B2B, advisory & SaaS" },
  { name: "Japan", countryCode: "JP", region: "East Asia", tier: "Secondary Market", currencyCode: "JPY", timezone: "JST (UTC+9)", primaryFocus: "International English product & 3D showcases" },
  { name: "South Korea", countryCode: "KR", region: "East Asia", tier: "Secondary Market", currencyCode: "KRW", timezone: "KST (UTC+9)", primaryFocus: "Global export tech & interactive web builds" },
  { name: "Spain", countryCode: "ES", region: "Europe", tier: "Secondary Market", currencyCode: "EUR", timezone: "CET / CEST", primaryFocus: "Hospitality, real estate & international SaaS" },
  { name: "Italy", countryCode: "IT", region: "Europe", tier: "Secondary Market", currencyCode: "EUR", timezone: "CET / CEST", primaryFocus: "Interior design, luxury & architectural brands" },
  { name: "Portugal", countryCode: "PT", region: "Europe", tier: "Secondary Market", currencyCode: "EUR", timezone: "WET / WEST", primaryFocus: "International startups, property & hospitality" },
  // Additional Markets (14)
  { name: "Malaysia", countryCode: "MY", region: "Southeast Asia", tier: "Additional Market", currencyCode: "MYR", timezone: "MYT (UTC+8)", primaryFocus: "Regional commerce, healthcare & B2B SaaS" },
  { name: "Thailand", countryCode: "TH", region: "Southeast Asia", tier: "Additional Market", currencyCode: "THB", timezone: "ICT (UTC+7)", primaryFocus: "Hospitality, wellness clinics & travel" },
  { name: "Indonesia", countryCode: "ID", region: "Southeast Asia", tier: "Additional Market", currencyCode: "IDR", timezone: "WIB / WITA", primaryFocus: "Villas, hospitality & digital platforms" },
  { name: "Philippines", countryCode: "PH", region: "Southeast Asia", tier: "Additional Market", currencyCode: "PHP", timezone: "PHT (UTC+8)", primaryFocus: "B2B services, real estate & web apps" },
  { name: "Vietnam", countryCode: "VN", region: "Southeast Asia", tier: "Additional Market", currencyCode: "VND", timezone: "ICT (UTC+7)", primaryFocus: "Export manufacturing & B2B showcases" },
  { name: "South Africa", countryCode: "ZA", region: "Africa", tier: "Additional Market", currencyCode: "ZAR", timezone: "SAST (UTC+2)", primaryFocus: "Professional services, SaaS & agencies" },
  { name: "Brazil", countryCode: "BR", region: "Latin America", tier: "Additional Market", currencyCode: "BRL", timezone: "BRT (UTC-3)", primaryFocus: "Global-facing startups & custom web platforms" },
  { name: "Mexico", countryCode: "MX", region: "Latin America", tier: "Additional Market", currencyCode: "MXN", timezone: "CST / MST", primaryFocus: "Nearshore B2B, hospitality & commerce" },
  { name: "Chile", countryCode: "CL", region: "Latin America", tier: "Additional Market", currencyCode: "CLP", timezone: "CLT", primaryFocus: "Technology ventures & B2B platforms" },
  { name: "Poland", countryCode: "PL", region: "Europe", tier: "Additional Market", currencyCode: "PLN", timezone: "CET / CEST", primaryFocus: "Tech startups & agency collaborations" },
  { name: "Czechia", countryCode: "CZ", region: "Europe", tier: "Additional Market", currencyCode: "CZK", timezone: "CET / CEST", primaryFocus: "SaaS, B2B engineering & e-commerce" },
  { name: "Kenya", countryCode: "KE", region: "Africa", tier: "Additional Market", currencyCode: "KES", timezone: "EAT (UTC+3)", primaryFocus: "Fintech, digital platforms & travel" },
  { name: "Nigeria", countryCode: "NG", region: "Africa", tier: "Additional Market", currencyCode: "NGN", timezone: "WAT (UTC+1)", primaryFocus: "Fintech, SaaS & global B2B ventures" },
  { name: "Estonia", countryCode: "EE", region: "Europe", tier: "Additional Market", currencyCode: "EUR", timezone: "EET / EEST", primaryFocus: "e-Residency SaaS & digital-first startups" },
];

export function getMarketBySlug(slug: string): GlobalMarket | undefined {
  return globalMarkets.find((m) => m.slug === slug || m.id === slug);
}

export const ALL_ENQUIRY_COUNTRIES: string[] = [
  ...globalMarkets.map((m) => m.name),
  ...secondaryMarketsCoverage.map((m) => m.name),
  "Other International",
];
