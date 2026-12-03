export type ServiceIconKey =
  | "globe"
  | "box"
  | "shoppingBag"
  | "layers"
  | "smartphone"
  | "sparkles"
  | "workflow"
  | "palette"
  | "gauge"
  | "shieldCheck";

export interface ServiceFAQ {
  question: string;
  answer: string;
}

export interface ServiceItem {
  slug: string;
  number: string;
  title: string;
  shortTitle: string;
  icon: ServiceIconKey;
  accent: "blue" | "violet" | "cyan";
  summary: string;
  heroDescription: string;
  businessValue: string[];
  deliverables: string[];
  technicalApproach: string[];
  idealFor: string[];
  relatedPortfolioSlugs: string[];
  faqs: ServiceFAQ[];
}

export const servicesData: ServiceItem[] = [
  {
    slug: "website-development",
    number: "01",
    title: "Website Development",
    shortTitle: "Website Development",
    icon: "globe",
    accent: "blue",
    summary:
      "Bespoke, conversion-oriented websites engineered for speed, visual authority and effortless enquiry capture across international markets.",
    heroDescription:
      "We architect and develop custom business websites from the ground up — pairing refined editorial design with clean TypeScript codebases, semantic SEO architecture and fast global delivery.",
    businessValue: [
      "Positions your business with the visual credibility expected by discerning domestic and international buyers.",
      "Clarifies service offerings, decision paths and enquiry flows without bloated templates or theme lock-in.",
      "Built for responsive usability across desktop, tablet and mobile screens from day one.",
    ],
    deliverables: [
      "Custom UX wireframes and visual design system",
      "Production Next.js & TypeScript front-end architecture",
      "Conversion-focused service, landing and enquiry templates",
      "Technical on-page SEO, Open Graph and structured schema",
      "Cross-browser testing, documentation and clean handover",
    ],
    technicalApproach: [
      "Next.js App Router with static & hybrid rendering",
      "Strict TypeScript & modular Tailwind CSS component library",
      "Core Web Vitals optimization (AVIF/WebP imagery, minimal JS)",
      "Server-validated forms with rate limiting and spam protection",
    ],
    idealFor: [
      "Growing service businesses upgrading from an outdated template",
      "Consultancies and clinics targeting higher-value clients",
      "International firms launching a flagship digital presence",
    ],
    relatedPortfolioSlugs: ["motionpeak-physiotherapy", "ivory-dental-studio"],
    faqs: [
      {
        question: "Do you build on pre-made themes or custom code?",
        answer:
          "We engineer custom interfaces tailored to your brand positioning and conversion flow, avoiding fragile multipurpose themes.",
      },
      {
        question: "Will our team be able to manage updates after handover?",
        answer:
          "Yes. Every project includes structured handover documentation, clean source ownership, and optional CMS or ongoing maintenance plans.",
      },
    ],
  },
  {
    slug: "3d-interactive-websites",
    number: "02",
    title: "3D and Interactive Websites",
    shortTitle: "3D & Interactive Web",
    icon: "box",
    accent: "violet",
    summary:
      "Real-time WebGL scenes, interactive product visualizers and scroll-choreographed storytelling engineered to remain fast and accessible.",
    heroDescription:
      "Stand apart from ordinary category competitors with bespoke interactive 3D visuals powered by Three.js and React Three Fiber — thoughtfully balanced with static fallbacks and reduced-motion support.",
    businessValue: [
      "Creates immediate visual differentiation for luxury brands, technology ventures and architectural studios.",
      "Guides visitors through complex products or engineering stories using intuitive spatial interaction.",
      "Preserves accessibility and mobile loading speed through lazy-loaded canvases and lightweight fallbacks.",
    ],
    deliverables: [
      "Custom real-time WebGL / Three.js scene art direction and engineering",
      "Scroll-driven visual storytelling and pointer-responsive micro-interactions",
      "Viewport-aware render pausing and mobile/reduced-motion static fallbacks",
      "Optimized lighting, materials and geometry budgets for smooth frame rates",
    ],
    technicalApproach: [
      "Three.js, React Three Fiber and Drei",
      "GSAP ScrollTrigger and Motion choreography",
      "Dynamic client-only code splitting for zero SSR bloat",
      "WebGL capability detection and graceful fallback rendering",
    ],
    idealFor: [
      "Technology startups launching flagship products",
      "Architecture, interior design and luxury real estate brands",
      "Agencies seeking an unmistakable interactive showcase",
    ],
    relatedPortfolioSlugs: ["aurelia-interiors", "primeflow-hvac"],
    faqs: [
      {
        question: "Do 3D elements slow down mobile devices?",
        answer:
          "Not when engineered responsibly. We lazy-load 3D canvases, pause off-screen loops, cap device pixel ratios, and serve crisp static fallbacks on constrained or reduced-motion devices.",
      },
    ],
  },
  {
    slug: "ecommerce-development",
    number: "03",
    title: "E-commerce Development",
    shortTitle: "E-commerce",
    icon: "shoppingBag",
    accent: "cyan",
    summary:
      "High-craft online storefronts with streamlined product discovery, frictionless checkout architectures and scalable inventory workflows.",
    heroDescription:
      "We design and develop modern e-commerce storefronts that elevate brand perception, streamline mobile shopping and integrate cleanly with your payment, tax and fulfilment stack.",
    businessValue: [
      "Turns product catalogues into structured, persuasive merchandising experiences.",
      "Reduces checkout friction across mobile and international currencies.",
      "Scales cleanly from boutique collections to multi-category catalogues.",
    ],
    deliverables: [
      "Custom storefront UX, collection filters and product detail pages",
      "Cart, checkout and payment gateway integration (Stripe, Shopify or headless)",
      "Structured product metadata, Open Graph and catalogue SEO",
      "Order notifications, analytics events and handover documentation",
    ],
    technicalApproach: [
      "Headless Next.js storefronts or custom Shopify/Stripe architectures",
      "Optimistic cart interactions and fast image pipelines",
      "Secure webhook processing for payment and fulfilment events",
    ],
    idealFor: [
      "Direct-to-consumer brands seeking a bespoke storefront",
      "Design-led retail businesses expanding internationally",
      "B2B suppliers introducing online ordering or quote carts",
    ],
    relatedPortfolioSlugs: ["aurelia-interiors"],
    faqs: [
      {
        question: "Which e-commerce platforms can you integrate?",
        answer:
          "Depending on catalogue size and operational preferences, we build custom Stripe-powered storefronts as well as headless architectures integrated with platforms such as Shopify.",
      },
    ],
  },
  {
    slug: "full-stack-web-applications",
    number: "04",
    title: "Full-Stack Web Applications",
    shortTitle: "Full-Stack Web Apps",
    icon: "layers",
    accent: "blue",
    summary:
      "Custom client portals, internal dashboards, SaaS platforms and booking systems built with secure APIs and maintainable architectures.",
    heroDescription:
      "When off-the-shelf tools limit your operations, we engineer tailored full-stack web applications with clean data models, role-based access controls and intuitive interfaces.",
    businessValue: [
      "Consolidates fragmented spreadsheets and manual processes into a single reliable system.",
      "Delivers secure client portals, quotation engines or operational dashboards matched to your workflow.",
      "Built on well-documented, strongly typed codebases ready for future expansion.",
    ],
    deliverables: [
      "System architecture, database schema design and API specification",
      "Authenticated dashboards, client portals and role-based permissions",
      "Third-party API integrations (payments, calendars, CRM, email)",
      "Automated test coverage, deployment pipeline and technical documentation",
    ],
    technicalApproach: [
      "Next.js, TypeScript, Node.js and PostgreSQL / Prisma",
      "Strict server-side Zod validation and secure session handling",
      "REST / RPC APIs with structured error handling and logging",
    ],
    idealFor: [
      "Founders building an MVP or commercial SaaS product",
      "Service firms creating customer portals or quote calculators",
      "Operations teams replacing manual multi-tool workflows",
    ],
    relatedPortfolioSlugs: ["primeflow-hvac", "apex-roofing-solutions"],
    faqs: [
      {
        question: "Do we own the source code and intellectual property?",
        answer:
          "Yes. Upon project completion and final settlement, full ownership of custom source code and repository history transfers to your organization.",
      },
    ],
  },
  {
    slug: "mobile-app-development",
    number: "05",
    title: "Mobile App Development",
    shortTitle: "Mobile Apps",
    icon: "smartphone",
    accent: "violet",
    summary:
      "Cross-platform iOS and Android applications engineered for responsive touch interfaces, reliable offline handling and unified API backends.",
    heroDescription:
      "Extend your digital product to iOS and Android with thoughtfully engineered cross-platform mobile applications that share business logic and maintain native-feeling responsiveness.",
    businessValue: [
      "Reaches both iOS and Android users from a unified, cost-efficient codebase.",
      "Delivers focused mobile workflows for bookings, client updates and field operations.",
      "Connects seamlessly with your existing web platform and cloud APIs.",
    ],
    deliverables: [
      "Mobile UX flows and interactive design prototypes",
      "Cross-platform iOS & Android application build",
      "API integration, push notifications and secure authentication",
      "App store submission preparation and release documentation",
    ],
    technicalApproach: [
      "React Native / Expo or Flutter depending on product requirements",
      "Shared TypeScript API contracts and secure token storage",
      "Device-tested layouts for compact and large screen sizes",
    ],
    idealFor: [
      "Startups launching companion mobile products",
      "Service businesses supporting field staff or repeat bookings",
      "Brands offering loyalty, scheduling or client tracking apps",
    ],
    relatedPortfolioSlugs: ["motionpeak-physiotherapy"],
    faqs: [
      {
        question: "Can a mobile app connect to our existing website or CRM?",
        answer:
          "Yes. We design clean API layers so your web application, mobile app and backend CRM stay synchronized.",
      },
    ],
  },
  {
    slug: "ai-solutions",
    number: "06",
    title: "Artificial Intelligence Solutions",
    shortTitle: "AI Solutions",
    icon: "sparkles",
    accent: "cyan",
    summary:
      "Practical, privacy-conscious AI assistants, document workflows and structured enquiry triage built around real operational bottlenecks.",
    heroDescription:
      "We implement focused AI capabilities that solve concrete business tasks — from knowledge-base assistants and enquiry qualification to structured document summarization — without hype or black-box risk.",
    businessValue: [
      "Reduces manual triage time for repetitive client questions and intake requests.",
      "Surfaces structured summaries from forms, documents and operational notes.",
      "Keeps human review and clear data boundaries at the core of every workflow.",
    ],
    deliverables: [
      "AI feasibility & workflow scoping workshop",
      "Custom LLM-powered assistants or document extraction pipelines",
      "Guardrails, citation grounding and human-in-the-loop escalation",
      "Usage monitoring, prompt versioning and operational documentation",
    ],
    technicalApproach: [
      "Server-side API orchestration with strict secret isolation",
      "Retrieval-augmented generation (RAG) over verified business docs",
      "Structured JSON outputs validated with Zod schemas",
    ],
    idealFor: [
      "Service teams handling high volumes of structured enquiries",
      "Knowledge-intensive firms streamlining internal research or drafting",
      "Digital products adding intelligent assistant workflows",
    ],
    relatedPortfolioSlugs: ["primeflow-hvac", "ivory-dental-studio"],
    faqs: [
      {
        question: "Are AI features connected to our private data securely?",
        answer:
          "All AI integrations run strictly server-side with scoped access controls, environment-managed credentials, and zero client-side key exposure.",
      },
    ],
  },
  {
    slug: "business-process-automation",
    number: "07",
    title: "Business Process Automation",
    shortTitle: "Process Automation",
    icon: "workflow",
    accent: "blue",
    summary:
      "Connected pipelines linking website enquiries, CRM records, scheduling tools, follow-up messaging and executive reporting dashboards.",
    heroDescription:
      "Eliminate copy-paste bottlenecks between your website and back-office tools. We architect reliable webhook, API and automation pipelines with clear error handling and audit visibility.",
    businessValue: [
      "Ensures every website enquiry reaches your CRM and inbox in seconds.",
      "Standardizes booking confirmations, quote follow-ups and internal handoffs.",
      "Provides transparent pipeline visibility without manual spreadsheet collation.",
    ],
    deliverables: [
      "Workflow mapping and systems integration blueprint",
      "Automated lead capture, CRM synchronization and notification routing",
      "Appointment scheduling and follow-up sequence integration",
      "Retry logic, failure alerting and architecture documentation",
    ],
    technicalApproach: [
      "Event-driven webhooks, TypeScript serverless functions and REST APIs",
      "Integration with CRM, email, calendar and dashboard tooling",
      "Idempotent processing with validation and audit logging",
    ],
    idealFor: [
      "Local and international service businesses losing leads to slow follow-up",
      "Multi-location clinics and trade contractors managing bookings",
      "Agencies automating client onboarding and reporting workflows",
    ],
    relatedPortfolioSlugs: ["apex-roofing-solutions", "primeflow-hvac"],
    faqs: [
      {
        question: "Can you integrate with our existing CRM and calendar tools?",
        answer:
          "Yes. During discovery we review your existing CRM, booking and email platforms and scope direct API or webhook integrations where supported.",
      },
    ],
  },
  {
    slug: "ui-ux-design",
    number: "08",
    title: "UI/UX Design",
    shortTitle: "UI/UX Design",
    icon: "palette",
    accent: "violet",
    summary:
      "Editorial visual systems, conversion-oriented information architecture and interactive prototypes designed to elevate brand authority.",
    heroDescription:
      "Great engineering deserves equally deliberate design. We craft cohesive design systems, responsive layouts and intuitive user journeys that communicate quality at first glance.",
    businessValue: [
      "Transforms confusing or dated websites into clear, persuasive customer journeys.",
      "Establishes consistent typography, spacing, colour and component standards.",
      "Reduces engineering rework through developer-ready design specifications.",
    ],
    deliverables: [
      "Information architecture, sitemap and user flow mapping",
      "High-fidelity responsive UI screens (desktop, tablet and mobile)",
      "Reusable component library, tokens and interaction guidelines",
      "Interactive prototypes for stakeholder sign-off before development",
    ],
    technicalApproach: [
      "WCAG-conscious contrast, legibility and keyboard focus states",
      "Design-to-code token parity for Tailwind CSS & React",
      "Conversion-focused visual hierarchy and clear call-to-action placement",
    ],
    idealFor: [
      "Businesses preparing for a full website or product redesign",
      "Founders needing investor-ready product interfaces",
      "Engineering teams seeking a clean, documented design system",
    ],
    relatedPortfolioSlugs: ["aurelia-interiors", "ivory-dental-studio"],
    faqs: [
      {
        question: "Can we engage TeraNova for UI/UX design before committing to development?",
        answer:
          "Yes. We can scope standalone UI/UX discovery and design sprints that hand off cleanly into our development team or your internal engineers.",
      },
    ],
  },
  {
    slug: "technical-seo-performance",
    number: "09",
    title: "Technical SEO and Performance",
    shortTitle: "Technical SEO",
    icon: "gauge",
    accent: "cyan",
    summary:
      "Clean semantic markup, structured data, Core Web Vitals optimization and crawlable site architecture engineered for search readiness.",
    heroDescription:
      "Search visibility begins with sound engineering. We audit and strengthen site speed, metadata structure, schema markup and mobile usability — focusing on measurable technical foundations rather than empty ranking guarantees.",
    businessValue: [
      "Removes crawlability, indexing and mobile usability bottlenecks that hold sites back.",
      "Improves page responsiveness and visual stability for real visitors.",
      "Establishes clean metadata, canonicals and structured data across every route.",
    ],
    deliverables: [
      "Technical SEO and Core Web Vitals diagnostic audit",
      "Semantic HTML heading hierarchy, metadata and Open Graph setup",
      "XML sitemap, robots.txt, canonical URLs and verified JSON-LD schema",
      "Asset compression, bundle trimming and caching optimization",
    ],
    technicalApproach: [
      "Next.js Metadata API, sitemap/robots generation and SSR HTML",
      "Image optimization, font preloading and script deferral",
      "Lighthouse & real-browser performance verification",
    ],
    idealFor: [
      "Businesses rebuilding an underperforming legacy website",
      "Service companies launching dedicated regional or service landing pages",
      "Teams seeking cleaner technical foundations before scaling marketing",
    ],
    relatedPortfolioSlugs: ["apex-roofing-solutions", "motionpeak-physiotherapy"],
    faqs: [
      {
        question: "Do you guarantee #1 rankings on search engines?",
        answer:
          "No ethical engineering studio guarantees specific search rankings, as search algorithms depend on many external factors. We guarantee clean, measurable technical SEO architecture and performance best practices.",
      },
    ],
  },
  {
    slug: "website-maintenance-support",
    number: "10",
    title: "Website Maintenance and Support",
    shortTitle: "Maintenance & Support",
    icon: "shieldCheck",
    accent: "blue",
    summary:
      "Proactive dependency updates, uptime vigilance, security hardening, performance checks and iterative refinements after launch.",
    heroDescription:
      "Launching is only day one. Our optional maintenance plans keep your digital platform secure, fast and evolving alongside your business through predictable written support workflows.",
    businessValue: [
      "Protects your investment with timely framework and security patches.",
      "Keeps forms, integrations and SSL/hosting configurations running smoothly.",
      "Gives your team a responsive technical partner for ongoing content or feature updates.",
    ],
    deliverables: [
      "Scheduled dependency, security and compatibility updates",
      "Periodic performance, broken-link and form delivery checks",
      "Monthly allocation for copy, layout or landing-page updates",
      "Clear written monthly activity summary",
    ],
    technicalApproach: [
      "Version-controlled pull requests and staging verification before release",
      "Automated build, lint and type checks prior to deployment",
      "Transparent written issue tracking without mandatory phone calls",
    ],
    idealFor: [
      "Businesses without an in-house frontend engineering team",
      "Agencies needing reliable post-launch technical care for client builds",
      "Growing brands continuously refining pages and campaigns",
    ],
    relatedPortfolioSlugs: ["motionpeak-physiotherapy", "apex-roofing-solutions"],
    faqs: [
      {
        question: "Is a monthly maintenance plan mandatory?",
        answer:
          "No. Maintenance plans are completely optional. Every project is handed over cleanly with documentation so you can self-manage or choose ongoing support at any time.",
      },
    ],
  },
];

export function getServiceBySlug(slug: string): ServiceItem | undefined {
  return servicesData.find((service) => service.slug === slug);
}
