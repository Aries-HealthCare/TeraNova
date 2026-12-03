import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bot,
  CalendarCheck,
  Database,
  Globe2,
  Laptop,
  Layers,
  Magnet,
  Palette,
  Rocket,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  TrendingUp,
  Workflow,
  Zap,
} from "lucide-react";
import { SolutionsCube3D } from "@/components/three/SceneWrappers";
import { AiAutomationSection } from "@/components/sections/AiAutomationSection";
import { Interactive3DCard } from "@/components/ui/Interactive3DCard";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Solutions — Intelligent Business Ecosystem",
  description:
    "Business-oriented digital solutions engineered by TeraNova Infotech: lead generation systems, CRM pipelines, booking platforms, AI support, process automation and executive dashboards.",
  alternates: {
    canonical: "/solutions",
  },
  openGraph: {
    title: `End-to-End Digital Solutions | ${siteConfig.brandName}`,
    description:
      "Connected digital ecosystems solving lead capture, scheduling, AI customer support, operations automation and digital transformation.",
    url: `${siteConfig.url}/solutions`,
  },
};

const leftOrbitalCards = [
  {
    slug: "website-development",
    image: "/images/solutions/website-development.jpg",
    icon: Laptop,
    title: "Website Development",
    desc: "High-performing, responsive and conversion-focused websites.",
  },
  {
    slug: "ecommerce-development",
    image: "/images/solutions/ecommerce-development.jpg",
    icon: ShoppingCart,
    title: "E-commerce Development",
    desc: "Scalable online stores that sell and grow your business.",
  },
  {
    slug: "mobile-app-development",
    image: "/images/solutions/mobile-app-development.jpg",
    icon: Smartphone,
    title: "Mobile App Development",
    desc: "Custom, user-friendly mobile apps for iOS and Android.",
  },
];

const rightOrbitalCards = [
  {
    slug: "ai-solutions",
    image: "/images/solutions/ai-solutions.jpg",
    icon: Bot,
    title: "AI Solutions",
    desc: "Intelligent systems that automate, analyze and accelerate growth.",
  },
  {
    slug: "business-process-automation",
    image: "/images/solutions/business-automation.jpg",
    icon: Workflow,
    title: "Business Automation",
    desc: "Streamline operations with smart, automated workflows.",
  },
  {
    slug: "ui-ux-design",
    image: "/images/solutions/ui-ux-design.jpg",
    icon: Palette,
    title: "UI/UX Design",
    desc: "Beautiful, intuitive and user-centric digital experiences.",
  },
];

const businessOutcomeSolutions = [
  {
    icon: Magnet,
    title: "Lead Generation Systems",
    problem: "Low-converting brochure sites that lose high-intent international buyers.",
    architecture: "Structured service funnels, interactive ROI/audit tools & server-validated enquiry capture.",
  },
  {
    icon: Database,
    title: "CRM & Client Portals",
    problem: "Fragmented spreadsheets and lost follow-ups across email and chat.",
    architecture: "Centralized client workspaces, deal-stage routing and automated status notifications.",
  },
  {
    icon: CalendarCheck,
    title: "Appointment & Booking Systems",
    problem: "Manual phone scheduling friction for clinics, property tours and hospitality.",
    architecture: "Self-serve timezone-aware slot booking, intake forms and confirmation workflows.",
  },
  {
    icon: Bot,
    title: "AI Customer Support & Triage",
    problem: "Slow response times outside local office hours across international timezones.",
    architecture: "Knowledge-grounded AI assistants that qualify enquiries and escalate complex briefs cleanly.",
  },
  {
    icon: Workflow,
    title: "Business Process Automation",
    problem: "Repetitive manual quoting, onboarding, invoicing and team handoffs.",
    architecture: "Webhook-driven integrations connecting your website, CRM, billing and Slack/Teams.",
  },
  {
    icon: BarChart3,
    title: "Analytics & Internal Management",
    problem: "Zero visibility into funnel drop-off, operational bottlenecks or project KPIs.",
    architecture: "Role-based executive dashboards, clean telemetry pipelines and custom internal tools.",
  },
];

const solutionsBottomBar = [
  { icon: Zap, label: "Custom-Built Solutions" },
  { icon: Rocket, label: "Faster Delivery" },
  { icon: Layers, label: "Scalable & Future-Ready" },
  { icon: ShieldCheck, label: "Secure & Reliable" },
  { icon: TrendingUp, label: "Growth Focused" },
];

export default function SolutionsPage() {
  return (
    <div className="bg-[#05070D]">
      {/* Cosmic 3D Holographic TN-Shield Cube Stage — matching uploaded Solutions visual */}
      <section className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-24 pb-7 lg:pt-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
        >
          <Image
            src="/images/uploaded/solutions-stage-backdrop.jpg"
            alt="Cosmic digital solutions stage with glowing Earth globe, twilight waterfall spires and illuminated golden floor"
            fill
            priority
            fetchPriority="high"
            unoptimized
            sizes="100vw"
            className="object-cover object-center contrast-[1.08] saturate-[1.16]"
          />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_55%,rgba(135,88,245,0.16),rgba(5,7,13,0.38)_75%)]" />
          <div className="gold-stage-floor absolute inset-x-0 bottom-0 h-56" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
          {/* Centered Editorial Heading */}
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-3">
              <span className="h-[1.5px] w-12 bg-gradient-to-r from-transparent via-[#D4AF37] to-[#FFD36A]" />
              <span className="font-mono text-xs font-semibold tracking-[0.28em] text-[#F5D58A] uppercase">
                Our Solutions
              </span>
              <span className="h-[1.5px] w-12 bg-gradient-to-l from-transparent via-[#D4AF37] to-[#FFD36A]" />
            </div>

            <h1 className="mt-3 font-display text-4xl font-bold tracking-[-0.03em] text-[#F5F7FF] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.06]">
              End-to-End Digital Solutions{" "}
              <span className="text-gradient-signature block">
                for Modern Businesses
              </span>
            </h1>

            <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#D8DEE8]/92 sm:text-[15px]">
              From stunning 3D websites to intelligent automation, we craft
              connected digital solutions that solve real commercial challenges
              and drive sustainable international growth.
            </p>
          </div>

          {/* 3-Column Orbital Stage: 3 Left 3D Perspective Cards + Center Live Official TN-Shield 3D Cube + 3 Right Cards */}
          <div className="mt-7 grid items-center gap-5 lg:grid-cols-12">
            {/* Left 3 Wing Cards */}
            <div className="space-y-4 lg:col-span-4">
              {leftOrbitalCards.map((card) => {
                const Icon = card.icon;
                return (
                  <Link
                    key={card.slug}
                    href={`/services/${card.slug}`}
                    className="gold-glass-card gold-star-flare gold-light-sweep solutions-wing-left group flex items-center gap-3.5 rounded-2xl p-3 sm:p-3.5"
                  >
                    <div className="relative h-[86px] w-[112px] shrink-0 overflow-hidden rounded-xl border border-[#D4AF37]/50 bg-[#081326] shadow-[0_0_20px_-4px_rgba(0,217,255,0.42)]">
                      <Image
                        src={card.image}
                        alt={card.title}
                        fill
                        unoptimized
                        sizes="112px"
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="gold-icon-tile inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg">
                          <Icon className="h-3.5 w-3.5 text-[#FFD36A]" />
                        </span>
                        <h2 className="font-display text-sm font-bold leading-snug text-[#F5F7FF] group-hover:text-[#FFD36A] sm:text-[15px]">
                          {card.title}
                        </h2>
                      </div>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#D8DEE8]/88 sm:text-xs">
                        {card.desc}
                      </p>
                    </div>

                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/70 bg-[#081326]/85 text-[#FFD36A] shadow-[0_0_14px_rgba(212,175,55,0.42)] transition-transform group-hover:translate-x-1">
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                );
              })}
            </div>

            {/* Centerpiece Live High-Bloom Three.js Holographic Crystal Cube with Official TN Shield Core */}
            <div className="relative mx-auto h-[350px] w-full max-w-[460px] sm:h-[420px] lg:col-span-4">
              <div
                aria-hidden="true"
                className="animate-hdr-pulse pointer-events-none absolute inset-2 rounded-full bg-[radial-gradient(circle,rgba(255,211,106,0.34)_0%,rgba(0,217,255,0.26)_42%,rgba(135,88,245,0.28)_64%,transparent_80%)] blur-2xl"
              />
              <SolutionsCube3D />
              {/* Razor-Sharp Official TN Shield Holographic Medallion Floating at Cube Heart */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center pb-14"
              >
                <div className="relative h-28 w-28 sm:h-32 sm:w-32">
                  <div className="absolute -inset-3 rounded-full bg-[radial-gradient(circle,rgba(255,211,106,0.45),rgba(135,88,245,0.25)_55%,transparent_75%)] blur-lg" />
                  <Image
                    src="/images/brand/tn-shield-mark.png"
                    alt=""
                    fill
                    unoptimized
                    sizes="128px"
                    className="relative object-contain drop-shadow-[0_0_24px_rgba(255,211,106,0.85)]"
                  />
                </div>
              </div>
            </div>

            {/* Right 3 Wing Cards */}
            <div className="space-y-4 lg:col-span-4">
              {rightOrbitalCards.map((card) => {
                const Icon = card.icon;
                return (
                  <Link
                    key={card.slug}
                    href={`/services/${card.slug}`}
                    className="gold-glass-card gold-star-flare gold-light-sweep solutions-wing-right group flex items-center gap-3.5 rounded-2xl p-3 sm:p-3.5"
                  >
                    <div className="relative h-[86px] w-[112px] shrink-0 overflow-hidden rounded-xl border border-[#D4AF37]/50 bg-[#081326] shadow-[0_0_20px_-4px_rgba(135,88,245,0.48)]">
                      <Image
                        src={card.image}
                        alt={card.title}
                        fill
                        unoptimized
                        sizes="112px"
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="gold-icon-tile inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg">
                          <Icon className="h-3.5 w-3.5 text-[#00D9FF]" />
                        </span>
                        <h2 className="font-display text-sm font-bold leading-snug text-[#F5F7FF] group-hover:text-[#00D9FF] sm:text-[15px]">
                          {card.title}
                        </h2>
                      </div>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#D8DEE8]/88 sm:text-xs">
                        {card.desc}
                      </p>
                    </div>

                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/70 bg-[#081326]/85 text-[#FFD36A] shadow-[0_0_14px_rgba(212,175,55,0.42)] transition-transform group-hover:translate-x-1">
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Luminous Gold-Rimmed 5-Pillar Bar */}
        <div className="relative z-10 mx-auto mt-6 w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="gold-glass-bar grid grid-cols-2 gap-4 rounded-2xl px-5 py-3.5 sm:grid-cols-3 lg:grid-cols-5 lg:divide-x lg:divide-[#D4AF37]/28">
            {solutionsBottomBar.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center justify-center gap-2.5 lg:px-3"
                >
                  <Icon className="h-5 w-5 shrink-0 text-[#FFD36A]" />
                  <span className="font-display text-xs font-semibold text-[#F5F7FF] sm:text-sm">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          BUSINESS-ORIENTED SOLUTIONS ARCHITECTURE (Problems We Solve vs Services We Build)
         ===================================================================== */}
      <section
        id="business-outcomes"
        className="cv-auto relative border-t border-[#D4AF37]/22 bg-[#05070D] py-20"
      >
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs tracking-[0.24em] text-[#F5D58A] uppercase">
                Business Problems We Solve
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#F5F7FF] sm:text-4xl">
                Connected Systems Built Around{" "}
                <span className="text-gradient-signature">
                  Commercial Outcomes
                </span>
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#D8DEE8]/82">
                While our <Link href="/services" className="text-[#FFD36A] underline">Services</Link> detail
                the technologies we engineer, these solution blueprints show how
                we connect websites, CRM pipelines, AI assistants and dashboards
                for real operational leverage.
              </p>
            </div>
            <Link
              href="/contact"
              className="btn-teranova-gradient inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold sm:text-sm"
            >
              Scope Your Ecosystem
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {businessOutcomeSolutions.map((sol) => {
              const Icon = sol.icon;
              return (
                <Interactive3DCard key={sol.title} maxTilt={6} className="rounded-3xl">
                  <article className="gold-glass-card flex h-full flex-col justify-between rounded-3xl p-6">
                    <div>
                      <div className="gold-icon-tile inline-flex h-11 w-11 items-center justify-center rounded-2xl">
                        <Icon className="h-5 w-5 text-[#FFD36A]" />
                      </div>
                      <h3 className="mt-4 font-display text-xl font-bold text-[#F5F7FF]">
                        {sol.title}
                      </h3>
                      <p className="mt-2.5 text-xs leading-relaxed text-[#D8DEE8]/75">
                        <strong className="text-[#F5D58A]">Challenge:</strong>{" "}
                        {sol.problem}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-[#D8DEE8]/92">
                        <strong className="text-[#00D9FF]">Solution:</strong>{" "}
                        {sol.architecture}
                      </p>
                    </div>
                    <Link
                      href={`/contact?service=${encodeURIComponent(sol.title)}`}
                      className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFD36A] hover:text-[#00D9FF]"
                    >
                      Request Solution Blueprint
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </article>
                </Interactive3DCard>
              );
            })}
          </div>

          {/* Transparent Architecture Disclaimer */}
          <div className="mt-8 flex items-center gap-2.5 rounded-2xl border border-[#D4AF37]/25 bg-[#081326]/70 px-4 py-3 text-xs text-[#D8DEE8]/82">
            <Globe2 className="h-4 w-4 shrink-0 text-[#FFD36A]" />
            <span>
              Interactive workflow diagrams below illustrate custom integration
              architectures we engineer to specification — each third-party CRM,
              booking or AI integration is scoped and provisioned per client
              project.
            </span>
          </div>
        </div>
      </section>

      <AiAutomationSection />
    </div>
  );
}
