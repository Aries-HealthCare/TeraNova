"use client";

import React from "react";
import Image from "next/image";
import { ArrowRight, CheckCircle2, Menu, ShieldCheck, Star } from "lucide-react";
import type { PortfolioProject } from "@/data/portfolio";
import {
  DEMO_BRAND_FOOTER_SPECS,
  DemoBrandFooter,
  DemoBrandLogo,
  type DemoBrandSlug,
} from "@/components/portfolio-demos/DemoBrandChrome";
import { cn } from "@/lib/utils";

interface MiniSiteContent {
  isLight: boolean;
  pageBg: string;
  headerBg: string;
  surfaceBg: string;
  surfaceBorder: string;
  headingText: string;
  bodyText: string;
  mutedText: string;
  accentBg: string;
  accentText: string;
  ctaBg: string;
  ctaText: string;
  navLinks: string[];
  heroBadge: string;
  heroTitle: string;
  heroDesc: string;
  primaryCta: string;
  secondaryCta: string;
  stats: { value: string; label: string }[];
  servicesTitle: string;
  services: { title: string; tag: string; desc: string }[];
  processTitle: string;
  processSteps: { num: string; title: string; detail: string }[];
  quote: string;
  quoteAuthor: string;
  quoteRole: string;
  bookingHeading: string;
  bookingSub: string;
}

const SITE_CONTENT: Record<DemoBrandSlug, MiniSiteContent> = {
  "motionpeak-physiotherapy": {
    isLight: true,
    pageBg: "bg-[#F7F5F0]",
    headerBg: "bg-[#F7F5F0]/95 border-[#E2DDD5]",
    surfaceBg: "bg-white",
    surfaceBorder: "border-[#E2DDD5]",
    headingText: "text-[#0F172A]",
    bodyText: "text-[#334155]",
    mutedText: "text-[#64748B]",
    accentBg: "bg-[#E0F2FE]",
    accentText: "text-[#0369A1]",
    ctaBg: "bg-[#0F172A]",
    ctaText: "text-white",
    navLinks: ["Conditions", "Specialists", "Process", "Reviews"],
    heroBadge: "Sports Rehab & Biomechanics",
    heroTitle: "Precision Recovery. Engineered Around Your Movement.",
    heroDesc:
      "One-on-one diagnostic sports physiotherapy, 3D gait telemetry and structured return-to-sport rehabilitation.",
    primaryCta: "Book Assessment",
    secondaryCta: "Explore Conditions",
    stats: [
      { value: "98%", label: "Return-to-Sport" },
      { value: "4.9★", label: "Patient Rating" },
      { value: "48h", label: "First Consult" },
    ],
    servicesTitle: "Targeted Clinical Pathways",
    services: [
      {
        title: "Knee & ACL Rehab",
        tag: "60 min Assessment",
        desc: "Isokinetic strength mapping & progressive load protocols for surgical and athletic recovery.",
      },
      {
        title: "Spine & Posture Care",
        tag: "50 min Consult",
        desc: "Segmental spinal mobility diagnostics, manual therapy & long-term core resilience.",
      },
      {
        title: "Running Biomechanics",
        tag: "75 min Lab",
        desc: "High-speed treadmill cadence analysis, stride symmetry & injury-proof programming.",
      },
    ],
    processTitle: "3-Stage Recovery Protocol",
    processSteps: [
      { num: "01", title: "3D Movement Scan", detail: "Baseline joint mobility & force-plate testing." },
      { num: "02", title: "Hands-On Treatment", detail: "Manual therapy & targeted tissue loading." },
      { num: "03", title: "Performance Portal", detail: "Video exercise roadmap & weekly progression." },
    ],
    quote:
      "After ACL reconstruction, MotionPeak got me back to competitive half-marathons two months ahead of schedule.",
    quoteAuthor: "James Thornton",
    quoteRole: "Marathon Athlete · London",
    bookingHeading: "Reserve Your Initial Assessment",
    bookingSub: "Same-week specialist slots available · Major insurers accepted.",
  },
  "ivory-dental-studio": {
    isLight: true,
    pageBg: "bg-[#FAF7F2]",
    headerBg: "bg-[#FAF7F2]/95 border-[#E7DFD3]",
    surfaceBg: "bg-white",
    surfaceBorder: "border-[#E7DFD3]",
    headingText: "text-[#1C1917]",
    bodyText: "text-[#44403C]",
    mutedText: "text-[#78716C]",
    accentBg: "bg-[#F5ECD9]",
    accentText: "text-[#8E6B38]",
    ctaBg: "bg-[#1C1917]",
    ctaText: "text-[#FAF7F2]",
    navLinks: ["Treatments", "The Sanctuary", "Finance", "Reviews"],
    heroBadge: "Cosmetic & Restorative Sanctuary",
    heroTitle: "Quiet Precision in Cosmetic Dentistry.",
    heroDesc:
      "Designed like a calm architectural spa. Experience digital smile previews, hand-layered porcelain & gentle care.",
    primaryCta: "Request Consultation",
    secondaryCta: "View Treatments",
    stats: [
      { value: "3D", label: "Smile Preview" },
      { value: "0%", label: "Monthly Finance" },
      { value: "5.0★", label: "Verified Care" },
    ],
    servicesTitle: "Signature Aesthetic Dentistry",
    services: [
      {
        title: "Porcelain Veneers",
        tag: "2–3 Visits",
        desc: "Minimal-prep ceramic artistry digitally mocked up before any tooth is touched.",
      },
      {
        title: "Clear Aligners",
        tag: "6–14 Months",
        desc: "Discreet iTero 3D orthodontic alignment with complimentary boutique whitening.",
      },
      {
        title: "Guided Implants",
        tag: "CBCT Precision",
        desc: "Biocompatible titanium & zirconia restorations engineered for lifelong natural function.",
      },
    ],
    processTitle: "The Unhurried Sanctuary Journey",
    processSteps: [
      { num: "01", title: "Private Consultation", detail: "Relaxed lounge conversation & 3D optical scan." },
      { num: "02", title: "Digital Trial Smile", detail: "Preview natural proportions before committing." },
      { num: "03", title: "Master Ceramic Craft", detail: "Bespoke shade matching & gentle bonding." },
    ],
    quote:
      "I avoided dentists for years—Ivory feels like a serene boutique hotel and my veneers look completely natural.",
    quoteAuthor: "Eleanor Shaw",
    quoteRole: "Mayfair Patient · London",
    bookingHeading: "Book Your Private Smile Consultation",
    bookingSub: "Discreet Mayfair suites · Evening & Saturday appointments.",
  },
  "apex-roofing-solutions": {
    isLight: false,
    pageBg: "bg-[#0B111E]",
    headerBg: "bg-[#0B111E]/95 border-white/10",
    surfaceBg: "bg-[#111A2E]",
    surfaceBorder: "border-white/10",
    headingText: "text-white",
    bodyText: "text-[#CBD5E1]",
    mutedText: "text-[#94A3B8]",
    accentBg: "bg-[#2563EB]/20",
    accentText: "text-[#60A5FA]",
    ctaBg: "bg-[#F59E0B]",
    ctaText: "text-[#0B111E]",
    navLinks: ["Roof Systems", "Estimator", "Storm Desk", "Warranty"],
    heroBadge: "Licensed & Bonded · 50-Yr Systems",
    heroTitle: "Architectural Roofing Built for Decades of Protection.",
    heroDesc:
      "Standing-seam metal, natural slate and rapid 24-hour storm response backed by certified drone inspections.",
    primaryCta: "Schedule Inspection",
    secondaryCta: "Instant Estimator",
    stats: [
      { value: "160mph", label: "Wind Rating" },
      { value: "50-Yr", label: "System Warranty" },
      { value: "24hr", label: "Storm Dispatch" },
    ],
    servicesTitle: "Engineered Roofing Systems",
    services: [
      {
        title: "Standing-Seam Metal",
        tag: "50+ Yr Lifespan",
        desc: "Concealed-fastener architectural panels engineered for extreme wind & hail protection.",
      },
      {
        title: "Natural Heritage Slate",
        tag: "75+ Yr Lifespan",
        desc: "Hand-selected quarried stone roofing for prestige residences and estates.",
      },
      {
        title: "Commercial TPO Flat",
        tag: "Energy Rated",
        desc: "High-reflectivity heat-welded membranes for warehouses and retail plazas.",
      },
    ],
    processTitle: "Zero-Surprise Roof Replacement",
    processSteps: [
      { num: "01", title: "Free Drone Inspection", detail: "4K thermal & aerial damage report in 24 hrs." },
      { num: "02", title: "Fixed-Price Proposal", detail: "Material samples, clear specs & financing." },
      { num: "03", title: "Master Crew Install", detail: "Clean magnetic sweep & 50-year registration." },
    ],
    quote:
      "Their drone inspection caught hidden flashing leaks our insurer missed. Installed our standing-seam roof in 3 days.",
    quoteAuthor: "David Morales",
    quoteRole: "Homeowner · Austin TX",
    bookingHeading: "Schedule Your Free Drone Roof Inspection",
    bookingSub: "Transparent itemised quote delivered within 24 hours.",
  },
  "primeflow-hvac": {
    isLight: false,
    pageBg: "bg-[#060B15]",
    headerBg: "bg-[#060B15]/95 border-cyan-400/15",
    surfaceBg: "bg-[#0B1324]",
    surfaceBorder: "border-cyan-400/15",
    headingText: "text-white",
    bodyText: "text-[#CBD5E1]",
    mutedText: "text-[#94A3B8]",
    accentBg: "bg-cyan-500/15",
    accentText: "text-[#00D9FF]",
    ctaBg: "bg-[#00D9FF]",
    ctaText: "text-[#060B15]",
    navLinks: ["Climate Systems", "Smart Control", "Care Plans", "Dispatch"],
    heroBadge: "Whisper-Quiet Inverter Engineering",
    heroTitle: "Silent, Intelligent Climate Engineering for Modern Spaces.",
    heroDesc:
      "High-efficiency inverter heat pumps, architectural multi-zone ducting and 24/7 telemetry-backed servicing.",
    primaryCta: "Request System Quote",
    secondaryCta: "24/7 Emergency",
    stats: [
      { value: "42%", label: "Energy Saved" },
      { value: "19dB", label: "Whisper Quiet" },
      { value: "4-Hr", label: "Emergency SLA" },
    ],
    servicesTitle: "Smart Climate Solutions",
    services: [
      {
        title: "Inverter Heat Pumps",
        tag: "All-Season SEER2",
        desc: "Variable-speed heating and cooling that slashes utility bills year-round.",
      },
      {
        title: "Multi-Zone Smart Ducting",
        tag: "Room Telemetry",
        desc: "Independent precision temperature control across bedrooms, studios & living zones.",
      },
      {
        title: "Whole-Home Care Plans",
        tag: "From $24/mo",
        desc: "Bi-annual thermal diagnostics, filter servicing & zero emergency callout fees.",
      },
    ],
    processTitle: "Precision Climate Delivery",
    processSteps: [
      { num: "01", title: "Thermal Load Audit", detail: "Room-by-room Manual J airflow modeling." },
      { num: "02", title: "Rebate & Quote Plan", detail: "Full energy rebates applied upfront." },
      { num: "03", title: "Clean Commissioning", detail: "Smart thermostat sync & 10-yr parts coverage." },
    ],
    quote:
      "Cut our winter heating bill by nearly 40% and you literally cannot hear the heat pump running.",
    quoteAuthor: "Rachel Lin",
    quoteRole: "Property Owner · Toronto",
    bookingHeading: "Get Your Custom Climate Quote or Dispatch",
    bookingSub: "Same-day NATE-certified engineers across residential & commercial.",
  },
  "aurelia-interiors": {
    isLight: false,
    pageBg: "bg-[#0D0B0A]",
    headerBg: "bg-[#0D0B0A]/95 border-[#C8A478]/20",
    surfaceBg: "bg-[#151210]",
    surfaceBorder: "border-[#C8A478]/20",
    headingText: "text-[#F4EFEA]",
    bodyText: "text-[#D4CBC2]",
    mutedText: "text-[#9B9186]",
    accentBg: "bg-[#C8A478]/15",
    accentText: "text-[#DFC097]",
    ctaBg: "bg-[#C8A478]",
    ctaText: "text-[#0D0B0A]",
    navLinks: ["Lookbook", "Atelier", "Materials", "Commission"],
    heroBadge: "London · New York · Dubai",
    heroTitle: "Sculpted Interiors Defined by Light & Proportion.",
    heroDesc:
      "Turnkey interior architecture for private penthouses, coastal villas and intimate luxury hospitality spaces.",
    primaryCta: "Begin Private Brief",
    secondaryCta: "View Lookbook",
    stats: [
      { value: "48+", label: "Private Estates" },
      { value: "3", label: "Global Studios" },
      { value: "RIBA", label: "Associate Craft" },
    ],
    servicesTitle: "Selected Architectural Works",
    services: [
      {
        title: "Kensington Penthouse",
        tag: "London, UK",
        desc: "Fluted walnut joinery, honed Roman travertine & hand-patinated bronze lighting.",
      },
      {
        title: "Horizon Glass Villa",
        tag: "Malibu / Aspen",
        desc: "Monolithic concrete planes, warm cedar soffits & mirror-pool indoor-outdoor flow.",
      },
      {
        title: "Serena Twilight Suite",
        tag: "Dubai",
        desc: "Carved limestone arches, bouclé textiles & bespoke artisanal bronze fixtures.",
      },
    ],
    processTitle: "Atelier Commission Method",
    processSteps: [
      { num: "01", title: "Spatial Monograph", detail: "Architectural light study & layout choreography." },
      { num: "02", title: "Material Curation", detail: "Quarried stone, custom textiles & joinery samples." },
      { num: "03", title: "Turnkey Styling", detail: "Artisanal procurement through white-glove handover." },
    ],
    quote:
      "Aurelia transformed our Belgravia residence into a sanctuary of warm stone and effortless calm.",
    quoteAuthor: "H. & S. Kensington",
    quoteRole: "Private Residence · London",
    bookingHeading: "Submit a Confidential Commission Brief",
    bookingSub: "Private consultations available in London, New York & Dubai.",
  },
};

export function ScrollableSiteBlockPreview({
  project,
  mode = "desktop",
  heightClass,
  priority = false,
  hasFloatingPhoneOverlay = false,
}: {
  project: PortfolioProject;
  mode?: "desktop" | "mobile" | "mini-phone";
  heightClass?: string;
  priority?: boolean;
  hasFloatingPhoneOverlay?: boolean;
}) {
  const slug = project.slug as DemoBrandSlug;
  const content = SITE_CONTENT[slug] ?? SITE_CONTENT["motionpeak-physiotherapy"];
  const footerSpec = DEMO_BRAND_FOOTER_SPECS[slug] ?? DEMO_BRAND_FOOTER_SPECS["motionpeak-physiotherapy"];
  const isMiniPhone = mode === "mini-phone";
  const isMobileFull = mode === "mobile";

  if (isMiniPhone) {
    return (
      <div
        aria-label={`Scrollable mobile website preview for ${project.name}`}
        className={cn(
          "portfolio-mini-scroll relative w-full overflow-y-auto overscroll-contain scroll-smooth",
          content.pageBg,
          heightClass ?? "h-full"
        )}
      >
        {/* Sticky Mobile Header with Brand Logo */}
        <header
          className={cn(
            "sticky top-0 z-20 flex items-center justify-between border-b px-2 py-1.5 backdrop-blur-md",
            content.headerBg
          )}
        >
          <DemoBrandLogo
            slug={slug}
            size="xs"
            theme={content.isLight ? "light" : "dark"}
          />
          <span
            className={cn(
              "inline-flex h-4 w-4 items-center justify-center rounded border",
              content.isLight
                ? "border-black/15 text-[#0F172A]"
                : "border-white/20 text-white/85"
            )}
          >
            <Menu className="h-2.5 w-2.5" />
          </span>
        </header>

        {/* Mobile Hero Section */}
        <section className="relative">
          <div className="relative h-24 w-full overflow-hidden">
            <Image
              src={project.image}
              alt={project.name}
              fill
              sizes="180px"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/15" />
            <span className="absolute bottom-1.5 left-2 rounded-full bg-black/60 px-1.5 py-0.5 font-mono text-[6px] tracking-wider text-[#FFF1C6] uppercase backdrop-blur-sm">
              {content.heroBadge}
            </span>
          </div>

          <div className="p-2">
            <h4 className={cn("font-display text-[9px] font-bold leading-[1.2]", content.headingText)}>
              {content.heroTitle}
            </h4>
            <p className={cn("mt-1 text-[7px] leading-[1.35]", content.mutedText)}>
              {content.heroDesc}
            </p>
            <div
              className={cn(
                "mt-2 rounded-full px-2 py-1 text-center text-[7px] font-bold",
                content.ctaBg,
                content.ctaText
              )}
            >
              {content.primaryCta} →
            </div>
          </div>
        </section>

        {/* Mobile Trust Metrics */}
        <section className="grid grid-cols-3 gap-1 px-2 pb-2">
          {content.stats.map((s) => (
            <div
              key={s.label}
              className={cn(
                "rounded-md border p-1 text-center",
                content.surfaceBg,
                content.surfaceBorder
              )}
            >
              <div className={cn("font-display text-[8px] font-bold", content.headingText)}>
                {s.value}
              </div>
              <div className={cn("text-[5.5px] leading-tight", content.mutedText)}>
                {s.label}
              </div>
            </div>
          ))}
        </section>

        {/* Mobile Services List */}
        <section className="space-y-1.5 px-2 py-2">
          <div className={cn("font-mono text-[6px] font-bold tracking-wider uppercase", content.accentText)}>
            {content.servicesTitle}
          </div>
          {content.services.map((svc) => (
            <div
              key={svc.title}
              className={cn(
                "rounded-lg border p-1.5",
                content.surfaceBg,
                content.surfaceBorder
              )}
            >
              <div className={cn("font-display text-[7.5px] font-bold", content.headingText)}>
                {svc.title}
              </div>
              <div className={cn("mt-0.5 text-[6px] leading-snug", content.mutedText)}>
                {svc.desc}
              </div>
            </div>
          ))}
        </section>

        {/* Mobile Testimonial + Booking CTA */}
        <section className="px-2 py-2">
          <div
            className={cn(
              "rounded-lg border p-2",
              content.surfaceBg,
              content.surfaceBorder
            )}
          >
            <div className="flex items-center gap-0.5 text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-2 w-2 fill-current" />
              ))}
            </div>
            <p className={cn("mt-1 text-[6.5px] italic leading-snug", content.bodyText)}>
              &ldquo;{content.quote}&rdquo;
            </p>
            <div className={cn("mt-1 text-[6px] font-semibold", content.headingText)}>
              — {content.quoteAuthor}
            </div>
          </div>
        </section>

        {/* Mobile Brand Footer */}
        <footer className={cn("mt-1 border-t px-2 py-2.5", footerSpec.bg, footerSpec.border)}>
          <DemoBrandLogo slug={slug} size="xs" theme="dark" />
          <p className={cn("mt-1 text-[6px] leading-snug", footerSpec.textMuted)}>
            {footerSpec.address}
          </p>
          <p className={cn("mt-0.5 text-[6px]", footerSpec.textMuted)}>
            {footerSpec.phone}
          </p>
          <div className={cn("mt-1.5 border-t pt-1 text-[5.5px]", footerSpec.border, footerSpec.textMuted)}>
            {footerSpec.copyright}
          </div>
        </footer>
      </div>
    );
  }

  // DESKTOP / TABLET FULL SCROLLABLE WEBSITE BLOCK PREVIEW (Container-Query Responsive)
  return (
    <div
      aria-label={`Scrollable live website preview for ${project.name}`}
      className={cn(
        "@container/preview portfolio-mini-scroll relative w-full overflow-x-clip overflow-y-auto overscroll-contain scroll-smooth",
        content.pageBg,
        heightClass ?? "h-[320px] sm:h-[360px]"
      )}
    >
      {/* 1. Sticky Website Header with Brand Logo, Nav & Primary CTA */}
      <header
        className={cn(
          "sticky top-0 z-20 flex min-w-0 items-center justify-between gap-2 border-b px-3 py-2 backdrop-blur-md @md/preview:px-4 @md/preview:py-2.5",
          content.headerBg
        )}
      >
        <div className="min-w-0 shrink">
          <DemoBrandLogo
            slug={slug}
            size="sm"
            theme={content.isLight ? "light" : "dark"}
          />
        </div>

        <nav
          className={cn(
            "items-center gap-3.5 text-[10px] font-medium",
            isMobileFull ? "hidden" : "hidden @xl/preview:flex",
            content.bodyText
          )}
        >
          {content.navLinks.map((item) => (
            <span key={item} className="whitespace-nowrap opacity-85">
              {item}
            </span>
          ))}
        </nav>

        <span
          className={cn(
            "shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[8.5px] font-bold shadow-sm @sm/preview:px-3 @sm/preview:text-[9px]",
            content.ctaBg,
            content.ctaText
          )}
        >
          {content.primaryCta}
        </span>
      </header>

      {/* 2. Flagship Hero Section with HD Photography */}
      <section className="relative overflow-hidden">
        <div className="relative min-h-[215px] w-full @sm/preview:min-h-[235px] @md/preview:min-h-[250px]">
          <Image
            src={project.image}
            alt={project.imageAlt}
            fill
            priority={priority}
            quality={90}
            sizes="(max-width: 1024px) 92vw, 680px"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050814]/94 via-[#050814]/50 to-[#050814]/25" />

          <div
            className={cn(
              "relative z-10 flex min-h-[215px] flex-col justify-end p-3.5 @sm/preview:min-h-[235px] @sm/preview:p-4 @md/preview:min-h-[250px] @md/preview:p-5",
              hasFloatingPhoneOverlay && !isMobileFull && "xl:pr-36"
            )}
          >
            <span className="inline-flex w-fit max-w-full truncate rounded-full border border-white/25 bg-black/55 px-2.5 py-0.5 font-mono text-[8px] tracking-[0.14em] text-[#FFF1C6] uppercase backdrop-blur-md @sm/preview:text-[8.5px]">
              {content.heroBadge}
            </span>
            <h3 className="mt-2 font-display text-base font-bold leading-[1.16] text-white @sm/preview:text-lg @md/preview:text-xl">
              {content.heroTitle}
            </h3>
            <p className="mt-1.5 line-clamp-2 max-w-md text-[10px] leading-relaxed text-[#E2E8F8]/90 @sm/preview:text-[10.5px]">
              {content.heroDesc}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[9px] font-bold text-[#05070D] shadow-md @sm/preview:text-[9.5px]"
                style={{ backgroundColor: project.accentHex }}
              >
                {content.primaryCta}
                <ArrowRight className="h-2.5 w-2.5" />
              </span>
              <span className="rounded-full border border-white/25 bg-black/45 px-3 py-1 text-[9px] font-medium text-white backdrop-blur-sm @sm/preview:text-[9.5px]">
                {content.secondaryCta}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Trust Metrics Strip */}
      <section className={cn("border-b px-3 py-3 @md/preview:px-4 @md/preview:py-3.5", content.surfaceBorder)}>
        <div className="grid grid-cols-3 gap-1.5 @sm/preview:gap-2.5">
          {content.stats.map((st) => (
            <div
              key={st.label}
              className={cn(
                "min-w-0 rounded-xl border px-1.5 py-2 text-center @sm/preview:px-3",
                content.surfaceBg,
                content.surfaceBorder
              )}
            >
              <div className={cn("truncate font-display text-xs font-bold @sm/preview:text-sm @lg/preview:text-base", content.headingText)}>
                {st.value}
              </div>
              <div className={cn("truncate text-[8px] font-medium @sm/preview:text-[9px]", content.mutedText)}>
                {st.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Core Services / Offerings Grid */}
      <section className="px-3 py-4 @md/preview:px-4 @md/preview:py-5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className={cn("inline-block rounded-full px-2 py-0.5 font-mono text-[8px] font-semibold tracking-[0.16em] uppercase", content.accentBg, content.accentText)}>
              Core Offerings
            </span>
            <h4 className={cn("mt-1 font-display text-sm font-bold @md/preview:text-base", content.headingText)}>
              {content.servicesTitle}
            </h4>
          </div>
          <span className={cn("hidden shrink-0 text-[9px] font-semibold @md/preview:inline", content.accentText)}>
            View All →
          </span>
        </div>

        <div
          className={cn(
            "mt-3 grid gap-2.5",
            isMobileFull ? "grid-cols-1" : "grid-cols-1 @md/preview:grid-cols-2 @xl/preview:grid-cols-3"
          )}
        >
          {content.services.map((svc) => (
            <div
              key={svc.title}
              className={cn(
                "min-w-0 rounded-xl border p-3",
                content.surfaceBg,
                content.surfaceBorder
              )}
            >
              <span className={cn("font-mono text-[8px] font-semibold uppercase", content.accentText)}>
                {svc.tag}
              </span>
              <div className={cn("mt-1 font-display text-xs font-bold", content.headingText)}>
                {svc.title}
              </div>
              <p className={cn("mt-1 text-[9.5px] leading-relaxed", content.mutedText)}>
                {svc.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. 3-Step Client Process & Conversion Architecture */}
      <section className={cn("border-t px-3 py-4 @md/preview:px-4 @md/preview:py-5", content.surfaceBorder)}>
        <div className={cn("font-mono text-[8px] font-semibold tracking-[0.18em] uppercase", content.accentText)}>
          How It Works
        </div>
        <h4 className={cn("mt-1 font-display text-sm font-bold", content.headingText)}>
          {content.processTitle}
        </h4>
        <div
          className={cn(
            "mt-3 grid gap-2.5",
            isMobileFull ? "grid-cols-1" : "grid-cols-1 @md/preview:grid-cols-3"
          )}
        >
          {content.processSteps.map((step) => (
            <div
              key={step.num}
              className={cn(
                "min-w-0 rounded-xl border p-3",
                content.surfaceBg,
                content.surfaceBorder
              )}
            >
              <div className={cn("font-mono text-[9px] font-bold", content.accentText)}>
                STEP {step.num}
              </div>
              <div className={cn("mt-1 font-display text-[11px] font-bold", content.headingText)}>
                {step.title}
              </div>
              <p className={cn("mt-0.5 text-[9.5px] leading-snug", content.mutedText)}>
                {step.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Verified Client Review + Conversion CTA Strip */}
      <section className="px-3 pb-4 @md/preview:px-4 @md/preview:pb-5">
        <div
          className={cn(
            "grid gap-3",
            isMobileFull ? "grid-cols-1" : "grid-cols-1 @lg/preview:grid-cols-12"
          )}
        >
          <div
            className={cn(
              "min-w-0 rounded-xl border p-3.5",
              !isMobileFull && "@lg/preview:col-span-7",
              content.surfaceBg,
              content.surfaceBorder
            )}
          >
            <div className="flex items-center gap-0.5 text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-3 w-3 fill-current" />
              ))}
              <span className={cn("ml-1.5 font-mono text-[8px] uppercase", content.mutedText)}>
                Verified Client
              </span>
            </div>
            <p className={cn("mt-2 text-[10.5px] italic leading-relaxed", content.bodyText)}>
              &ldquo;{content.quote}&rdquo;
            </p>
            <div className={cn("mt-2 text-[9.5px] font-bold", content.headingText)}>
              {content.quoteAuthor}{" "}
              <span className={cn("font-normal", content.mutedText)}>· {content.quoteRole}</span>
            </div>
          </div>

          <div
            className={cn(
              "flex min-w-0 flex-col justify-between rounded-xl border p-3.5",
              !isMobileFull && "@lg/preview:col-span-5",
              content.surfaceBg,
              content.surfaceBorder
            )}
          >
            <div>
              <div className="inline-flex items-center gap-1 text-[8.5px] font-semibold text-emerald-500">
                <ShieldCheck className="h-3 w-3" />
                Fast Response Guaranteed
              </div>
              <div className={cn("mt-1 font-display text-xs font-bold leading-snug", content.headingText)}>
                {content.bookingHeading}
              </div>
              <p className={cn("mt-1 text-[9px] leading-snug", content.mutedText)}>
                {content.bookingSub}
              </p>
            </div>
            <div className="mt-2.5 space-y-1.5">
              <div className="flex items-center gap-1.5 text-[8.5px]">
                <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-500" />
                <span className={content.mutedText}>No obligation · Instant confirmation</span>
              </div>
              <div
                className={cn(
                  "rounded-full py-1.5 text-center text-[9.5px] font-bold",
                  content.ctaBg,
                  content.ctaText
                )}
              >
                {content.primaryCta} →
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Proper Multi-Column Brand Footer */}
      <DemoBrandFooter slug={slug} compact />
    </div>
  );
}
