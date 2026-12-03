"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, CheckCircle2, Compass, Layers3 } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/MotionPrimitives";
import { industriesData } from "@/data/industries";
import { cn } from "@/lib/utils";

export function IndustriesSection() {
  const [selectedSlug, setSelectedSlug] = useState<string>(industriesData[0].slug);
  const active =
    industriesData.find((item) => item.slug === selectedSlug) ?? industriesData[0];

  return (
    <section
      id="industries"
      className="relative overflow-hidden border-t border-[#F5F7FF]/8 bg-[#080E1E] py-24 sm:py-28 lg:py-32"
    >
      {/* Distinct radial-dot matrix + deep cyan/violet ambient backdrop */}
      <div
        aria-hidden="true"
        className="bg-radial-dots pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_80%_70%_at_50%_50%,#000_40%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 top-24 h-96 w-96 rounded-full bg-[#7957FF]/12 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <Reveal>
            <SectionHeading
              eyebrow="Industries We Serve"
              title={
                <>
                  Digital Architecture Tailored to{" "}
                  <span className="text-gradient-brand">
                    Twelve Commercial Sectors.
                  </span>
                </>
              }
              description="Every sector has distinct buyer psychology, compliance sensitivities and enquiry workflows. Select an industry to inspect how we architect websites for its operational needs."
            />
          </Reveal>

          <Reveal delay={0.08}>
            <Link
              href="/industries"
              className="inline-flex items-center gap-2 rounded-xl border border-[#F5F7FF]/14 bg-[#05070D]/80 px-5 py-3 text-sm font-medium text-[#F5F7FF] transition-colors hover:border-[#00D9FF]/45 hover:text-[#00D9FF]"
            >
              Browse All 12 Industry Pages
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>

        {/* Interactive Sector Selector + Blueprint Viewer */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Left: 12 Sector Selector Pills */}
          <div className="lg:col-span-5">
            <div
              role="tablist"
              aria-label="Industries served by TeraNova Infotech"
              className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2"
            >
              {industriesData.map((industry) => {
                const isSelected = industry.slug === active.slug;
                return (
                  <button
                    key={industry.slug}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedSlug(industry.slug)}
                    className={cn(
                      "group rounded-xl border px-3.5 py-3 text-left transition-all duration-200",
                      isSelected
                        ? "border-[#00D9FF]/55 bg-gradient-to-br from-[#3478F6]/20 via-[#7957FF]/15 to-[#0B1224] text-[#F5F7FF] shadow-[0_0_24px_-8px_rgba(0,217,255,0.45)]"
                        : "border-[#F5F7FF]/10 bg-[#05070D]/60 text-[#A4AEC4] hover:border-[#F5F7FF]/25 hover:text-[#F5F7FF]"
                    )}
                  >
                    <div className="text-sm font-medium leading-snug">
                      {industry.shortName}
                    </div>
                    <div className="mt-1 truncate font-mono text-[10px] tracking-[0.12em] text-[#A4AEC4]/70 uppercase">
                      {industry.category}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Active Industry Digital Solution Blueprint */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.slug}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: "easeOut" }}
                className="glass-panel-elevated flex h-full flex-col justify-between rounded-3xl p-6 sm:p-8"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F5F7FF]/10 pb-5">
                    <div>
                      <span className="font-mono text-[11px] tracking-[0.22em] text-[#00D9FF] uppercase">
                        {active.category}
                      </span>
                      <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#F5F7FF] sm:text-3xl">
                        {active.name}
                      </h3>
                    </div>
                    <Compass className="h-7 w-7 text-[#7957FF]/80" />
                  </div>

                  <p className="mt-5 text-base font-medium text-[#F5F7FF]/95">
                    {active.tagline}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#A4AEC4]">
                    {active.summary}
                  </p>

                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    <div className="rounded-2xl border border-[#F5F7FF]/8 bg-[#05070D]/65 p-4">
                      <div className="font-mono text-[10px] tracking-[0.2em] text-[#A4AEC4] uppercase">
                        Common Business Friction
                      </div>
                      <ul className="mt-3 space-y-2.5">
                        {active.challenges.map((challenge) => (
                          <li
                            key={challenge}
                            className="flex items-start gap-2 text-xs leading-relaxed text-[#A4AEC4]"
                          >
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7957FF]" />
                            <span>{challenge}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-2xl border border-[#00D9FF]/18 bg-[#05070D]/65 p-4">
                      <div className="font-mono text-[10px] tracking-[0.2em] text-[#00D9FF] uppercase">
                        TeraNova Solution Architecture
                      </div>
                      <ul className="mt-3 space-y-2.5">
                        {active.solutions.map((solution) => (
                          <li
                            key={solution}
                            className="flex items-start gap-2 text-xs leading-relaxed text-[#F5F7FF]/90"
                          >
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00D9FF]" />
                            <span>{solution}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-6">
                    <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.2em] text-[#A4AEC4] uppercase">
                      <Layers3 className="h-3.5 w-3.5 text-[#3478F6]" />
                      Core Industry Capabilities
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {active.keyCapabilities.map((cap) => (
                        <span
                          key={cap}
                          className="rounded-lg border border-[#F5F7FF]/12 bg-[#0B1224] px-3 py-1.5 text-xs text-[#F5F7FF]/90"
                        >
                          {cap}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#F5F7FF]/10 pt-5">
                  <Link
                    href={`/industries/${active.slug}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#3478F6] to-[#7957FF] px-5 py-2.5 text-sm font-medium text-[#F5F7FF] transition-all hover:brightness-110"
                  >
                    Explore {active.shortName} Solutions
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>

                  {active.relatedConceptSlug && (
                    <Link
                      href={`/portfolio/${active.relatedConceptSlug}`}
                      className="text-xs font-medium text-[#00D9FF] hover:underline"
                    >
                      View Related Studio Concept →
                    </Link>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
