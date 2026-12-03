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

export interface GlobalMarket {
  id: string;
  name: string;
  region: string;
  lat: number;
  lng: number;
  timezone: string;
  focus: string;
}

export const globalMarkets: GlobalMarket[] = [
  {
    id: "usa",
    name: "United States",
    region: "North America",
    lat: 39.8,
    lng: -98.5,
    timezone: "EST / CST / PST",
    focus: "High-growth service firms, SaaS startups & agency white-label partners",
  },
  {
    id: "uk",
    name: "United Kingdom",
    region: "Europe",
    lat: 51.5,
    lng: -0.12,
    timezone: "GMT / BST",
    focus: "Boutique clinics, advisory practices, interior studios & digital consultancies",
  },
  {
    id: "canada",
    name: "Canada",
    region: "North America",
    lat: 43.65,
    lng: -79.38,
    timezone: "EST / PST",
    focus: "Home services, healthcare practices, e-commerce & B2B technology brands",
  },
  {
    id: "australia",
    name: "Australia",
    region: "Oceania",
    lat: -33.86,
    lng: 151.2,
    timezone: "AEST / AWST",
    focus: "Allied health clinics, construction specialists, real estate & agencies",
  },
  {
    id: "uae",
    name: "United Arab Emirates",
    region: "Middle East",
    lat: 25.2,
    lng: 55.27,
    timezone: "GST (UTC+4)",
    focus: "Luxury real estate, hospitality, interior architecture & technology ventures",
  },
  {
    id: "singapore",
    name: "Singapore",
    region: "Southeast Asia",
    lat: 1.35,
    lng: 103.82,
    timezone: "SGT (UTC+8)",
    focus: "Regional SaaS companies, professional services & cross-border commerce",
  },
  {
    id: "india",
    name: "India",
    region: "South Asia",
    lat: 19.07,
    lng: 72.87,
    timezone: "IST (UTC+5:30)",
    focus: "Global engineering collaboration hub & technology-led export businesses",
  },
];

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
