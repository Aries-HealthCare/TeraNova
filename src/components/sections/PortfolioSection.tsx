"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Info, Monitor, Smartphone, Tablet } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/MotionPrimitives";
import { portfolioProjects } from "@/data/portfolio";
import { cn } from "@/lib/utils";

export function PortfolioSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const project = portfolioProjects[activeIndex] ?? portfolioProjects[0];

  return (
    <section
      id="portfolio"
      className="relative overflow-hidden border-t border-[#F5F7FF]/8 bg-[#05070D] py-24 sm:py-28 lg:py-32"
    >
      {/* Atmospheric editorial stage lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_30%,rgba(52,120,246,0.12),transparent_65%),radial-gradient(ellipse_45%_40%_at_80%_75%,rgba(121,87,255,0.11),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <Reveal>
            <SectionHeading
              eyebrow="Portfolio Showcase"
              title={
                <>
                  Multi-Device Concept Systems{" "}
                  <span className="text-gradient-brand">
                    Crafted In-House.
                  </span>
                </>
              }
              description="Inspect our original studio concept builds across desktop, tablet and mobile frames to evaluate our art direction, visual hierarchy and technical standards."
            />
          </Reveal>

          <Reveal delay={0.08}>
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-2 rounded-xl border border-[#F5F7FF]/14 bg-[#0B1224]/80 px-5 py-3 text-sm font-medium text-[#F5F7FF] transition-colors hover:border-[#00D9FF]/45 hover:text-[#00D9FF]"
            >
              Explore All 5 Concept Case Studies
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>

        {/* Transparent Original Concept Disclosure */}
        <div className="mt-7 inline-flex items-start gap-2.5 rounded-xl border border-[#00D9FF]/22 bg-[#0B1224]/75 px-4 py-2.5 text-xs text-[#A4AEC4]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#00D9FF]" />
          <span>
            <strong className="font-medium text-[#F5F7FF]">
              Transparency Note:
            </strong>{" "}
            All showcased projects below are original TeraNova Infotech studio
            concepts created to illustrate our design and engineering standards —
            they are not represented as paying client engagements.
          </span>
        </div>

        {/* Concept Project Selector Strip */}
        <div className="mt-8 flex flex-wrap gap-2.5">
          {portfolioProjects.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.slug}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={cn(
                  "rounded-xl border px-4 py-2.5 text-left transition-all duration-200",
                  active
                    ? "border-[#00D9FF]/55 bg-[#0B1224] text-[#F5F7FF] shadow-[0_0_24px_-10px_rgba(0,217,255,0.65)]"
                    : "border-[#F5F7FF]/10 bg-[#0B1224]/45 text-[#A4AEC4] hover:border-[#F5F7FF]/25 hover:text-[#F5F7FF]"
                )}
              >
                <div className="text-sm font-medium">{item.name}</div>
                <div className="font-mono text-[10px] tracking-[0.14em] text-[#A4AEC4]/75 uppercase">
                  {item.industry}
                </div>
              </button>
            );
          })}
        </div>

        {/* Floating Desktop + Tablet + Mobile Showcase Stage */}
        <AnimatePresence mode="wait">
          <motion.div
            key={project.slug}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 grid items-center gap-10 lg:grid-cols-12"
          >
            {/* Left 7 cols: Floating Multi-Device Mockup Stage */}
            <div className="relative lg:col-span-7">
              <div className="relative pb-6 sm:pb-24">
                {/* Desktop Browser Frame */}
                <div className="glass-panel-elevated overflow-hidden rounded-2xl border border-[#F5F7FF]/14">
                  {/* Browser Chrome */}
                  <div className="flex items-center justify-between border-b border-[#F5F7FF]/10 bg-[#070C18] px-4 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#F5F7FF]/20" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#F5F7FF]/20" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#F5F7FF]/20" />
                    </div>
                    <div className="rounded-md border border-[#F5F7FF]/10 bg-[#05070D] px-3 py-1 font-mono text-[10px] tracking-[0.12em] text-[#A4AEC4]">
                      {project.previewDomain}
                    </div>
                    <div className="flex items-center gap-1 text-[#A4AEC4]">
                      <Monitor className="h-3.5 w-3.5 text-[#00D9FF]" />
                      <span className="hidden font-mono text-[10px] sm:inline">
                        Desktop
                      </span>
                    </div>
                  </div>

                  {/* Desktop Viewport */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#05070D]">
                    <Image
                      src={project.image}
                      alt={project.imageAlt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#05070D]/92 via-[#05070D]/42 to-[#05070D]/25" />

                    {/* Concept Site UI Overlay */}
                    <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-7 sm:pb-16">
                      <div className="flex items-center justify-between">
                        <span className="rounded-full border border-[#F5F7FF]/20 bg-[#05070D]/70 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-[#F5F7FF] uppercase backdrop-blur-md">
                          {project.name}
                        </span>
                        <span className="rounded-full border border-[#00D9FF]/35 bg-[#05070D]/75 px-2.5 py-1 font-mono text-[9px] tracking-[0.16em] text-[#00D9FF] uppercase backdrop-blur-md">
                          {project.conceptBadge}
                        </span>
                      </div>

                      <div className="max-w-md">
                        <h4 className="font-display text-xl font-semibold leading-tight text-[#F5F7FF] sm:text-2xl">
                          {project.previewHeadline}
                        </h4>
                        <p className="mt-2 hidden text-xs leading-relaxed text-[#E2E8F0]/85 sm:block">
                          {project.previewSubheadline}
                        </p>
                        <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#F5F7FF] px-3.5 py-2 text-xs font-semibold text-[#05070D]">
                          {project.previewCta}
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating Tablet Preview (bottom-left overlap) */}
                <div className="glass-panel-elevated absolute -bottom-1 left-4 hidden w-[200px] overflow-hidden rounded-xl border border-[#F5F7FF]/18 shadow-2xl sm:block">
                  <div className="flex items-center justify-between border-b border-[#F5F7FF]/10 bg-[#070C18] px-3 py-1.5">
                    <span className="font-mono text-[9px] text-[#A4AEC4] uppercase">
                      Tablet View
                    </span>
                    <Tablet className="h-3 w-3 text-[#7957FF]" />
                  </div>
                  <div className="relative aspect-[4/3] w-full">
                    <Image
                      src={project.image}
                      alt={`${project.name} tablet concept preview`}
                      fill
                      sizes="210px"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#05070D]/90 via-[#05070D]/35 to-transparent p-3 flex flex-col justify-end">
                      <div className="font-display text-[11px] font-semibold leading-tight text-[#F5F7FF]">
                        {project.name}
                      </div>
                      <div className="mt-1 text-[9px] text-[#A4AEC4] line-clamp-2">
                        {project.previewHighlights[0]}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating Mobile Preview (bottom-right overlap) */}
                <div className="glass-panel-elevated absolute -bottom-2 right-4 hidden w-[126px] overflow-hidden rounded-2xl border border-[#F5F7FF]/22 shadow-2xl sm:block">
                  <div className="flex items-center justify-between border-b border-[#F5F7FF]/10 bg-[#070C18] px-2.5 py-1.5">
                    <span className="font-mono text-[8px] text-[#A4AEC4] uppercase">
                      Mobile
                    </span>
                    <Smartphone className="h-3 w-3 text-[#00D9FF]" />
                  </div>
                  <div className="relative aspect-[9/14] w-full">
                    <Image
                      src={project.image}
                      alt={`${project.name} mobile concept preview`}
                      fill
                      sizes="132px"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#05070D] via-[#05070D]/45 to-transparent p-2.5 flex flex-col justify-end">
                      <div className="text-[10px] font-semibold leading-tight text-[#F5F7FF]">
                        {project.previewCta}
                      </div>
                      <div className="mt-1.5 h-1.5 w-14 rounded-full bg-[#00D9FF]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 5 cols: Editorial Concept Breakdown */}
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#7957FF]/35 bg-[#7957FF]/12 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-[#C4B5FD] uppercase">
                {project.conceptBadge}
              </div>

              <h3 className="mt-4 font-display text-2xl font-semibold text-[#F5F7FF] sm:text-3xl">
                {project.name}
              </h3>
              <p className="mt-1 text-sm font-medium text-[#00D9FF]">
                {project.industry}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-[#A4AEC4] sm:text-base">
                {project.summary}
              </p>

              <div className="mt-6 space-y-2.5">
                <div className="font-mono text-[10px] tracking-[0.2em] text-[#A4AEC4] uppercase">
                  Proposed Experience Highlights
                </div>
                {project.previewHighlights.map((highlight) => (
                  <div
                    key={highlight}
                    className="flex items-center gap-2.5 rounded-xl border border-[#F5F7FF]/8 bg-[#0B1224]/65 px-3.5 py-2.5 text-sm text-[#F5F7FF]/90"
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: project.accentHex }}
                    />
                    {highlight}
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center gap-3">
                <span className="font-mono text-[10px] tracking-[0.18em] text-[#A4AEC4] uppercase">
                  Palette
                </span>
                <div className="flex items-center gap-2">
                  {project.palette.map((hex) => (
                    <span
                      key={hex}
                      title={hex}
                      className="h-5 w-5 rounded-full border border-[#F5F7FF]/25"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href={`/portfolio/${project.slug}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#3478F6] to-[#7957FF] px-5 py-3 text-sm font-semibold text-[#F5F7FF] transition-all hover:brightness-110"
                >
                  Inspect Concept Case Study
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href={`/contact?package=${encodeURIComponent(
                    `Custom build inspired by ${project.name}`
                  )}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#F5F7FF]/14 bg-[#0B1224] px-4 py-3 text-sm font-medium text-[#F5F7FF] transition-colors hover:border-[#00D9FF]/45"
                >
                  Request Similar Scope
                </Link>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
