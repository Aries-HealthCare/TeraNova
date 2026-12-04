export interface TechStackItem {
  name: string;
  category: string;
  accent: string;
}

export const technologyMarqueeItems: TechStackItem[] = [
  { name: "Next.js", category: "Web Framework", accent: "#F5F7FF" },
  { name: "TypeScript", category: "Language", accent: "#3478F6" },
  { name: "React", category: "UI Library", accent: "#00D9FF" },
  { name: "Tailwind CSS", category: "Styling System", accent: "#38BDF8" },
  { name: "Three.js", category: "3D & WebGL", accent: "#A78BFA" },
  { name: "React Three Fiber", category: "3D Architecture", accent: "#7957FF" },
  { name: "GSAP", category: "Scroll Choreography", accent: "#4ADE80" },
  { name: "Motion", category: "Interface Motion", accent: "#F5F7FF" },
  { name: "Node.js", category: "Backend Runtime", accent: "#6EE7B7" },
  { name: "PostgreSQL", category: "Relational Data", accent: "#60A5FA" },
  { name: "Stripe", category: "Payments", accent: "#818CF8" },
  { name: "Shopify", category: "E-commerce", accent: "#34D399" },
  { name: "Cloudflare", category: "Edge & Security", accent: "#38BDF8" },
  { name: "Vercel", category: "Cloud Delivery", accent: "#F5F7FF" },
  { name: "OpenAI & LLM APIs", category: "AI Integration", accent: "#00D9FF" },
];

export interface AboutPillar {
  title: string;
  description: string;
  tag: string;
}

export const aboutPillars: AboutPillar[] = [
  {
    tag: "01 / CRAFT",
    title: "Design Excellence",
    description:
      "Every layout, typographic scale and micro-interaction is art-directed to communicate authority and clarity — never recycled from generic agency templates.",
  },
  {
    tag: "02 / ARCHITECTURE",
    title: "Engineering Expertise",
    description:
      "Built on modern TypeScript, Next.js, real-time 3D WebGL and clean API architectures engineered for maintainability, security and speed.",
  },
  {
    tag: "03 / OUTCOMES",
    title: "Business-Focused Development",
    description:
      "Visual impact serves commercial clarity: structured user journeys, clear service positioning and frictionless enquiry pathways.",
  },
  {
    tag: "04 / VELOCITY",
    title: "AI-Assisted Efficiency",
    description:
      "We pair senior engineering judgment with modern AI-assisted workflows to accelerate scaffolding, QA and documentation without sacrificing code rigor.",
  },
  {
    tag: "05 / CLARITY",
    title: "Transparent Collaboration",
    description:
      "Written milestones, staging previews, clear scope boundaries and direct communication with the people actually designing and building your platform.",
  },
  {
    tag: "06 / REACH",
    title: "International Remote Delivery",
    description:
      "Structured asynchronous workflows and reliable written handoffs engineered to serve ambitious businesses across North America, Europe, the Middle East and APAC.",
  },
];

export interface BeforeAfterCase {
  id: string;
  label: string;
  industry: string;
  beforeTitle: string;
  beforeSummary: string;
  beforeIssues: string[];
  afterTitle: string;
  afterSummary: string;
  afterImprovements: string[];
  accent: string;
  focusMetrics: string[];
}

export const beforeAfterCases: BeforeAfterCase[] = [
  {
    id: "clinic-redesign",
    label: "Illustrative Healthcare Clinic Transformation",
    industry: "Healthcare & Physiotherapy",
    beforeTitle: "Legacy Multi-Purpose Template",
    beforeSummary:
      "Dense paragraphs, low-contrast stock banners, buried phone-only booking and inconsistent mobile spacing.",
    beforeIssues: [
      "Cluttered top bar with 11 competing navigation links",
      "No clear above-the-fold appointment CTA",
      "Generic stock photography unrelated to clinic environment",
      "Non-responsive table layout breaking on smartphones",
    ],
    afterTitle: "Bespoke Conversion-Focused Clinic Experience",
    afterSummary:
      "Calm architectural visual hierarchy, condition-led navigation, crisp mobile booking drawer and clear service scope.",
    afterImprovements: [
      "Focused single-action hero with instant assessment CTA",
      "Condition-guided service cards for fast patient self-selection",
      "Refined typography and WCAG-conscious contrast ratios",
      "Mobile-first enquiry flow with automated confirmation",
    ],
    accent: "#00D9FF",
    focusMetrics: [
      "Visual hierarchy",
      "Mobile responsiveness",
      "Enquiry experience",
    ],
  },
  {
    id: "contractor-redesign",
    label: "Illustrative Trade & Roofing Transformation",
    industry: "Roofing & Construction",
    beforeTitle: "Outdated Local Contractor Site",
    beforeSummary:
      "Competing bright banners, unformatted walls of text, broken mobile forms and indistinguishable local branding.",
    beforeIssues: [
      "Unclear separation between residential repairs and commercial roofs",
      "Generic contact form capturing zero property context",
      "Slow unoptimized photo uploads causing layout shifts",
      "No structured trust cues or clear process explanation",
    ],
    afterTitle: "High-Authority Architectural Contractor Platform",
    afterSummary:
      "Commanding dark-slate aesthetic, crisp material comparisons, guided inspection scope form and transparent process timeline.",
    afterImprovements: [
      "Immediate positioning for higher-value residential & commercial builds",
      "Guided inspection form capturing roof type, property and urgency",
      "Clean project & material showcase with fast responsive imagery",
      "Clear visual pathway from inspection to documented quote",
    ],
    accent: "#3478F6",
    focusMetrics: ["Branding", "Service presentation", "Calls to action"],
  },
  {
    id: "studio-redesign",
    label: "Illustrative Interior Studio Transformation",
    industry: "Interior Design & Architecture",
    beforeTitle: "Crowded Portfolio Grid",
    beforeSummary:
      "Tiny cramped thumbnails, inconsistent fonts, slow lightbox popups and an uninspiring email-only contact page.",
    beforeIssues: [
      "Photography compressed unevenly with awkward aspect ratios",
      "No clear explanation of commissioning phases or ideal project scope",
      "Disjointed mobile navigation hiding project categories",
      "Lack of editorial pacing or brand signature",
    ],
    afterTitle: "Gallery-Calibre Digital Architecture Portfolio",
    afterSummary:
      "Generous negative space, full-bleed responsive lookbooks, clear commissioning steps and a tailored brief intake.",
    afterImprovements: [
      "Curated editorial rhythm elevating perceived studio value",
      "Fast AVIF/WebP project galleries tuned for desktop and tablet",
      "Clear customer navigation across residential & hospitality work",
      "Structured commissioning form aligned with studio scope",
    ],
    accent: "#7957FF",
    focusMetrics: ["Visual hierarchy", "Customer navigation", "Branding"],
  },
];

export interface AutomationNode {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  category: string;
  description: string;
  outputs: string[];
  accent: "cyan" | "blue" | "violet";
}

export const automationWorkflowNodes: AutomationNode[] = [
  {
    id: "enquiry",
    step: "01",
    title: "Website Enquiry",
    subtitle: "Validated Intake",
    category: "Capture",
    description:
      "Structured project, audit or booking forms validate visitor inputs, filter spam and tag service intent automatically.",
    outputs: ["Structured JSON payload", "Service & region classification"],
    accent: "cyan",
  },
  {
    id: "crm",
    step: "02",
    title: "CRM Synchronization",
    subtitle: "Zero Manual Entry",
    category: "Record",
    description:
      "Qualified enquiries create or update contact records, deal stages and source metadata inside your CRM via webhook or API.",
    outputs: ["Contact & company record", "Assigned pipeline stage"],
    accent: "blue",
  },
  {
    id: "ai-analysis",
    step: "03",
    title: "AI-Assisted Analysis",
    subtitle: "Context & Triage",
    category: "Intelligence",
    description:
      "Server-side AI summarizes requirements, highlights missing technical details and drafts a structured internal brief for human review.",
    outputs: ["Concise scope brief", "Priority & service tags"],
    accent: "violet",
  },
  {
    id: "communication",
    step: "04",
    title: "Customer Communication",
    subtitle: "Timely Written Response",
    category: "Engage",
    description:
      "Sends branded, clear acknowledgement messages with next steps and expected response windows without requiring manual copy-pasting.",
    outputs: ["Branded acknowledgement", "Written onboarding guidance"],
    accent: "cyan",
  },
  {
    id: "appointments",
    step: "05",
    title: "Appointment Management",
    subtitle: "Optional Scheduling",
    category: "Coordinate",
    description:
      "When consultations or site inspections are needed, calendar links, reminders and intake notes synchronize across time zones.",
    outputs: ["Time-zone aware slots", "Automated pre-visit reminders"],
    accent: "blue",
  },
  {
    id: "followup",
    step: "06",
    title: "Follow-Up Automation",
    subtitle: "Consistent Pipeline Hygiene",
    category: "Nurture",
    description:
      "Scheduled written check-ins and internal team reminders ensure open quotes and proposals never stall silently.",
    outputs: ["Timed follow-up prompts", "Stale-enquiry alerts"],
    accent: "violet",
  },
  {
    id: "dashboard",
    step: "07",
    title: "Business Dashboards",
    subtitle: "Operational Visibility",
    category: "Measure",
    description:
      "Unified executive views aggregate enquiry volume, response speed, service demand and pipeline stages from connected systems.",
    outputs: ["Live pipeline summary", "Source & service breakdown"],
    accent: "cyan",
  },
];

export interface ProcessStep {
  number: string;
  title: string;
  phase: string;
  description: string;
  deliverable: string;
}

export const processSteps: ProcessStep[] = [
  {
    number: "01",
    title: "Business Discovery",
    phase: "Alignment",
    description:
      "We study your business model, target markets, service positioning, competitors and enquiry goals so every technical decision supports commercial clarity.",
    deliverable: "Discovery brief & scope alignment",
  },
  {
    number: "02",
    title: "Strategy and Planning",
    phase: "Blueprint",
    description:
      "We map information architecture, page hierarchy, conversion pathways, technical integrations and milestone timelines before writing production code.",
    deliverable: "Sitemap, technical spec & milestone schedule",
  },
  {
    number: "03",
    title: "UI/UX Design",
    phase: "Visual System",
    description:
      "We craft bespoke visual systems, editorial typography, responsive layouts and interactive prototypes calibrated to position your brand at a premium tier.",
    deliverable: "Design system & responsive interface layouts",
  },
  {
    number: "04",
    title: "Development",
    phase: "Engineering",
    description:
      "We build your platform in clean TypeScript, Next.js, Tailwind CSS and WebGL/3D where appropriate, integrating validated forms, CMS or API workflows.",
    deliverable: "Staging build & modular source repository",
  },
  {
    number: "05",
    title: "Testing and Optimization",
    phase: "Verification",
    description:
      "We test across desktop, tablet and mobile viewports, verify accessibility, keyboard navigation, form error/success paths, security headers and Core Web Vitals.",
    deliverable: "QA checklist & performance verification",
  },
  {
    number: "06",
    title: "Deployment and Handover",
    phase: "Launch",
    description:
      "We configure production deployment, domain/SSL readiness, analytics and environment variables, followed by clean repository and documentation handover.",
    deliverable: "Production release & handover guide",
  },
  {
    number: "07",
    title: "Maintenance and Growth",
    phase: "Continuity",
    description:
      "Optionally continue with scheduled updates, security monitoring, iterative page launches and new automation capabilities as your business expands.",
    deliverable: "Optional monthly care & iteration roadmap",
  },
];

export interface WhyChooseItem {
  title: string;
  description: string;
  code: string;
}

export const whyChooseItems: WhyChooseItem[] = [
  {
    code: "01",
    title: "Premium Custom Design",
    description:
      "Tailored visual systems built to command authority in competitive international markets — never bloated recycled templates.",
  },
  {
    code: "02",
    title: "Business-Oriented Architecture",
    description:
      "Every page structure, headline hierarchy and CTA pathway is designed to clarify value and encourage qualified enquiries.",
  },
  {
    code: "03",
    title: "Direct Developer Communication",
    description:
      "Communicate directly in writing with the engineers and designers executing your build — no layers of account-manager translation.",
  },
  {
    code: "04",
    title: "AI-Assisted Development Efficiency",
    description:
      "Modern AI-assisted tooling accelerates testing and boilerplate so more project budget goes into architecture, visual polish and UX.",
  },
  {
    code: "05",
    title: "Transparent Pricing",
    description:
      "Clear starting tiers and written fixed-scope quotations before work begins, with zero hidden agency retainers.",
  },
  {
    code: "06",
    title: "Clearly Defined Deliverables",
    description:
      "Every engagement specifies exact pages, integrations, revision rounds and handover artefacts upfront.",
  },
  {
    code: "07",
    title: "Responsive Interfaces",
    description:
      "Engineered mobile-first and verified across phones, tablets and wide desktop monitors with thoughtful reduced-motion fallbacks.",
  },
  {
    code: "08",
    title: "Documented Handover",
    description:
      "Clean repositories, environment variable guides and deployment instructions so you retain complete control of your digital assets.",
  },
  {
    code: "09",
    title: "Optional Ongoing Support",
    description:
      "Flexible post-launch maintenance plans available when you want ongoing updates, monitoring and technical evolution.",
  },
];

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
  heroHeadline: string;
  leadHook: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  whatsappPrefill: string;
  topServices: string[];
  faqs: MarketFaq[];
}

export const globalMarkets: GlobalMarket[] = [
  {
    id: "uk",
    slug: "uk",
    shortLabel: "UK",
    name: "United Kingdom",
    countryCode: "GB",
    hreflang: "en-GB",
    region: "Europe · Priority #1",
    priorityTier: "Priority Market",
    lat: 51.5,
    lng: -0.12,
    timezone: "GMT / BST",
    overlapWindow: "Full UK morning & early afternoon overlap (08:30 – 15:30 GMT/BST)",
    currencyHint: "Transparent fixed USD packages (approx. £790+ equivalent) with clear written scope",
    keyCities: ["London", "Manchester", "Birmingham", "Edinburgh", "Bristol", "Leeds"],
    complianceNote: "UK GDPR & PECR privacy-first enquiry architecture, WCAG 2.1 AA accessibility and Core Web Vitals speed.",
    focus:
      "Private healthcare & dental clinics, architecture & interior studios, advisory firms, SaaS teams and UK digital agencies seeking senior remote engineering.",
    heroHeadline: "High-Converting Websites, 3D Web & AI Automation for UK Businesses",
    leadHook:
      "Built remotely for London, Manchester, Birmingham, Edinburgh and nationwide UK brands — get a same-day WhatsApp or written scope without agency bloat.",
    seoTitle: "Web Development, 3D Websites & AI Automation Agency for UK Businesses",
    seoDescription:
      "TeraNova Infotech builds bespoke Next.js websites, interactive 3D WebGL experiences, full-stack web apps and AI lead automation for United Kingdom businesses. Fixed scope from $999 USD. WhatsApp +91-9372681410.",
    keywords: [
      "web development agency UK",
      "Next.js developers London",
      "3D interactive website design UK",
      "AI automation agency United Kingdom",
      "white label web development UK",
      "custom website design Manchester",
    ],
    whatsappPrefill:
      "Hi TeraNova Infotech, I am reaching out from the UK regarding a website / 3D web / AI automation project. Can we review scope and pricing?",
    topServices: [
      "Conversion-First UK Business Websites",
      "Interactive 3D & WebGL Showcases",
      "Private Clinic & Booking Systems",
      "AI Lead Triage & CRM Automation",
      "White-Label UK Agency Engineering",
    ],
    faqs: [
      {
        question: "Do you work seamlessly within UK GMT/BST business hours?",
        answer:
          "Yes. Our daily engineering schedule directly overlaps UK morning and early afternoon hours (08:30–15:30 GMT/BST), with instant WhatsApp (+91-9372681410), phone and written email updates plus live staging URLs.",
      },
      {
        question: "Are your websites engineered for UK GDPR, accessibility and local UK SEO?",
        answer:
          "Every UK build ships with consent-first enquiry forms, zero unauthorized third-party trackers, semantic UK regional SEO schema, fast UK edge CDN delivery and clean Core Web Vitals.",
      },
      {
        question: "How quickly can a UK business or London agency launch with TeraNova Infotech?",
        answer:
          "Business Launch sites ($999 USD) typically ship in 10–14 business days, while Business Accelerator ($2,499 USD) and full-stack or 3D builds follow fixed milestone schedules agreed in writing before work begins.",
      },
    ],
  },
  {
    id: "usa",
    slug: "usa",
    shortLabel: "USA",
    name: "United States",
    countryCode: "US",
    hreflang: "en-US",
    region: "North America · Priority #2",
    priorityTier: "Priority Market",
    lat: 39.8,
    lng: -98.5,
    timezone: "EST / CST / PST",
    overlapWindow: "US East & Central morning overlap + overnight sprint delivery ready by 09:00 EST",
    currencyHint: "Fixed USD pricing ($999 / $2,499 / $4,999+) — zero surprise retainers",
    keyCities: ["New York", "Austin", "San Francisco", "Miami", "Chicago", "Dallas"],
    complianceNote: "ADA-conscious accessibility, CCPA-aware consent flows, high-intent US commercial SEO and sub-second edge rendering.",
    focus:
      "Home-service operators (roofing, HVAC, dental, clinics), B2B SaaS startups, luxury real estate brands and US creative agencies needing white-label velocity.",
    heroHeadline: "Lead-Generating Websites, 3D Experiences & AI Systems for US Brands",
    leadHook:
      "Engineered for high-intent US buyers across New York, Austin, Miami, Chicago and California — transparent USD packages built to generate daily qualified enquiries.",
    seoTitle: "Custom Web Development, 3D Websites & AI Solutions for USA Businesses",
    seoDescription:
      "Partner with TeraNova Infotech for conversion-engineered US websites, interactive 3D WebGL experiences, custom Next.js applications and AI automation. Fixed USD pricing from $999. WhatsApp +91-9372681410.",
    keywords: [
      "custom web development studio USA",
      "Next.js agency United States",
      "3D website development USA",
      "AI business automation agency US",
      "white label development partner USA",
      "high converting service business website USA",
    ],
    whatsappPrefill:
      "Hi TeraNova Infotech, I am reaching out from the USA about a website, 3D experience or AI automation build. Let's discuss scope and timeline.",
    topServices: [
      "High-Converting US Lead-Gen Websites",
      "Bespoke 3D Product & Brand Experiences",
      "Full-Stack SaaS & Client Portals",
      "AI Lead Capture & Instant CRM Workflows",
      "Dedicated White-Label Agency Delivery",
    ],
    faqs: [
      {
        question: "How do overnight sprints benefit US companies and agencies?",
        answer:
          "You share written feedback or Figma updates at the end of your US workday, and fresh staging builds are waiting in your inbox or WhatsApp by 09:00 EST the next morning — cutting launch timelines sharply.",
      },
      {
        question: "Are all project quotations fixed in USD?",
        answer:
          "Yes. All packages are quoted upfront in US Dollars ($999 Business Launch, $2,499 Business Accelerator, $4,999+ Digital Transformation) with itemized deliverables and milestone sign-off.",
      },
      {
        question: "Can you integrate with US CRMs like HubSpot, GoHighLevel, Salesforce or Jobber?",
        answer:
          "Yes. We build custom webhook pipelines, automated lead routing, instant SMS/WhatsApp alerts and AI qualification flows connected cleanly to your existing CRM stack.",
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
    region: "North America · Priority #3",
    priorityTier: "Priority Market",
    lat: 43.65,
    lng: -79.38,
    timezone: "EST / MST / PST",
    overlapWindow: "Toronto & Montreal morning overlap + fast async daily milestones across Vancouver & Calgary",
    currencyHint: "Fixed USD packages with transparent written scoping and no agency overhead",
    keyCities: ["Toronto", "Vancouver", "Montreal", "Calgary", "Ottawa", "Edmonton"],
    complianceNote: "PIPEDA-aligned data handling, CASL-aware form consent, WCAG 2.1 AA / AODA accessibility readiness and Canadian SEO targeting.",
    focus:
      "Canadian healthcare & dental clinics, trades & home-service companies, real estate groups, e-commerce brands and Toronto/Vancouver digital consultancies.",
    heroHeadline: "Conversion-Focused Websites, 3D Web & AI Automation for Canada",
    leadHook:
      "Serving ambitious companies across Toronto, Vancouver, Montreal, Calgary and Ottawa with premium engineering, clear milestones and instant WhatsApp support.",
    seoTitle: "Web Development, 3D Interactive Websites & AI Automation for Canada",
    seoDescription:
      "TeraNova Infotech delivers bespoke websites, 3D WebGL experiences, e-commerce storefronts and AI workflow automation for Canadian businesses in Toronto, Vancouver, Montreal and Calgary. WhatsApp +91-9372681410.",
    keywords: [
      "web development agency Canada",
      "Next.js developers Toronto",
      "custom website design Vancouver",
      "AI automation solutions Canada",
      "3D interactive web design Canada",
      "white label web development Canada",
    ],
    whatsappPrefill:
      "Hi TeraNova Infotech, I am reaching out from Canada regarding a new website, redesign or AI automation project. Could you share availability and scope?",
    topServices: [
      "Canadian Service & Clinic Lead Websites",
      "Interactive 3D & Modern Next.js Builds",
      "E-commerce & Multi-Region Storefronts",
      "AI Enquiry Automation & CRM Sync",
      "White-Label Canadian Agency Support",
    ],
    faqs: [
      {
        question: "Do you build AODA / WCAG-accessible and PIPEDA-conscious websites for Canada?",
        answer:
          "Yes. Every Canadian website incorporates semantic landmarks, keyboard navigation, accessible contrast ratios, explicit consent checkboxes and clean privacy-first data pipelines.",
      },
      {
        question: "Can we communicate directly on WhatsApp, phone or email from Toronto or Vancouver?",
        answer:
          "Absolutely. Reach our engineering lead directly on WhatsApp or phone at +91-9372681410, or email teranova.digital@gmail.com for a written scope and free website audit.",
      },
      {
        question: "Do you support bilingual English/French architecture for Quebec and national Canadian brands?",
        answer:
          "Yes. Our Next.js App Router architecture cleanly supports localized multi-language routing, hreflang tags and separate conversion funnels for English and French audiences.",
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
    region: "Oceania",
    priorityTier: "International Market",
    lat: -33.86,
    lng: 151.2,
    timezone: "AEST / AWST",
    overlapWindow: "Direct Sydney, Melbourne & Perth daytime collaboration (4.5–5.5 hr overlap daily)",
    currencyHint: "Fixed USD packages delivering high ROI versus local agency day rates",
    keyCities: ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide"],
    complianceNote: "Australian Privacy Principles (APP) aligned lead capture, fast Asia-Pacific edge hosting and local Australian SEO.",
    focus:
      "Allied health & physio clinics, construction & roofing specialists, real estate teams and boutique agencies across Sydney, Melbourne and Brisbane.",
    heroHeadline: "High-Performance Websites, 3D Web & AI Automation for Australia",
    leadHook:
      "Direct daytime overlap with Sydney, Melbourne, Brisbane and Perth — engineered for fast mobile conversions, local Google visibility and daily lead flow.",
    seoTitle: "Web Development, 3D Websites & AI Solutions for Australian Businesses",
    seoDescription:
      "Bespoke Next.js websites, interactive 3D web showcases, full-stack software and AI automation built remotely for businesses in Sydney, Melbourne, Brisbane and Perth. Contact +91-9372681410.",
    keywords: [
      "web development studio Australia",
      "Next.js agency Sydney Melbourne",
      "3D website design Australia",
      "AI business automation Australia",
    ],
    whatsappPrefill:
      "Hi TeraNova Infotech, I am contacting you from Australia about a website or AI automation project. Can we review scope?",
    topServices: [
      "Australian Clinic & Trade Lead Websites",
      "Interactive 3D Brand Experiences",
      "Custom Full-Stack Booking Portals",
      "AI Lead Qualification & Follow-up",
    ],
    faqs: [
      {
        question: "How closely do our working hours overlap with Sydney and Melbourne?",
        answer:
          "We share strong same-day overlap with AEST/AEDT and AWST business hours, allowing rapid WhatsApp (+91-9372681410) and email reviews without overnight delays.",
      },
      {
        question: "Will our website load fast for visitors across Australia?",
        answer:
          "Yes. We deploy on global edge networks with Australian edge PoPs (Sydney, Melbourne, Perth), compressed WebP/AVIF media and optimized Next.js server rendering.",
      },
      {
        question: "Can you audit our current Australian website before quoting?",
        answer:
          "Yes — submit your URL via our Free Website Audit form or message us on WhatsApp at +91-9372681410 for a written breakdown of speed, SEO and conversion wins.",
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
    region: "Middle East",
    priorityTier: "International Market",
    lat: 25.2,
    lng: 55.27,
    timezone: "GST (UTC+4)",
    overlapWindow: "Near-identical working day with Dubai & Abu Dhabi (just 1.5 hrs apart)",
    currencyHint: "Fixed USD packages built for luxury positioning and international investor trust",
    keyCities: ["Dubai", "Abu Dhabi", "Sharjah", "DIFC", "Business Bay"],
    complianceNote: "Ultra-premium luxury UI craft, instant WhatsApp lead routing (essential for UAE buyers) and Middle East edge CDN speed.",
    focus:
      "Luxury real estate brokers, hospitality & interior architecture studios, private clinics and high-growth technology ventures in Dubai & Abu Dhabi.",
    heroHeadline: "Luxury 3D Websites, Full-Stack Platforms & AI Automation for Dubai & UAE",
    leadHook:
      "Ultra-refined visual polish paired with instant WhatsApp conversion funnels built for Dubai and Abu Dhabi decision-makers.",
    seoTitle: "Luxury 3D Web Design, Next.js Development & AI Automation in Dubai & UAE",
    seoDescription:
      "Cinematic 3D websites, bespoke Next.js platforms and AI lead automation tailored for Dubai, Abu Dhabi and UAE luxury real estate, hospitality and enterprise brands. WhatsApp +91-9372681410.",
    keywords: [
      "luxury web design Dubai",
      "3D website development UAE",
      "AI automation agency Dubai",
      "Next.js web development Abu Dhabi",
    ],
    whatsappPrefill:
      "Hi TeraNova Infotech, I am reaching out from Dubai / UAE regarding a luxury website, 3D experience or AI solution. Let's connect.",
    topServices: [
      "Luxury Real Estate & Hospitality 3D Sites",
      "WhatsApp-First UAE Lead Funnels",
      "Custom Web Portals & Client Dashboards",
      "AI Concierge & CRM Automation",
    ],
    faqs: [
      {
        question: "Why is TeraNova a strong fit for Dubai and Abu Dhabi brands?",
        answer:
          "We operate just 1.5 hours from Gulf Standard Time (GST), delivering real-time daytime collaboration on WhatsApp (+91-9372681410), luxury visual craft and high-converting lead capture.",
      },
      {
        question: "Can you integrate instant WhatsApp lead capture and CRM notifications?",
        answer:
          "Yes. For UAE markets where WhatsApp drives rapid deal velocity, we engineer direct WhatsApp triggers alongside structured CRM and email lead capture.",
      },
      {
        question: "Do you support multi-currency or English/Arabic RTL layouts when required?",
        answer:
          "Yes. We architect clean RTL-ready layouts and localized routes whenever a UAE business needs bilingual English and Arabic digital experiences.",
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
    region: "Southeast Asia",
    priorityTier: "International Market",
    lat: 1.35,
    lng: 103.82,
    timezone: "SGT (UTC+8)",
    overlapWindow: "Strong same-day business overlap with Singapore (only 2.5 hrs difference)",
    currencyHint: "Transparent fixed USD pricing for fast-moving APAC startups and consultancies",
    keyCities: ["Singapore CBD", "Marina Bay", "One-North", "Jurong East"],
    complianceNote: "PDPA-conscious data minimization, enterprise-grade TypeScript security headers and ultra-low-latency APAC edge delivery.",
    focus:
      "Regional SaaS companies, fintech & B2B advisory firms, specialist clinics and cross-border commerce teams operating from Singapore.",
    heroHeadline: "Enterprise-Grade Web Engineering, 3D Web & AI Solutions for Singapore",
    leadHook:
      "High-trust technical execution, sub-second APAC performance and structured written delivery for Singapore B2B, SaaS and commercial leaders.",
    seoTitle: "Web Development, Interactive 3D Websites & AI Solutions for Singapore",
    seoDescription:
      "TeraNova Infotech partners with Singapore startups, SaaS companies and professional firms for Next.js web applications, 3D product showcases and AI automation. Contact +91-9372681410.",
    keywords: [
      "Next.js development studio Singapore",
      "3D interactive web design Singapore",
      "AI automation services Singapore",
      "full stack web application agency Singapore",
    ],
    whatsappPrefill:
      "Hi TeraNova Infotech, I am contacting you from Singapore regarding a website, SaaS product or AI automation build.",
    topServices: [
      "B2B SaaS & Corporate Flagship Sites",
      "Interactive 3D Product Showcases",
      "Full-Stack Portals & API Integrations",
      "AI Workflow & Document Automation",
    ],
    faqs: [
      {
        question: "How does collaboration work for Singapore B2B and SaaS teams?",
        answer:
          "With only a 2.5-hour timezone difference from SGT, you receive same-day responses via WhatsApp (+91-9372681410), Slack or email and weekly staging previews.",
      },
      {
        question: "Do you sign NDAs and hand over 100% of source code?",
        answer:
          "Yes. NDA execution is available before technical discovery, and upon final milestone sign-off your team receives full ownership of the Git repository, assets and deployment documentation.",
      },
      {
        question: "Can you optimize our site for both Singapore and broader APAC/Global search?",
        answer:
          "Yes. We implement structured schema, clean semantic hierarchy, hreflang targeting and fast Singapore edge CDN delivery.",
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
    region: "South Asia",
    priorityTier: "International Market",
    lat: 19.07,
    lng: 72.87,
    timezone: "IST (UTC+5:30)",
    overlapWindow: "Direct IST business hours (09:30 – 20:00 IST) with instant phone & WhatsApp access",
    currencyHint: "International-grade engineering craft for export-focused and high-growth Indian brands",
    keyCities: ["Mumbai", "Bengaluru", "Delhi NCR", "Pune", "Hyderabad", "Ahmedabad"],
    complianceNote: "DPDP-conscious privacy flows, world-class global UX benchmarks and full-stack cloud scalability.",
    focus:
      "Global engineering collaboration hub, export-oriented B2B enterprises, SaaS founders, luxury brands and technology-led Indian businesses.",
    heroHeadline: "Global-Standard 3D Websites, Full-Stack Apps & AI Systems in India",
    leadHook:
      "Export-grade cinematic design and full-stack software built for Indian founders, SaaS teams and enterprises competing on the world stage.",
    seoTitle: "Premium 3D Web Design, Full-Stack Development & AI Studio in India",
    seoDescription:
      "TeraNova Infotech builds international-grade Next.js websites, interactive 3D experiences, full-stack software and AI automation for ambitious Indian and global businesses. Call or WhatsApp +91-9372681410.",
    keywords: [
      "3D web development studio India",
      "Next.js full stack agency India",
      "AI business automation India",
      "premium website design Mumbai Bengaluru",
    ],
    whatsappPrefill:
      "Hi TeraNova Infotech, I am reaching out from India to discuss a premium website, 3D web experience or AI automation project.",
    topServices: [
      "International-Grade Export Websites",
      "Cinematic 3D & WebGL Experiences",
      "Full-Stack Web & Mobile Platforms",
      "AI Assistants & Business Automation",
    ],
    faqs: [
      {
        question: "Can we connect directly by phone or WhatsApp in IST?",
        answer:
          "Yes. Call or message us directly on +91-9372681410 or email teranova.digital@gmail.com for rapid project scoping and transparent milestones.",
      },
      {
        question: "Do you help Indian B2B and SaaS brands position for UK, US and Canadian buyers?",
        answer:
          "Yes. Because our core focus is winning international buyers in the UK, USA and Canada, we bring that exact conversion architecture, visual polish and copy precision to export-focused Indian companies.",
      },
      {
        question: "What technology stack do you use for scalable web applications?",
        answer:
          "We specialize in Next.js, React, TypeScript, Three.js / WebGL, Node.js, PostgreSQL, modern headless CMS platforms and custom AI / API automation workflows.",
      },
    ],
  },
];

export function getMarketBySlug(slug: string): GlobalMarket | undefined {
  return globalMarkets.find((m) => m.slug === slug || m.id === slug);
}

export interface PricingTier {
  id: string;
  name: string;
  priceLabel: string;
  startingAmount: number;
  tagline: string;
  highlighted?: boolean;
  badge?: string;
  features: string[];
  ctaLabel: string;
}

export const pricingTiers: PricingTier[] = [
  {
    id: "business-launch",
    name: "Business Launch",
    priceLabel: "Starting at $999 USD",
    startingAmount: 999,
    tagline:
      "A sharp, credible flagship website for emerging businesses and specialist service providers.",
    features: [
      "Up to five custom-designed pages",
      "Responsive mobile-first design",
      "Validated enquiry forms with spam protection",
      "Basic on-page technical SEO setup",
      "Two structured revision rounds",
      "Clean deployment & handover documentation",
    ],
    ctaLabel: "Enquire for Business Launch",
  },
  {
    id: "business-accelerator",
    name: "Business Accelerator",
    priceLabel: "Starting at $2,499 USD",
    startingAmount: 2499,
    tagline:
      "Elevated custom design, interactive visual polish and integrated conversion workflows for scaling brands.",
    highlighted: true,
    badge: "Most Popular for Growing Brands",
    features: [
      "Up to ten custom-designed pages",
      "Premium custom brand & visual design system",
      "Advanced visual experiences & smooth motion",
      "Booking or quotation workflow integration",
      "Analytics & event tracking integration",
      "Core Web Vitals performance optimization",
      "Three structured revision rounds",
    ],
    ctaLabel: "Enquire for Business Accelerator",
  },
  {
    id: "digital-transformation",
    name: "Digital Transformation",
    priceLabel: "Starting at $4,999 USD",
    startingAmount: 4999,
    tagline:
      "Bespoke 3D interactive experiences, full-stack web architecture and scoped AI or automation systems.",
    features: [
      "Custom software & scalable web architecture",
      "Advanced 3D & interactive WebGL experiences",
      "Scoped CRM, booking or business integrations",
      "AI-assisted triage & business automation workflows",
      "Custom full-stack development requirements",
      "Comprehensive QA, security hardening & documentation",
    ],
    ctaLabel: "Scope a Custom Transformation",
  },
];

export interface MaintenancePlan {
  id: string;
  name: string;
  price: string;
  summary: string;
  features: string[];
}

export const maintenancePlans: MaintenancePlan[] = [
  {
    id: "essential-care",
    name: "Essential Care",
    price: "$149 / month USD",
    summary: "Security, dependency hygiene and uptime peace of mind for Brochure & Launch sites.",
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
    price: "$349 / month USD",
    summary: "Proactive performance tuning and ongoing page iterations for active commercial websites.",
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
    price: "Custom Monthly Scope",
    summary: "Ongoing full-stack feature development, automation extensions and white-label support.",
    features: [
      "Scoped monthly engineering hours",
      "CRM, AI & automation workflow maintenance",
      "Staging previews & release management",
      "Direct async developer channel",
    ],
  },
];
