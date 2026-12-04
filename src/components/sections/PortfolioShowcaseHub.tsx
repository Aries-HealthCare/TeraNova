"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Globe2,
  Layers,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { portfolioProjects, type PortfolioProject } from "@/data/portfolio";
import { getWhatsAppUrl } from "@/config/site";
import { cn } from "@/lib/utils";

const FILTER_TABS = [
  { key: "all", label: "All Showcases" },
  { key: "healthcare-physiotherapy", label: "Healthcare" },
  { key: "dental-clinics", label: "Dental" },
  { key: "roofing-construction", label: "Roofing" },
  { key: "hvac-plumbing", label: "HVAC" },
  { key: "interior-design", label: "Interior Design" },
];

function RealisticBrowserMockup({
  project,
  featured = false,
  priority = false,
}: {
  project: PortfolioProject;
  featured?: boolean;
  priority?: boolean;
}) {
  return (
    <div className="relative">
      {/* Realistic Desktop Browser Chrome */}
      <div className="relative overflow-hidden rounded-2xl border border-[#D4AF37]/32 bg-[#070B19] shadow-[0_28px_70px_-22px_rgba(0,0,0,0.92)] transition-all duration-500 group-hover:border-[#FFD36A]/75 group-hover:shadow-[0_32px_80px_-20px_rgba(212,175,55,0.28)]">
        {/* Browser Top Bar */}
        <div className="flex items-center justify-between border-b border-[#F5F7FF]/10 bg-[#0A1024] px-3.5 py-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-300/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          </div>
          <div className="rounded-md border border-[#F5F7FF]/10 bg-[#050814] px-3 py-0.5 font-mono text-[10px] text-[#A4AEC4]">
            https://{project.previewDomain}
          </div>
          <span className="hidden font-mono text-[9px] tracking-[0.16em] text-[#FFD36A] uppercase sm:inline">
            HD Concept UI
          </span>
        </div>

        {/* Simulated Live Website Viewport */}
        <div
          className={cn(
            "relative w-full overflow-hidden",
            featured ? "aspect-[16/10]" : "aspect-[16/10]"
          )}
        >
          <Image
            src={project.image}
            alt={project.imageAlt}
            fill
            priority={priority}
            quality={92}
            sizes={
              featured
                ? "(max-width: 1024px) 96vw, 760px"
                : "(max-width: 768px) 96vw, 620px"
            }
            className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />

          {/* Diagonal Glass Specular Sheen on Hover */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-[130%] skew-x-[-20deg] bg-gradient-to-r from-transparent via-[#FFF1C6]/30 to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-[145%]"
          />

          {/* Editorial Scrim for Realistic Rendered Website UI */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#050814]/94 via-[#050814]/38 to-[#050814]/45" />

          {/* Mini Website Header Bar inside Viewport */}
          <div className="absolute inset-x-0 top-0 flex items-center justify-between px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full shadow-[0_0_10px_currentColor]"
                style={{ backgroundColor: project.accentHex, color: project.accentHex }}
              />
              <span className="font-display text-[11px] font-bold tracking-wide text-white/95">
                {project.name}
              </span>
            </div>
            <div className="hidden items-center gap-3 text-[10px] text-white/75 sm:flex">
              <span>Services</span>
              <span>Process</span>
              <span
                className="rounded-full px-2.5 py-0.5 font-semibold text-[#05070D]"
                style={{ backgroundColor: project.accentHex }}
              >
                {project.previewCta}
              </span>
            </div>
          </div>

          {/* Mini Hero Copy & CTA Inside Browser Frame */}
          <div className="absolute inset-x-0 bottom-0 p-4 pr-20 sm:p-6 sm:pr-28">
            <span className="inline-flex rounded-full border border-white/20 bg-[#050814]/70 px-2.5 py-0.5 font-mono text-[9px] tracking-[0.16em] text-[#FFF1C6] uppercase backdrop-blur-md">
              {project.industry}
            </span>
            <h3
              className={cn(
                "mt-2 font-display font-bold leading-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]",
                featured ? "text-xl sm:text-2xl" : "text-base sm:text-lg"
              )}
            >
              {project.previewHeadline}
            </h3>
            <p className="mt-1.5 line-clamp-2 max-w-md text-[11px] leading-relaxed text-[#E2E8F8]/88 sm:text-xs">
              {project.previewSubheadline}
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[10px] font-semibold text-[#05070D] shadow-lg">
              {project.previewCta}
              <ArrowRight className="h-3 w-3" />
            </div>
          </div>
        </div>
      </div>

      {/* Floating Responsive Mobile Phone Preview (Overlapped Bottom-Right) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-2 -bottom-3 hidden w-[92px] overflow-hidden rounded-[18px] border-2 border-[#D4AF37]/65 bg-[#060A18] p-1 shadow-[0_20px_45px_-8px_rgba(0,0,0,0.95)] transition-transform duration-500 ease-out group-hover:-translate-y-2 sm:block sm:w-[106px]"
      >
        <div className="relative aspect-[9/17] w-full overflow-hidden rounded-[13px] bg-[#050814]">
          <Image
            src={project.image}
            alt=""
            fill
            sizes="120px"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050814]/95 via-[#050814]/40 to-[#050814]/45" />
          <div className="absolute inset-x-0 top-1.5 flex justify-center">
            <span className="h-1 w-7 rounded-full bg-white/30" />
          </div>
          <div className="absolute inset-x-1.5 bottom-2">
            <div className="line-clamp-2 font-display text-[8px] font-bold leading-tight text-white">
              {project.name}
            </div>
            <div
              className="mt-1.5 rounded-full py-0.5 text-center text-[7px] font-bold text-[#05070D]"
              style={{ backgroundColor: project.accentHex }}
            >
              {project.previewCta}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PortfolioShowcaseHub() {
  const [selectedTab, setSelectedTab] = useState<string>("all");

  const visibleProjects = useMemo(() => {
    if (selectedTab === "all") return portfolioProjects;
    return portfolioProjects.filter((p) => p.industrySlug === selectedTab);
  }, [selectedTab]);

  const featuredProject = visibleProjects[0] ?? portfolioProjects[0];
  const secondaryProjects = visibleProjects.slice(1);

  return (
    <div className="space-y-8">
      {/* Filter Bar + Honest Studio Label */}
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div
          role="tablist"
          aria-label="Filter portfolio showcases by industry"
          className="gold-glass-card inline-flex flex-wrap items-center gap-1 rounded-2xl p-1.5 sm:rounded-full"
        >
          {FILTER_TABS.map((tab) => {
            const active = selectedTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedTab(tab.key)}
                className={cn(
                  "relative rounded-full px-4 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "text-[#05070D]"
                    : "text-[#D8DEE8] hover:text-white"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="portfolioFilterPill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#FFD36A] via-[#FFF1C6] to-[#00D9FF] shadow-[0_0_20px_-4px_rgba(255,211,106,0.7)]"
                  />
                )}
                <span className="relative z-10 font-semibold">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <span className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#080F24]/80 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em] text-[#FFF1C6] uppercase">
          <Sparkles className="h-3.5 w-3.5 text-[#FFD36A]" />
          {visibleProjects.length} Original Studio{" "}
          {visibleProjects.length === 1 ? "Build" : "Builds"}
        </span>
      </div>

      {/* Featured Flagship Showcase (Full-Width Split) */}
      <AnimatePresence mode="wait">
        <motion.article
          key={`featured-${featuredProject.slug}`}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
          className="gold-hero-panel group relative overflow-hidden rounded-3xl p-5 sm:p-7 lg:p-8"
        >
          <div className="grid items-center gap-8 lg:grid-cols-12">
            {/* Left: Interactive Browser + Floating Mobile Mockup */}
            <div className="lg:col-span-7">
              <Link
                href={`/portfolio/${featuredProject.slug}`}
                aria-label={`Inspect ${featuredProject.name} full case study`}
                className="block"
              >
                <RealisticBrowserMockup
                  project={featuredProject}
                  featured
                  priority
                />
              </Link>
            </div>

            {/* Right: Persuasive Case Study Details & Conversion CTAs */}
            <div className="lg:col-span-5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[#FFD36A]/50 bg-[#D4AF37]/15 px-3 py-0.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#FFD36A] uppercase">
                  {featuredProject.conceptBadge}
                </span>
                <span className="rounded-full border border-[#00D9FF]/35 bg-[#00D9FF]/10 px-3 py-0.5 font-mono text-[10px] text-[#00D9FF]">
                  {featuredProject.startingPackage}
                </span>
              </div>

              <h2 className="mt-4 font-display text-2xl font-bold text-white sm:text-3xl">
                {featuredProject.name}
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#D8DEE8]/88">
                {featuredProject.summary}
              </p>

              {/* Engineering & Lead Conversion Highlights */}
              <div className="mt-5 space-y-2 border-t border-[#D4AF37]/20 pt-4">
                <div className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#FFD36A] uppercase">
                  Lead-Generation Architecture Built In
                </div>
                {featuredProject.previewHighlights.map((highlight) => (
                  <div
                    key={highlight}
                    className="flex items-center gap-2 text-xs text-[#F5F7FF]/92"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#00D9FF]" />
                    <span>{highlight}</span>
                  </div>
                ))}
              </div>

              {/* Meta Specs Row */}
              <div className="mt-5 flex flex-wrap items-center gap-3 text-[11px] text-[#A4AEC4]">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#F5F7FF]/12 bg-[#060A18]/85 px-2.5 py-1">
                  <Clock className="h-3.5 w-3.5 text-[#FFD36A]" />
                  {featuredProject.timeline}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#F5F7FF]/12 bg-[#060A18]/85 px-2.5 py-1">
                  <Globe2 className="h-3.5 w-3.5 text-[#00D9FF]" />
                  {featuredProject.targetMarkets}
                </span>
                <div className="flex items-center gap-1">
                  {featuredProject.palette.map((hex) => (
                    <span
                      key={hex}
                      title={hex}
                      className="h-4 w-4 rounded-full border border-white/25"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              {/* Dual High-Conversion CTAs */}
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <Link
                  href={`/portfolio/${featuredProject.slug}/live`}
                  className="btn-teranova-gradient gold-light-sweep inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold sm:text-sm"
                >
                  Launch Live Website
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href={`/portfolio/${featuredProject.slug}`}
                  className="btn-gold-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-medium text-[#FFF1C6]"
                >
                  Work Study
                </Link>
                <Link
                  href={`/contact?package=${encodeURIComponent(
                    `Custom website like ${featuredProject.name} (${featuredProject.startingPackage})`
                  )}`}
                  className="rounded-full border border-[#F5F7FF]/20 bg-[#060A18]/85 px-4 py-2.5 text-xs font-medium text-[#E2E8F8] hover:border-[#00D9FF] hover:text-white"
                >
                  Build Similar
                </Link>
                <a
                  href={getWhatsAppUrl(
                    `Hi TeraNova Infotech, I saw the ${featuredProject.name} portfolio showcase and want a similar high-converting website for my business.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Ask about ${featuredProject.name} on WhatsApp`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#25D366]/50 bg-[#25D366]/14 text-[#86EFAC] transition-colors hover:border-[#25D366] hover:bg-[#25D366]/25 hover:text-white"
                >
                  <MessageCircle className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>
        </motion.article>
      </AnimatePresence>

      {/* Remaining Portfolio Showcases in 2-Column Editorial Gallery */}
      {secondaryProjects.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2">
          {secondaryProjects.map((project, idx) => (
            <motion.article
              key={project.slug}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.55,
                delay: idx * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="gold-glass-card gold-star-flare group flex flex-col justify-between rounded-3xl p-5 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#FFD36A]/75 sm:p-6"
            >
              <div>
                <Link
                  href={`/portfolio/${project.slug}`}
                  aria-label={`Inspect ${project.name} work study`}
                  className="block"
                >
                  <RealisticBrowserMockup project={project} />
                </Link>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#FFD36A] uppercase">
                    {project.industry}
                  </span>
                  <span className="rounded-full border border-[#00D9FF]/30 bg-[#00D9FF]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#00D9FF]">
                    {project.timeline}
                  </span>
                </div>

                <h3 className="mt-2 font-display text-xl font-bold text-white transition-colors group-hover:text-[#FFF1C6] sm:text-2xl">
                  <Link href={`/portfolio/${project.slug}`}>{project.name}</Link>
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#D8DEE8]/85 sm:text-sm">
                  {project.tagline}
                </p>

                {/* Engineering Benchmark Pills */}
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {project.engineeringBenchmarks.map((bench) => (
                    <span
                      key={bench}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#F5F7FF]/12 bg-[#060A18]/85 px-2.5 py-1 font-mono text-[10px] text-[#E2E8F8]"
                    >
                      <Layers className="h-3 w-3 text-[#FFD36A]" />
                      {bench}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#D4AF37]/20 pt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/portfolio/${project.slug}/live`}
                    className="btn-teranova-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                  >
                    Launch Live Website
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={`/portfolio/${project.slug}`}
                    className="rounded-full border border-[#D4AF37]/35 bg-[#060A18]/90 px-3.5 py-2 text-xs font-medium text-[#FFF1C6] transition-colors hover:border-[#FFD36A] hover:text-white"
                  >
                    Work Study
                  </Link>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/contact?package=${encodeURIComponent(
                      `Custom website like ${project.name}`
                    )}`}
                    className="text-xs font-medium text-[#00D9FF] hover:underline"
                  >
                    Build Similar →
                  </Link>
                  <a
                    href={getWhatsAppUrl(
                      `Hi TeraNova Infotech, I like the ${project.name} portfolio design and would love a quote for my business.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`WhatsApp about ${project.name}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#25D366]/45 bg-[#25D366]/12 text-[#86EFAC] hover:border-[#25D366] hover:text-white"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </div>
  );
}
