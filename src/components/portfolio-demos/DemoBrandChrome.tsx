"use client";

import React from "react";
import { Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export type DemoBrandSlug =
  | "motionpeak-physiotherapy"
  | "ivory-dental-studio"
  | "apex-roofing-solutions"
  | "primeflow-hvac"
  | "aurelia-interiors";

interface BrandFooterSpec {
  bg: string;
  border: string;
  textPrimary: string;
  textMuted: string;
  accent: string;
  tagline: string;
  accreditation: string;
  col1Title: string;
  col1Links: string[];
  col2Title: string;
  col2Links: string[];
  address: string;
  hours: string;
  phone: string;
  email: string;
  copyright: string;
}

export const DEMO_BRAND_FOOTER_SPECS: Record<DemoBrandSlug, BrandFooterSpec> = {
  "motionpeak-physiotherapy": {
    bg: "bg-[#090E1A]",
    border: "border-white/10",
    textPrimary: "text-white",
    textMuted: "text-[#94A3B8]",
    accent: "#38BDF8",
    tagline:
      "Evidence-led sports rehabilitation, 3D gait telemetry & clinician-guided recovery pathways.",
    accreditation: "HCPC & CSP Accredited Clinical Practice",
    col1Title: "Treatments",
    col1Links: [
      "Knee & ACL Rehabilitation",
      "Spine & Posture Care",
      "Shoulder & Rotator Rehab",
      "Running Biomechanics Lab",
    ],
    col2Title: "Clinic",
    col2Links: [
      "Our Specialists",
      "Diagnostic Process",
      "Insurance & Pricing",
      "Book Assessment",
    ],
    address: "42 Harley Wellness Quarter, London W1G",
    hours: "Mon–Sat · 07:30 – 20:00",
    phone: "+44 (0)20 7946 0821",
    email: "care@motionpeak.concept",
    copyright: "© 2026 MotionPeak Physiotherapy Ltd",
  },
  "ivory-dental-studio": {
    bg: "bg-[#14110F]",
    border: "border-[#D9C8B0]/15",
    textPrimary: "text-[#FAF7F2]",
    textMuted: "text-[#A8A29E]",
    accent: "#D9B98B",
    tagline:
      "Architectural sanctuary for hand-layered porcelain veneers, clear aligners & gentle restorative care.",
    accreditation: "GDC Registered · 3D Digital Smile Studio",
    col1Title: "Treatments",
    col1Links: [
      "Hand-Layered Veneers",
      "Invisible Clear Aligners",
      "Guided Dental Implants",
      "Enamel-Safe Whitening",
    ],
    col2Title: "The Sanctuary",
    col2Links: [
      "Our Principal Clinicians",
      "Anxiety-Free Experience",
      "0% Monthly Finance",
      "Private Consultation",
    ],
    address: "18 Marylebone Lane, Mayfair, London",
    hours: "Mon–Sat · 08:30 – 19:00",
    phone: "+44 (0)20 7946 0419",
    email: "concierge@ivorydental.concept",
    copyright: "© 2026 Ivory Dental Studio",
  },
  "apex-roofing-solutions": {
    bg: "bg-[#070B14]",
    border: "border-white/10",
    textPrimary: "text-white",
    textMuted: "text-[#94A3B8]",
    accent: "#F59E0B",
    tagline:
      "Licensed architectural roofing, standing-seam metal systems & 24-hour certified storm restoration.",
    accreditation: "Licensed, Bonded & 50-Yr Workmanship Warranty",
    col1Title: "Roof Systems",
    col1Links: [
      "Standing-Seam Metal",
      "Architectural Natural Slate",
      "Class-4 Impact Shingles",
      "Commercial TPO Membrane",
    ],
    col2Title: "Company",
    col2Links: [
      "Drone Roof Inspections",
      "Instant Cost Estimator",
      "Storm Insurance Claims",
      "Warranty & Financing",
    ],
    address: "1200 Timberline Industrial Pkwy, Austin TX",
    hours: "24/7 Emergency Dispatch · Mon–Sat 07:00–19:00",
    phone: "+1 (512) 555-0194",
    email: "inspections@apexroofing.concept",
    copyright: "© 2026 Apex Roofing Solutions Inc.",
  },
  "primeflow-hvac": {
    bg: "bg-[#04070E]",
    border: "border-cyan-400/15",
    textPrimary: "text-white",
    textMuted: "text-[#94A3B8]",
    accent: "#00D9FF",
    tagline:
      "Whisper-quiet inverter heat pumps, architectural multi-zone ducting & telemetry-backed care plans.",
    accreditation: "NATE Certified · ENERGY STAR Premier Partner",
    col1Title: "Climate Systems",
    col1Links: [
      "Inverter Heat Pumps",
      "Multi-Zone Smart Ducting",
      "Indoor Air Filtration",
      "Commercial VRF Climate",
    ],
    col2Title: "Support",
    col2Links: [
      "24-Hr Emergency Dispatch",
      "Seasonal Care Plans",
      "Energy Rebate Calculator",
      "System Diagnostics",
    ],
    address: "880 Meridian Tech Park, Toronto ON",
    hours: "24/7 Rapid Dispatch · Mon–Sun",
    phone: "+1 (416) 555-0148",
    email: "dispatch@primeflowhvac.concept",
    copyright: "© 2026 PrimeFlow Climate Engineering",
  },
  "aurelia-interiors": {
    bg: "bg-[#0A0807]",
    border: "border-[#C8A478]/20",
    textPrimary: "text-[#F4EFEA]",
    textMuted: "text-[#9B9186]",
    accent: "#C8A478",
    tagline:
      "Bespoke residential & hospitality interior architecture defined by natural stone, light & proportion.",
    accreditation: "RIBA & BIID Associate Design Atelier",
    col1Title: "Disciplines",
    col1Links: [
      "Private Penthouses",
      "Architectural Villas",
      "Boutique Hospitality",
      "Bespoke Furniture & Lighting",
    ],
    col2Title: "Atelier",
    col2Links: [
      "Selected Lookbook",
      "Material Library",
      "Commission Process",
      "Private Client Desk",
    ],
    address: "24 Pimlico Road, Belgravia · New York · Dubai",
    hours: "By Private Appointment · Mon–Fri",
    phone: "+44 (0)20 7946 0905",
    email: "atelier@aureliainteriors.concept",
    copyright: "© 2026 Aurelia Interiors Atelier",
  },
};

/**
 * Bespoke geometric SVG brand logo + wordmark for each of the 5 portfolio showcase websites.
 */
export function DemoBrandLogo({
  slug,
  size = "md",
  theme = "auto",
}: {
  slug: DemoBrandSlug;
  size?: "xs" | "sm" | "md";
  theme?: "auto" | "dark" | "light";
}) {
  const iconDim =
    size === "xs"
      ? "h-5 w-5 rounded-md"
      : size === "sm"
        ? "h-7 w-7 rounded-lg"
        : "h-9 w-9 rounded-xl";

  const svgDim = size === "xs" ? "h-3 w-3" : size === "sm" ? "h-4 w-4" : "h-5 w-5";
  const titleCls =
    size === "xs"
      ? "text-[9px]"
      : size === "sm"
        ? "text-xs"
        : "text-base";
  const subCls =
    size === "xs"
      ? "hidden"
      : size === "sm"
        ? "text-[7px] tracking-[0.16em]"
        : "text-[9px] tracking-[0.2em]";

  if (slug === "motionpeak-physiotherapy") {
    const isLightBg = theme === "light";
    return (
      <div className="inline-flex min-w-0 items-center gap-2">
        <span
          className={cn(
            "inline-flex shrink-0 items-center justify-center bg-[#0F172A] text-[#38BDF8] ring-1 ring-[#38BDF8]/35",
            iconDim
          )}
        >
          <svg viewBox="0 0 24 24" fill="none" className={svgDim} aria-hidden="true">
            <path
              d="M3 15.5H7.2L10 7.5L13.5 17.5L16.3 11.5H21"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="10" cy="7.5" r="1.4" fill="#E0F2FE" />
          </svg>
        </span>
        <div className="min-w-0 leading-tight">
          <div
            className={cn(
              "truncate font-display font-bold tracking-tight",
              titleCls,
              isLightBg ? "text-[#0F172A]" : "text-white"
            )}
          >
            Motion<span className="text-[#0284C7]">Peak</span>
          </div>
          <div
            className={cn(
              "truncate font-mono uppercase",
              subCls,
              isLightBg ? "text-[#64748B]" : "text-[#94A3B8]"
            )}
          >
            Physiotherapy &amp; Biomechanics
          </div>
        </div>
      </div>
    );
  }

  if (slug === "ivory-dental-studio") {
    const isLightBg = theme === "light";
    return (
      <div className="inline-flex min-w-0 items-center gap-2">
        <span
          className={cn(
            "inline-flex shrink-0 items-center justify-center border border-[#C9A66B]/55 bg-[#1C1917] text-[#E6C792]",
            iconDim
          )}
        >
          <svg viewBox="0 0 24 24" fill="none" className={svgDim} aria-hidden="true">
            <path
              d="M7.5 6.5C9.4 5.4 11 6.4 12 7.2C13 6.4 14.6 5.4 16.5 6.5C18.5 7.7 18.6 10.7 17.4 14.4C16.6 16.9 15.7 19 14.6 19C13.7 19 13.3 15.4 12 15.4C10.7 15.4 10.3 19 9.4 19C8.3 19 7.4 16.9 6.6 14.4C5.4 10.7 5.5 7.7 7.5 6.5Z"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
            <path d="M12 3.2L12.7 4.7L14.2 5.4L12.7 6.1L12 7.6L11.3 6.1L9.8 5.4L11.3 4.7L12 3.2Z" fill="#F5E6C8" />
          </svg>
        </span>
        <div className="min-w-0 leading-tight">
          <div
            className={cn(
              "truncate font-editorial tracking-tight",
              size === "md" ? "text-lg sm:text-xl" : size === "sm" ? "text-xs sm:text-sm" : "text-[10px]",
              isLightBg ? "text-[#1C1917]" : "text-[#FAF7F2]"
            )}
          >
            Ivory <span className="italic text-[#B5894C]">Dental Studio</span>
          </div>
          <div
            className={cn(
              "truncate font-mono uppercase",
              subCls,
              isLightBg ? "text-[#78716C]" : "text-[#A8A29E]"
            )}
          >
            Cosmetic &amp; Restorative
          </div>
        </div>
      </div>
    );
  }

  if (slug === "apex-roofing-solutions") {
    return (
      <div className="inline-flex min-w-0 items-center gap-2">
        <span
          className={cn(
            "inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white shadow-sm",
            iconDim
          )}
        >
          <svg viewBox="0 0 24 24" fill="none" className={svgDim} aria-hidden="true">
            <path
              d="M3 14.5L12 5.5L21 14.5"
              stroke="#FBBF24"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M6.5 17.5L12 12L17.5 17.5"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <div className="min-w-0 leading-tight">
          <div className={cn("truncate font-display font-bold tracking-tight text-white", titleCls)}>
            APEX <span className="text-[#F59E0B]">ROOFING</span>
          </div>
          <div className={cn("truncate font-mono text-[#94A3B8] uppercase", subCls)}>
            Architectural Systems
          </div>
        </div>
      </div>
    );
  }

  if (slug === "primeflow-hvac") {
    return (
      <div className="inline-flex min-w-0 items-center gap-2">
        <span
          className={cn(
            "inline-flex shrink-0 items-center justify-center border border-cyan-400/45 bg-cyan-500/15 text-[#00D9FF]",
            iconDim
          )}
        >
          <svg viewBox="0 0 24 24" fill="none" className={svgDim} aria-hidden="true">
            <path
              d="M4 9.5H15.5C17.2 9.5 18.5 8.2 18.5 6.8C18.5 5.4 17.2 4.3 15.8 4.3C14.7 4.3 13.8 5 13.5 5.9"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M3 13.5H18.5C20 13.5 21 14.6 21 16C21 17.4 19.9 18.5 18.5 18.5C17.4 18.5 16.5 17.8 16.2 16.9"
              stroke="#7DD3FC"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path d="M5 17.5H12.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </span>
        <div className="min-w-0 leading-tight">
          <div className={cn("truncate font-display font-bold tracking-tight text-white", titleCls)}>
            PrimeFlow <span className="text-[#00D9FF]">HVAC</span>
          </div>
          <div className={cn("truncate font-mono text-[#94A3B8] uppercase", subCls)}>
            Smart Climate Engineering
          </div>
        </div>
      </div>
    );
  }

  // Aurelia Interiors
  return (
    <div className="inline-flex min-w-0 items-center gap-2">
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center border border-[#C8A478]/55 bg-[#171310] text-[#DFC097]",
          iconDim
        )}
      >
        <svg viewBox="0 0 24 24" fill="none" className={svgDim} aria-hidden="true">
          <path
            d="M12 4L19 19H15.8L12 10.6L8.2 19H5L12 4Z"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <path d="M8.5 15.2H15.5" stroke="#C8A478" strokeWidth="1.5" />
        </svg>
      </span>
      <div className="min-w-0 leading-tight">
        <div
          className={cn(
            "truncate font-editorial tracking-[0.06em] text-[#F4EFEA]",
            size === "md" ? "text-lg sm:text-xl" : size === "sm" ? "text-xs sm:text-sm" : "text-[10px]"
          )}
        >
          AURELIA <span className="italic text-[#C8A478]">Interiors</span>
        </div>
        <div className={cn("truncate font-mono text-[#9B9186] uppercase", subCls)}>
          London · New York · Dubai
        </div>
      </div>
    </div>
  );
}

/**
 * Full multi-column brand footer used across all 5 full `/live` demo sites and scrollable previews.
 */
export function DemoBrandFooter({
  slug,
  compact = false,
}: {
  slug: DemoBrandSlug;
  compact?: boolean;
}) {
  const spec = DEMO_BRAND_FOOTER_SPECS[slug];

  if (compact) {
    return (
      <footer className={cn("border-t px-3.5 py-5 @md/preview:px-4 @md/preview:py-6", spec.bg, spec.border)}>
        <div className="grid grid-cols-1 gap-5 @lg/preview:grid-cols-12">
          <div className="min-w-0 @lg/preview:col-span-5">
            <DemoBrandLogo slug={slug} size="sm" theme="dark" />
            <p className={cn("mt-2.5 text-[10px] leading-relaxed", spec.textMuted)}>
              {spec.tagline}
            </p>
            <div className="mt-2.5 inline-flex max-w-full items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[9px] text-white/80">
              <ShieldCheck className="h-3 w-3 shrink-0" style={{ color: spec.accent }} />
              <span className="truncate">{spec.accreditation}</span>
            </div>
          </div>

          <div className="min-w-0 @lg/preview:col-span-3">
            <div className="font-mono text-[9px] font-semibold tracking-[0.18em] text-white/90 uppercase">
              {spec.col1Title}
            </div>
            <ul className={cn("mt-2 space-y-1 text-[10px]", spec.textMuted)}>
              {spec.col1Links.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 @lg/preview:col-span-4">
            <div className="font-mono text-[9px] font-semibold tracking-[0.18em] text-white/90 uppercase">
              Contact &amp; Hours
            </div>
            <ul className={cn("mt-2 space-y-1.5 text-[10px]", spec.textMuted)}>
              <li className="flex items-start gap-1.5">
                <MapPin className="mt-0.5 h-3 w-3 shrink-0" style={{ color: spec.accent }} />
                <span>{spec.address}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Clock className="h-3 w-3 shrink-0" style={{ color: spec.accent }} />
                <span>{spec.hours}</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Phone className="h-3 w-3 shrink-0" style={{ color: spec.accent }} />
                <span>{spec.phone}</span>
              </li>
            </ul>
          </div>
        </div>

        <div
          className={cn(
            "mt-5 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-[9px]",
            spec.border,
            spec.textMuted
          )}
        >
          <span>{spec.copyright}</span>
          <span>Privacy · Terms · Concept by TeraNova Infotech</span>
        </div>
      </footer>
    );
  }

  return (
    <footer className={cn("border-t", spec.bg, spec.border)}>
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <DemoBrandLogo slug={slug} size="md" theme="dark" />
            <p className={cn("mt-4 text-sm leading-relaxed", spec.textMuted)}>
              {spec.tagline}
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-white/85">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" style={{ color: spec.accent }} />
              <span>{spec.accreditation}</span>
            </div>
          </div>

          <div className="md:col-span-3">
            <div className="font-mono text-[10px] font-semibold tracking-[0.2em] text-white uppercase">
              {spec.col1Title}
            </div>
            <ul className={cn("mt-4 space-y-2.5 text-xs", spec.textMuted)}>
              {spec.col1Links.map((item) => (
                <li key={item} className="transition-colors hover:text-white">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <div className="font-mono text-[10px] font-semibold tracking-[0.2em] text-white uppercase">
              {spec.col2Title}
            </div>
            <ul className={cn("mt-4 space-y-2.5 text-xs", spec.textMuted)}>
              {spec.col2Links.map((item) => (
                <li key={item} className="transition-colors hover:text-white">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <div className="font-mono text-[10px] font-semibold tracking-[0.2em] text-white uppercase">
              Studio Contact
            </div>
            <ul className={cn("mt-4 space-y-3 text-xs", spec.textMuted)}>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: spec.accent }} />
                <span>{spec.address}</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 shrink-0" style={{ color: spec.accent }} />
                <span>{spec.hours}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0" style={{ color: spec.accent }} />
                <span>{spec.phone}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0" style={{ color: spec.accent }} />
                <span>{spec.email}</span>
              </li>
            </ul>
          </div>
        </div>

        <div
          className={cn(
            "mt-10 flex flex-col items-center justify-between gap-3 border-t pt-6 text-xs sm:flex-row",
            spec.border,
            spec.textMuted
          )}
        >
          <span>{spec.copyright}. All rights reserved.</span>
          <span>Original Interactive Showcase Concept Designed &amp; Engineered by TeraNova Infotech.</span>
        </div>
      </div>
    </footer>
  );
}
