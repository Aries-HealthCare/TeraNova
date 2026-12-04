export interface PortfolioProject {
  slug: string;
  name: string;
  industry: string;
  industrySlug: string;
  isConcept: true;
  conceptBadge: string;
  tagline: string;
  summary: string;
  image: string;
  imageAlt: string;
  palette: [string, string, string];
  accentHex: string;
  previewDomain: string;
  previewHeadline: string;
  previewSubheadline: string;
  previewCta: string;
  previewHighlights: string[];
  timeline: string;
  startingPackage: string;
  targetMarkets: string;
  engineeringBenchmarks: [string, string, string];
  conversionBlueprint: {
    step: string;
    title: string;
    detail: string;
  }[];
  pagesDesigned: string[];
  designObjectives: string[];
  proposedFunctionality: string[];
  visualDirection: string;
  technicalApproach: string[];
  deliverableScope: string[];
}

export const portfolioProjects: PortfolioProject[] = [
  {
    slug: "motionpeak-physiotherapy",
    name: "MotionPeak Physiotherapy",
    industry: "Healthcare & Sports Physiotherapy",
    industrySlug: "healthcare-physiotherapy",
    isConcept: true,
    conceptBadge: "Original Studio Concept",
    tagline: "Biomechanics-led digital clinic experience designed for effortless patient booking.",
    summary:
      "An original TeraNova Infotech concept exploring how a modern sports physiotherapy and rehabilitation clinic can pair calm architectural aesthetics with condition-guided appointment booking.",
    image: "/images/portfolio/motionpeak-physiotherapy.jpg",
    imageAlt:
      "Architectural interior concept for MotionPeak Physiotherapy featuring travertine stone, oak slats and natural daylight",
    palette: ["#101828", "#2B6CB0", "#E8DFD5"],
    accentHex: "#38BDF8",
    previewDomain: "concept / motionpeak-physio",
    previewHeadline: "Precision Recovery. Engineered Around Your Movement.",
    previewSubheadline:
      "Sports rehabilitation, biomechanical assessment and personalised physiotherapy plans.",
    previewCta: "Book Assessment",
    previewHighlights: [
      "Condition-led treatment selector",
      "Real-time practitioner availability UX",
      "Mobile-first patient intake flow",
    ],
    timeline: "2 – 3 Weeks",
    startingPackage: "Business Accelerator ($2,499 USD)",
    targetMarkets: "UK · USA · Canada · Australia",
    engineeringBenchmarks: ["< 1.0s Mobile LCP", "3-Click Booking UX", "WCAG 2.1 AA Ready"],
    conversionBlueprint: [
      {
        step: "01 · Instant Clarity",
        title: "Symptom-First Entry Navigation",
        detail: "Visitors pick their exact injury or pain area directly above the fold instead of hunting through dense clinical menus.",
      },
      {
        step: "02 · Clinical Trust",
        title: "Serene Architectural Credibility",
        detail: "Warm studio photography and structured practitioner credentials remove hospital anxiety and elevate private-clinic value.",
      },
      {
        step: "03 · Fast Capture",
        title: "3-Step Assessment & WhatsApp Triage",
        detail: "Separates new assessments from follow-ups, routing structured patient briefs straight to reception with zero friction.",
      },
    ],
    pagesDesigned: [
      "Flagship Clinic Home",
      "Condition & Injury Directory",
      "Treatment Detail Pages",
      "Practitioner Bios & Credentials",
      "3-Step Booking & Intake Drawer",
    ],
    designObjectives: [
      "Replace sterile, intimidating medical templates with a serene, architectural hospitality tone.",
      "Allow injured or recovering visitors to identify relevant treatments in under three clicks.",
      "Maintain high typographic contrast and large tap targets for accessible mobile use.",
    ],
    proposedFunctionality: [
      "Interactive body-region and condition navigator linking to tailored treatment explanations.",
      "Frictionless appointment request flow separating initial assessments from follow-up sessions.",
      "Practitioner credential cards with specialisations and clinic location guidance.",
      "Automated confirmation and pre-appointment preparation checklist workflow.",
    ],
    visualDirection:
      "Warm travertine and soft daylight photography balanced against deep slate typography, structured grid cadence, and restrained cyan clinical accents that reinforce precision without feeling cold.",
    technicalApproach: [
      "Next.js App Router with static generation for every treatment and condition route",
      "Responsive image pipeline with art-directed desktop, tablet and mobile crops",
      "Structured MedicalClinic & FAQ schema architecture (ready for verified clinic details)",
      "Accessible multi-step booking drawer with server-side validation",
    ],
    deliverableScope: [
      "Brand digital direction",
      "Responsive UX/UI system",
      "Condition-based page architecture",
      "Booking & intake flow blueprint",
    ],
  },
  {
    slug: "ivory-dental-studio",
    name: "Ivory Dental Studio",
    industry: "Cosmetic & Restorative Dentistry",
    industrySlug: "dental-clinics",
    isConcept: true,
    conceptBadge: "Original Studio Concept",
    tagline: "Serene luxury sanctuary positioning for high-trust cosmetic dental consultations.",
    summary:
      "An original studio concept showcasing how an upscale boutique dental studio can reduce patient apprehension and elevate cosmetic treatment enquiries through editorial restraint.",
    image: "/images/portfolio/ivory-dental-studio.jpg",
    imageAlt:
      "Minimalist luxury dental studio concept featuring sculpted ivory arches and warm alabaster lighting",
    palette: ["#151314", "#C8B6A6", "#F7F3EE"],
    accentHex: "#C4B5FD",
    previewDomain: "concept / ivory-dental",
    previewHeadline: "Quiet Precision in Cosmetic & Restorative Dentistry.",
    previewSubheadline:
      "Digital smile design, porcelain artistry and calm preventive care in a boutique sanctuary.",
    previewCta: "Request Consultation",
    previewHighlights: [
      "Calm consultation-first navigation",
      "Structured treatment & finance clarity",
      "Private smile-assessment enquiry form",
    ],
    timeline: "2 – 3 Weeks",
    startingPackage: "Business Accelerator ($2,499 USD)",
    targetMarkets: "UK · USA · Canada · UAE",
    engineeringBenchmarks: ["Hospitality-Grade UI", "Private Intake Flow", "Local Dental SEO"],
    conversionBlueprint: [
      {
        step: "01 · Luxury Positioning",
        title: "Zero-Anxiety Boutique First Impression",
        detail: "Alabaster & warm-gold art direction immediately signals high-trust cosmetic artistry worthy of veneers, implants and aligners.",
      },
      {
        step: "02 · Treatment Transparency",
        title: "Guided Procedure & Finance Journeys",
        detail: "Each high-ticket cosmetic service explains visit steps, comfort care and flexible payment clarity before asking for contact details.",
      },
      {
        step: "03 · High-Intent Leads",
        title: "Confidential Smile-Consultation Desk",
        detail: "Captures treatment interest, urgency and preferred reply channel (WhatsApp, phone or email) for front-desk follow-up.",
      },
    ],
    pagesDesigned: [
      "Boutique Studio Home",
      "Cosmetic & Implant Pathways",
      "Smile Gallery Framework",
      "Patient Comfort & Finance Guide",
      "Private Consultation Intake",
    ],
    designObjectives: [
      "Communicate boutique luxury and clinical meticulousness from the initial viewport.",
      "Demystify cosmetic procedures with step-by-step visit expectations and transparent FAQs.",
      "Guide prospective patients smoothly toward a low-pressure private consultation request.",
    ],
    proposedFunctionality: [
      "Dedicated treatment journeys for aligners, porcelain veneers, implants and preventive care.",
      "Interactive before-and-after comparison framework ready for verified, consented clinical photography.",
      "Confidential consultation intake capturing treatment goals and preferred communication method.",
      "CRM-ready front-desk notification workflow for timely written responses.",
    ],
    visualDirection:
      "Editorial hospitality palette pairing sculpted alabaster surfaces, warm neutral tones and ultra-clean spacing with refined serif/sans typographic contrast and soft ambient illumination.",
    technicalApproach: [
      "Modular Next.js component architecture with reusable treatment storytelling blocks",
      "Privacy-focused form encryption and server-side validation",
      "Optimized responsive imagery and smooth scroll transitions respecting reduced motion",
      "Clean semantic HTML and local technical SEO readiness",
    ],
    deliverableScope: [
      "Luxury clinic visual system",
      "Treatment journey templates",
      "Consultation capture UX",
      "Technical SEO foundation",
    ],
  },
  {
    slug: "apex-roofing-solutions",
    name: "Apex Roofing Solutions",
    industry: "Roofing & Architectural Construction",
    industrySlug: "roofing-construction",
    isConcept: true,
    conceptBadge: "Original Studio Concept",
    tagline: "Architectural authority and guided quote capture for modern roofing contractors.",
    summary:
      "An original concept demonstrating how residential and commercial roofing specialists can move beyond generic contractor templates to command higher-value architectural projects.",
    image: "/images/portfolio/apex-roofing-solutions.jpg",
    imageAlt:
      "Contemporary custom home at twilight showcasing a standing-seam architectural metal roof",
    palette: ["#090D16", "#3478F6", "#94A3B8"],
    accentHex: "#3478F6",
    previewDomain: "concept / apex-roofing",
    previewHeadline: "Architectural Roofing Built for Decades of Protection.",
    previewSubheadline:
      "Standing-seam metal, architectural slate and commercial roofing systems engineered with precision.",
    previewCta: "Schedule Roof Inspection",
    previewHighlights: [
      "Guided inspection & quote scope flow",
      "Material & system comparison cards",
      "Residential & commercial split journeys",
    ],
    timeline: "2 – 3 Weeks",
    startingPackage: "Business Accelerator ($2,499 USD)",
    targetMarkets: "USA · Canada · UK · Australia",
    engineeringBenchmarks: ["Guided Quote Capture", "CRM Webhook Ready", "Storm-Mobile Speed"],
    conversionBlueprint: [
      {
        step: "01 · Authority Shift",
        title: "Architectural Standing Over Local Templates",
        detail: "Twilight standing-seam visuals and disciplined engineering typography justify premium project quotes on sight.",
      },
      {
        step: "02 · Smart Qualification",
        title: "Urgent Repair vs. Replacement Split",
        detail: "Routes emergency storm leaks separately from high-margin architectural metal and commercial roof replacements.",
      },
      {
        step: "03 · Estimator Briefs",
        title: "Pre-Qualified Inspection Requests",
        detail: "Collects property type, material interest and postcode/ZIP upfront so sales teams arrive ready to close.",
      },
    ],
    pagesDesigned: [
      "Architectural Roofing Home",
      "Standing-Seam & Slate Guides",
      "Commercial Roofing Hub",
      "Guided Roof Inspection Estimator",
      "Service-Area Local SEO Pages",
    ],
    designObjectives: [
      "Differentiate immediately from crowded, low-trust local contractor templates.",
      "Separate urgent storm-repair enquiries from planned architectural roof replacements.",
      "Equip estimators with structured property and roof-type context before site visits.",
    ],
    proposedFunctionality: [
      "Multi-step roof inspection request capturing property category, roof material and urgency.",
      "Visual material guide comparing standing-seam metal, architectural shingle and flat commercial membranes.",
      "Project portfolio layout designed for verified project photography and specification notes.",
      "Automated lead routing to regional estimating teams with instant client confirmation.",
    ],
    visualDirection:
      "Dramatic twilight architectural photography, crisp charcoal-and-slate surfaces, disciplined geometric framing and cyber-blue technical highlights that evoke structural engineering rigor.",
    technicalApproach: [
      "Fast static service-area and material pages built in Next.js & TypeScript",
      "Multi-step client + server validated quote workflow with bot protection",
      "Mobile-first tap targets and sticky inspection CTA for on-the-go homeowners",
      "Webhook integration pattern for contractor CRM platforms",
    ],
    deliverableScope: [
      "Brand elevation design system",
      "Guided quote estimator UX",
      "Service & material pages",
      "CRM webhook architecture",
    ],
  },
  {
    slug: "primeflow-hvac",
    name: "PrimeFlow HVAC",
    industry: "HVAC & Smart Climate Engineering",
    industrySlug: "hvac-plumbing",
    isConcept: true,
    conceptBadge: "Original Studio Concept",
    tagline: "Smart climate-control positioning paired with structured service dispatch workflows.",
    summary:
      "An original TeraNova Infotech concept designed for high-efficiency HVAC and mechanical engineering firms offering both residential climate upgrades and commercial maintenance.",
    image: "/images/portfolio/primeflow-hvac.jpg",
    imageAlt:
      "Minimalist modern interior featuring recessed linear HVAC diffusers and a dark-glass smart thermostat",
    palette: ["#060B14", "#00D9FF", "#334155"],
    accentHex: "#00D9FF",
    previewDomain: "concept / primeflow-hvac",
    previewHeadline: "Silent, Intelligent Climate Engineering for Modern Spaces.",
    previewSubheadline:
      "High-efficiency heat pumps, architectural ducted systems and rapid diagnostic servicing.",
    previewCta: "Request System Quote",
    previewHighlights: [
      "Urgent repair vs. upgrade routing",
      "Interactive system-scope intake",
      "Annual maintenance plan showcase",
    ],
    timeline: "3 – 4 Weeks",
    startingPackage: "Digital Transformation ($4,999 USD)",
    targetMarkets: "USA · Canada · UK · Australia",
    engineeringBenchmarks: ["Dual-Intent Funnel", "Automated Dispatch", "Sub-Second Mobile"],
    conversionBlueprint: [
      {
        step: "01 · Dual-Path Hero",
        title: "Instant Triage for Repairs & Upgrades",
        detail: "Homeowners with a broken unit book urgent dispatch in seconds while renovation buyers explore quiet heat-pump systems.",
      },
      {
        step: "02 · Recurring Revenue",
        title: "Structured Annual Care Plan Showcase",
        detail: "Turns one-off seasonal callouts into predictable recurring maintenance memberships with clear checklist transparency.",
      },
      {
        step: "03 · Zero Missed Calls",
        title: "Automated CRM & WhatsApp Dispatch",
        detail: "Captures zone count, property size and urgency online and triggers instant team alerts with zero manual back-and-forth.",
      },
    ],
    pagesDesigned: [
      "Smart Climate Flagship Home",
      "Heat-Pump & Ducted Systems",
      "Emergency Dispatch Intake",
      "Annual Care Plan Comparison",
      "Commercial HVAC Engineering",
    ],
    designObjectives: [
      "Present HVAC engineering as a refined architectural comfort discipline.",
      "Make urgent service requests immediate while giving upgrade buyers deep technical clarity.",
      "Reduce back-and-forth calls by collecting property size and current system details online.",
    ],
    proposedFunctionality: [
      "Dual-intent hero navigation separating urgent repairs from new system quotations.",
      "Guided system-quote form capturing building type, zone count and preferred efficiency tier.",
      "Clear seasonal maintenance plan breakdown with transparent scope checklists.",
      "Automated CRM ticket creation and appointment confirmation messaging workflow.",
    ],
    visualDirection:
      "Cool architectural slate, crisp glass interfaces and subtle luminous-cyan accents inspired by precision thermal telemetry and modern smart-home hardware.",
    technicalApproach: [
      "Next.js App Router with modular landing templates per climate service",
      "Interactive client-side scope selector with Zod-validated API submission",
      "Lightweight animated airflow and telemetry diagrams with reduced-motion support",
      "Performance-tuned assets for fast mobile access during urgent service searches",
    ],
    deliverableScope: [
      "Technical brand interface",
      "Dual-intent conversion UX",
      "Maintenance plan templates",
      "Automation pipeline blueprint",
    ],
  },
  {
    slug: "aurelia-interiors",
    name: "Aurelia Interiors",
    industry: "Luxury Interior Architecture",
    industrySlug: "interior-design",
    isConcept: true,
    conceptBadge: "Original Studio Concept",
    tagline: "Gallery-calibre spatial storytelling for residential and hospitality interior studios.",
    summary:
      "An original studio concept illustrating how a luxury interior architecture practice can showcase bespoke residences with editorial calm, generous whitespace and a refined commissioning workflow.",
    image: "/images/portfolio/aurelia-interiors.jpg",
    imageAlt:
      "Double-height luxury penthouse living salon with fluted walnut walls, travertine fireplace and sculptural seating",
    palette: ["#0D0B0A", "#A88968", "#F4EFEA"],
    accentHex: "#A78BFA",
    previewDomain: "concept / aurelia-interiors",
    previewHeadline: "Sculpted Interiors Defined by Light, Material and Proportion.",
    previewSubheadline:
      "Bespoke residential architecture, penthouses and boutique hospitality interiors.",
    previewCta: "Begin a Commission",
    previewHighlights: [
      "Full-bleed editorial residence lookbooks",
      "Material & architectural brief storytelling",
      "Private commissioning enquiry flow",
    ],
    timeline: "3 – 4 Weeks",
    startingPackage: "Digital Transformation ($4,999 USD)",
    targetMarkets: "UK · USA · UAE · Canada",
    engineeringBenchmarks: ["Gallery-Grade AVIF/WebP", "Cinematic Motion", "Private Brief Desk"],
    conversionBlueprint: [
      {
        step: "01 · Gallery Immersion",
        title: "Architectural Monograph Presentation",
        detail: "Generous negative space, warm bronze lighting and restrained serif cadence position the studio for seven-figure commissions.",
      },
      {
        step: "02 · Spatial Storytelling",
        title: "Filterable Residence & Hospitality Lookbooks",
        detail: "Showcases material boards, floor-plan philosophy and lighting detail so discerning clients feel the studio's discipline.",
      },
      {
        step: "03 · Aligned Briefs",
        title: "Curated Private Commissioning Form",
        detail: "Filters for location, architectural stage, scope and target timeline so principals spend time only on serious enquiries.",
      },
    ],
    pagesDesigned: [
      "Editorial Studio Flagship",
      "Filterable Project Lookbook",
      "Single Residence Monograph",
      "Studio Methodology & Materiality",
      "Private Commission Brief",
    ],
    designObjectives: [
      "Let architectural photography breathe through disciplined grids and generous negative space.",
      "Articulate the studio's design methodology from spatial concept to turnkey styling.",
      "Attract aligned residential and hospitality briefs via a curated commissioning form.",
    ],
    proposedFunctionality: [
      "Editorial project index filterable by residential, penthouse and hospitality typologies.",
      "Immersive single-project lookbook pages featuring material palettes and spatial narratives.",
      "Multi-field commissioning brief capturing project location, scope, architectural stage and timeline.",
      "Seamless page transitions and optional interactive 3D spatial previews.",
    ],
    visualDirection:
      "Architectural gallery composition combining warm bronze-lit photography, deep obsidian frames, whisper-thin hairlines and choreographed scroll pacing.",
    technicalApproach: [
      "Next.js with responsive AVIF/WebP image optimization for gallery fidelity",
      "Smooth Motion layout transitions and subtle parallax strictly gated by reduced-motion preferences",
      "Clean CMS-ready data layer for ongoing portfolio additions",
      "Semantic Open Graph previews for press and client sharing",
    ],
    deliverableScope: [
      "Editorial design language",
      "Interactive lookbook layouts",
      "Commissioning brief workflow",
      "Performance-optimized image gallery",
    ],
  },
];

export function getPortfolioBySlug(slug: string): PortfolioProject | undefined {
  return portfolioProjects.find((project) => project.slug === slug);
}
