export interface IndustryItem {
  slug: string;
  name: string;
  shortName: string;
  category: string;
  tagline: string;
  summary: string;
  challenges: string[];
  solutions: string[];
  keyCapabilities: string[];
  recommendedServiceSlugs: string[];
  relatedConceptSlug?: string;
}

export const industriesData: IndustryItem[] = [
  {
    slug: "healthcare-physiotherapy",
    name: "Healthcare and Physiotherapy",
    shortName: "Healthcare & Physio",
    category: "Clinical & Allied Health",
    tagline: "Calm, trustworthy patient journeys from first search to confirmed appointment.",
    summary:
      "Patients judge clinical professionalism within seconds. We design serene, accessible clinic websites that clearly explain treatment pathways, practitioner credentials and effortless online booking.",
    challenges: [
      "Outdated templates that undermine clinical trust and clarity.",
      "Confusing treatment descriptions that make patients hesitate to book.",
      "Poor mobile experience for patients searching while in discomfort.",
    ],
    solutions: [
      "Condition-led navigation helping patients quickly identify relevant treatments.",
      "Streamlined online booking and structured new-patient intake enquiries.",
      "Accessible typography, high contrast and fast mobile load speeds.",
    ],
    keyCapabilities: [
      "Treatment & condition landing pages",
      "Practitioner profiles & clinic location clarity",
      "Booking & enquiry workflow integration",
      "WCAG-conscious patient accessibility",
    ],
    recommendedServiceSlugs: [
      "website-development",
      "ui-ux-design",
      "business-process-automation",
    ],
    relatedConceptSlug: "motionpeak-physiotherapy",
  },
  {
    slug: "dental-clinics",
    name: "Dental Clinics",
    shortName: "Dental Clinics",
    category: "Cosmetic & General Dentistry",
    tagline: "Refined hospitality-inspired digital experiences for modern dental practices.",
    summary:
      "High-value cosmetic and restorative treatments require calm, reassuring presentation. We build editorial dental studio websites that demystify procedures and streamline consultation requests.",
    challenges: [
      "Generic clinical imagery that fails to differentiate cosmetic practices.",
      "High patient anxiety compounded by cluttered, hard-to-navigate pages.",
      "Slow manual handling of cosmetic consultation requests.",
    ],
    solutions: [
      "Warm, serene visual storytelling paired with transparent treatment pathways.",
      "Dedicated pages for implants, aligners, veneers and preventive care.",
      "Frictionless consultation request forms routed directly to front-desk teams.",
    ],
    keyCapabilities: [
      "Service-specific cosmetic treatment showcases",
      "Before-and-after visual presentation modules",
      "Consultation & callback intake flows",
      "Local technical SEO structure",
    ],
    recommendedServiceSlugs: [
      "website-development",
      "ui-ux-design",
      "technical-seo-performance",
    ],
    relatedConceptSlug: "ivory-dental-studio",
  },
  {
    slug: "real-estate",
    name: "Real Estate",
    shortName: "Real Estate",
    category: "Residential & Commercial Property",
    tagline: "Architectural showcase platforms for brokerages, developers and property portfolios.",
    summary:
      "Property decisions are deeply visual. We engineer editorial real estate platforms with fast filtering, interactive spatial presentations and qualified buyer or investor enquiry workflows.",
    challenges: [
      "Heavy listing galleries that stall on mobile networks.",
      "Unstructured lead forms that mix casual browsers with serious buyers.",
      "Generic portal templates that dilute luxury development positioning.",
    ],
    solutions: [
      "High-resolution, optimized property storytelling with interactive floor/location context.",
      "Structured buyer, seller and investor enquiry routing.",
      "Optional interactive 3D visualizations for flagship architectural developments.",
    ],
    keyCapabilities: [
      "Property showcase & filterable catalogues",
      "Interactive neighbourhood & project highlights",
      "Private viewing & brochure request workflows",
      "CRM-ready lead capture",
    ],
    recommendedServiceSlugs: [
      "3d-interactive-websites",
      "website-development",
      "full-stack-web-applications",
    ],
  },
  {
    slug: "roofing-construction",
    name: "Roofing and Construction",
    shortName: "Roofing & Construction",
    category: "Trades & Architectural Building",
    tagline: "High-authority digital presence engineered to win residential and commercial estimates.",
    summary:
      "Homeowners and commercial asset managers need immediate confidence in workmanship, safety and process. We craft bold, structured contractor websites built around fast inspection and estimate requests.",
    challenges: [
      "Lookalike trade websites that fail to communicate quality craftsmanship.",
      "Unqualified quote requests missing property type, location or urgency.",
      "Hard-to-read mobile sites used by homeowners after storm damage.",
    ],
    solutions: [
      "Project galleries highlighting materials, architectural precision and warranties.",
      "Multi-step estimate request flows that capture project scope upfront.",
      "Clear service-area architecture and fast mobile tap-to-enquire actions.",
    ],
    keyCapabilities: [
      "Guided inspection & quote request flows",
      "Residential & commercial service separation",
      "Material & workmanship visual showcases",
      "Automated CRM enquiry routing",
    ],
    recommendedServiceSlugs: [
      "website-development",
      "technical-seo-performance",
      "business-process-automation",
    ],
    relatedConceptSlug: "apex-roofing-solutions",
  },
  {
    slug: "hvac-plumbing",
    name: "HVAC and Plumbing",
    shortName: "HVAC & Plumbing",
    category: "Home & Commercial Mechanical",
    tagline: "Rapid-response service websites paired with intelligent booking and quote flows.",
    summary:
      "When climate or plumbing systems need attention, clarity and speed win the enquiry. We build clean, modern service sites with structured emergency vs. installation pathways.",
    challenges: [
      "Cluttered pages that hide urgent repair vs. system upgrade options.",
      "Manual dispatch bottlenecks when enquiries arrive after hours.",
      "Weak presentation of energy-efficient upgrades and maintenance memberships.",
    ],
    solutions: [
      "Clear dual pathways for urgent repairs and planned system installations.",
      "Interactive system sizing/quote intake and maintenance plan sign-ups.",
      "Automated confirmation emails and CRM ticket creation.",
    ],
    keyCapabilities: [
      "Urgent service vs. planned installation flows",
      "Maintenance plan presentation",
      "Service-area SEO landing architecture",
      "Automated dispatch notifications",
    ],
    recommendedServiceSlugs: [
      "website-development",
      "business-process-automation",
      "ai-solutions",
    ],
    relatedConceptSlug: "primeflow-hvac",
  },
  {
    slug: "hospitality",
    name: "Hospitality",
    shortName: "Hospitality",
    category: "Hotels, Dining & Experiences",
    tagline: "Atmospheric digital experiences that evoke place, craft and effortless reservation.",
    summary:
      "From boutique hotels to curated dining venues, your website sets the mood before guests ever arrive. We create tactile, fast-loading hospitality websites that drive direct bookings and private event enquiries.",
    challenges: [
      "Over-reliance on third-party booking marketplaces that erode brand identity.",
      "Slow photography galleries that frustrate mobile travellers.",
      "Disconnected private dining or group event enquiry flows.",
    ],
    solutions: [
      "Cinematic visual storytelling with optimized responsive imagery.",
      "Direct reservation and private event enquiry integration.",
      "Clear menus, suite showcases and local destination guides.",
    ],
    keyCapabilities: [
      "Direct booking engine integration",
      "Editorial gallery & atmosphere storytelling",
      "Private event & group enquiry workflows",
      "Multilingual-ready page architecture",
    ],
    recommendedServiceSlugs: [
      "website-development",
      "ui-ux-design",
      "3d-interactive-websites",
    ],
  },
  {
    slug: "ecommerce",
    name: "E-commerce",
    shortName: "E-commerce",
    category: "Direct-to-Consumer & Retail",
    tagline: "Editorial storefronts engineered for product clarity and mobile checkout velocity.",
    summary:
      "Modern shoppers compare design quality as closely as price. We engineer bespoke e-commerce experiences with crisp merchandising, fast filtering and clean payment workflows.",
    challenges: [
      "Generic store themes that blend in with low-margin competitors.",
      "Slow mobile product pages causing high cart abandonment.",
      "Fragmented inventory, shipping and customer notification tools.",
    ],
    solutions: [
      "Custom storefront UI tailored to your product storytelling.",
      "Sub-second page transitions and streamlined mobile cart drawers.",
      "Clean API integrations with checkout, analytics and fulfilment platforms.",
    ],
    keyCapabilities: [
      "Custom product & collection layouts",
      "Fast mobile cart & checkout integration",
      "Product schema & structured catalogue SEO",
      "Post-purchase automation hooks",
    ],
    recommendedServiceSlugs: [
      "ecommerce-development",
      "ui-ux-design",
      "technical-seo-performance",
    ],
  },
  {
    slug: "professional-services",
    name: "Professional Services",
    shortName: "Professional Services",
    category: "Legal, Advisory & Accounting",
    tagline: "Executive-grade digital authority for advisory, legal and consulting practices.",
    summary:
      "High-trust B2B practices win engagements through clarity, rigor and reputation. We build understated, authoritative websites that articulate expertise and qualify inbound consultation requests.",
    challenges: [
      "Dense walls of text with poor visual hierarchy and weak calls to action.",
      "Dated brand presentation misaligned with senior advisory fees.",
      "Generic contact forms lacking matter/project context.",
    ],
    solutions: [
      "Structured practice-area architecture and executive editorial typography.",
      "Thought leadership and resource libraries designed for readability.",
      "Scoped consultation request forms routed by practice area.",
    ],
    keyCapabilities: [
      "Practice-area & capability matrices",
      "Leadership & credential presentation",
      "Structured B2B enquiry qualification",
      "Privacy-conscious document & form handling",
    ],
    recommendedServiceSlugs: [
      "website-development",
      "ui-ux-design",
      "technical-seo-performance",
    ],
  },
  {
    slug: "interior-design",
    name: "Interior Design",
    shortName: "Interior Design",
    category: "Architecture & Spatial Studios",
    tagline: "Gallery-calibre digital portfolios where materiality and space take centre stage.",
    summary:
      "Design studios are judged on taste and restraint. We craft spacious, architectural portfolio websites with seamless transitions, tactile imagery and tailored project-brief enquiries.",
    challenges: [
      "Cluttered templates that compete with studio photography.",
      "Slow high-resolution project lookbooks on tablets and phones.",
      "Unclear commissioning process for private residential or commercial clients.",
    ],
    solutions: [
      "Generous negative space and refined editorial grids that frame each project.",
      "Optimized high-resolution lookbooks with project material/scope stories.",
      "Guided commissioning enquiry capturing property type, timeline and budget.",
    ],
    keyCapabilities: [
      "Editorial lookbook & case study templates",
      "Subtle motion & spatial transitions",
      "Bespoke project commissioning brief form",
      "Optional interactive 3D spatial showcases",
    ],
    recommendedServiceSlugs: [
      "3d-interactive-websites",
      "ui-ux-design",
      "website-development",
    ],
    relatedConceptSlug: "aurelia-interiors",
  },
  {
    slug: "fitness-wellness",
    name: "Fitness and Wellness",
    shortName: "Fitness & Wellness",
    category: "Studios, Longevity & Coaching",
    tagline: "Energizing, high-clarity digital platforms for boutique studios and wellness brands.",
    summary:
      "Boutique fitness and longevity studios thrive on membership retention and trial bookings. We design crisp, kinetic websites that connect schedules, memberships and trial sign-ups seamlessly.",
    challenges: [
      "Clunky embedded class schedules that break on mobile screens.",
      "Unclear membership tiers and introductory offer journeys.",
      "Manual follow-up for trial visitors who haven't yet converted.",
    ],
    solutions: [
      "Clean membership comparisons and frictionless trial booking flows.",
      "Mobile-first schedule and programme presentation.",
      "Automated onboarding and follow-up communications.",
    ],
    keyCapabilities: [
      "Programme & membership tier showcases",
      "Trial booking & scheduling integration",
      "Coach & studio atmosphere storytelling",
      "Automated member welcome workflows",
    ],
    recommendedServiceSlugs: [
      "website-development",
      "mobile-app-development",
      "business-process-automation",
    ],
  },
  {
    slug: "education",
    name: "Education",
    shortName: "Education",
    category: "Training, Academies & EdTech",
    tagline: "Clear curriculum discovery and smooth enrolment experiences for modern learners.",
    summary:
      "Training academies, independent schools and EdTech platforms need intuitive course discovery and clear enrolment workflows. We engineer structured educational websites and custom learning portals.",
    challenges: [
      "Hard-to-compare course catalogues and buried syllabus information.",
      "Complicated registration flows that cause prospective students to drop off.",
      "Disconnected enrolment forms and student communication tools.",
    ],
    solutions: [
      "Filterable programme catalogues with transparent syllabus and outcome clarity.",
      "Streamlined application, brochure download and enrolment workflows.",
      "Optional custom student portals and cohort dashboards.",
    ],
    keyCapabilities: [
      "Searchable course & curriculum architecture",
      "Guided admission & enquiry workflows",
      "Accessible reading layouts for all learners",
      "Custom web portal & LMS integrations",
    ],
    recommendedServiceSlugs: [
      "full-stack-web-applications",
      "website-development",
      "ui-ux-design",
    ],
  },
  {
    slug: "technology-startups",
    name: "Technology Startups",
    shortName: "Tech Startups",
    category: "SaaS, AI & Deep Tech",
    tagline: "Category-defining product websites and full-stack platforms built to scale.",
    summary:
      "Ambitious technology ventures need to communicate complex technical value in seconds. We partner with founders to build interactive product sites, 3D hero visuals and full-stack web applications.",
    challenges: [
      "Generic SaaS templates that fail to convey technical depth or differentiation.",
      "Complex product architecture explained poorly to buyers and investors.",
      "Need for rapid iteration without accumulating messy front-end debt.",
    ],
    solutions: [
      "Interactive 3D or product-flow storytelling engineered for clarity and speed.",
      "Modular TypeScript component systems built for rapid feature launches.",
      "Demo request, waitlist and full-stack application engineering.",
    ],
    keyCapabilities: [
      "Interactive 3D & product architecture visuals",
      "Conversion-focused SaaS marketing & pricing pages",
      "Full-stack MVP & dashboard development",
      "AI capability integration",
    ],
    recommendedServiceSlugs: [
      "3d-interactive-websites",
      "full-stack-web-applications",
      "ai-solutions",
    ],
  },
];

export function getIndustryBySlug(slug: string): IndustryItem | undefined {
  return industriesData.find((industry) => industry.slug === slug);
}
