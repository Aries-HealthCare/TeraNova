"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Globe2,
  Layers,
  MessageCircle,
  MousePointerClick,
  Sparkles,
} from "lucide-react";
import { portfolioProjects, type PortfolioProject } from "@/data/portfolio";
import { ScrollableSiteBlockPreview } from "@/components/portfolio-demos/ScrollableSiteBlockPreview";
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
      {/* Interactive Scrollable Desktop Browser Window */}
      <div className="relative overflow-hidden rounded-2xl border border-[#D4AF37]/36 bg-[#070B19] shadow-[0_28px_70px_-22px_rgba(0,0,0,0.92)] transition-all duration-500 group-hover:border-[#FFD36A]/75 group-hover:shadow-[0_32px_80px_-20px_rgba(212,175,55,0.28)]">
        {/* Browser Top Bar */}
        <div className="flex min-w-0 items-center justify-between gap-2 border-b border-[#F5F7FF]/12 bg-[#0A1024] px-3 py-2 sm:px-3.5">
          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-400/85 sm:h-2.5 sm:w-2.5" />
            <span className="h-2 w-2 rounded-full bg-amber-300/85 sm:h-2.5 sm:w-2.5" />
            <span className="h-2 w-2 rounded-full bg-emerald-400/85 sm:h-2.5 sm:w-2.5" />
          </div>
          <div className="min-w-0 flex-1 truncate rounded-md border border-[#F5F7FF]/10 bg-[#050814] px-2 py-0.5 text-center font-mono text-[9.5px] text-[#A4AEC4] sm:px-2.5 sm:text-[10px]">
            https://{project.previewDomain}
          </div>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <span className="hidden items-center gap-1 rounded-full border border-[#FFD36A]/35 bg-[#D4AF37]/12 px-2 py-0.5 font-mono text-[8.5px] tracking-[0.12em] text-[#FFD36A] uppercase sm:inline-flex">
              <MousePointerClick className="h-2.5 w-2.5" />
              Scrollable ↕
            </span>
            <Link
              href={`/portfolio/${project.slug}/live`}
              aria-label={`Open full live website for ${project.name}`}
              className="inline-flex items-center gap-0.5 rounded-full border border-[#00D9FF]/40 bg-[#00D9FF]/12 px-2 py-0.5 font-mono text-[8.5px] font-semibold tracking-[0.1em] text-[#00D9FF] uppercase transition-colors hover:bg-[#00D9FF]/25 hover:text-white"
            >
              Live
              <ArrowUpRight className="h-2.5 w-2.5" />
            </Link>
          </div>
        </div>

        {/* Scrollable Full Website Viewport (Header + Logo + Sections + Footer) */}
        <ScrollableSiteBlockPreview
          project={project}
          mode="desktop"
          priority={priority}
          hasFloatingPhoneOverlay
          heightClass={
            featured
              ? "h-[310px] sm:h-[360px] lg:h-[395px]"
              : "h-[285px] sm:h-[320px] lg:h-[340px]"
          }
        />
      </div>

      {/* Interactive Scrollable Mobile Phone Preview (Overlapped Bottom-Right on Wide Screens) */}
      <div
        aria-label={`Interactive scrollable mobile preview for ${project.name}`}
        className="absolute -right-2 -bottom-4 z-20 hidden w-[132px] overflow-hidden rounded-[22px] border-2 border-[#D4AF37]/75 bg-[#060A18] p-1.5 shadow-[0_24px_52px_-8px_rgba(0,0,0,0.96)] transition-transform duration-500 ease-out hover:border-[#FFD36A] xl:block"
      >
        {/* Dynamic Island Notch + Mobile Scroll Pill */}
        <div className="flex items-center justify-between px-1.5 pb-1">
          <span className="font-mono text-[6.5px] tracking-wider text-[#FFD36A] uppercase">
            Mobile ↕
          </span>
          <span className="h-1.5 w-7 rounded-full bg-white/25" />
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/80" />
        </div>

        <div className="relative h-[196px] w-full overflow-hidden rounded-[15px] border border-white/10 bg-[#050814] sm:h-[224px]">
          <ScrollableSiteBlockPreview
            project={project}
            mode="mini-phone"
            heightClass="h-full"
          />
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
          className="gold-glass-card inline-flex w-full max-w-full flex-wrap items-center gap-1 rounded-2xl p-1.5 sm:w-auto lg:rounded-full"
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
          className="gold-hero-panel group relative overflow-hidden rounded-3xl p-4 sm:p-7 lg:p-8"
        >
          <div className="grid items-center gap-6 sm:gap-8 lg:grid-cols-12">
            {/* Left: Interactive Scrollable Browser + Floating Scrollable Mobile Mockup */}
            <div className="min-w-0 lg:col-span-7">
              <RealisticBrowserMockup
                project={featuredProject}
                featured
                priority
              />
            </div>

            {/* Right: Persuasive Case Study Details & Conversion CTAs */}
            <div className="min-w-0 lg:col-span-5">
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
              className="gold-glass-card gold-star-flare group flex min-w-0 flex-col justify-between rounded-3xl p-4 transition-all duration-300 hover:-translate-y-1.5 hover:border-[#FFD36A]/75 sm:p-6"
            >
              <div>
                <RealisticBrowserMockup project={project} />

                <div className="mt-7 flex flex-wrap items-center justify-between gap-2">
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
