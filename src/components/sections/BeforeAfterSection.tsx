"use client";

import React, { useState } from "react";
import { Check, Info, MoveHorizontal, X } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/MotionPrimitives";
import { beforeAfterCases } from "@/data/site-content";
import { cn } from "@/lib/utils";

export function BeforeAfterSection() {
  const [selectedId, setSelectedId] = useState(beforeAfterCases[0].id);
  const [position, setPosition] = useState(52);

  const current =
    beforeAfterCases.find((item) => item.id === selectedId) ?? beforeAfterCases[0];

  return (
    <section
      id="before-after"
      className="relative overflow-hidden border-t border-[#F5F7FF]/8 bg-[#070C19] py-24 sm:py-28 lg:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_45%_at_18%_25%,rgba(0,217,255,0.09),transparent_65%),radial-gradient(ellipse_55%_45%_at_82%_80%,rgba(121,87,255,0.11),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <Reveal>
            <SectionHeading
              eyebrow="Before & After Showcase"
              title={
                <>
                  See the Difference Between a{" "}
                  <span className="text-gradient-brand">
                    Template &amp; Precision Architecture.
                  </span>
                </>
              }
              description="Drag the comparison handle or use keyboard arrow keys to compare typical legacy website bottlenecks against a structured TeraNova redesign across hierarchy, branding, mobile clarity and enquiry flow."
            />
          </Reveal>

          <div className="inline-flex items-center gap-2 rounded-xl border border-[#F5F7FF]/12 bg-[#05070D]/80 px-3.5 py-2 text-xs text-[#A4AEC4]">
            <Info className="h-3.5 w-3.5 text-[#00D9FF]" />
            <span>Illustrative comparisons — no invented conversion claims</span>
          </div>
        </div>

        {/* Scenario Switcher */}
        <div className="mt-9 flex flex-wrap gap-2.5">
          {beforeAfterCases.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={cn(
                "rounded-xl border px-4 py-2 text-sm font-medium transition-all",
                item.id === current.id
                  ? "border-[#00D9FF]/55 bg-[#0B1224] text-[#F5F7FF]"
                  : "border-[#F5F7FF]/10 bg-[#05070D]/55 text-[#A4AEC4] hover:border-[#F5F7FF]/25 hover:text-[#F5F7FF]"
              )}
            >
              {item.industry}
            </button>
          ))}
        </div>

        {/* Interactive Split Comparison Canvas */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="glass-panel-elevated relative overflow-hidden rounded-3xl p-3 sm:p-4">
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#A4AEC4] uppercase">
                  {current.label}
                </span>
                <span className="font-mono text-[10px] text-[#00D9FF]">
                  Split: {position}%
                </span>
              </div>

              <div className="relative h-[430px] w-full select-none overflow-hidden rounded-2xl border border-[#F5F7FF]/12 sm:h-[440px]">
                {/* UNDERLAY: AFTER (Modern TeraNova Experience) */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#070E22] via-[#0B1430] to-[#05070D] p-4 pb-12 sm:p-7">
                  <div className="flex items-center justify-between border-b border-[#F5F7FF]/12 pb-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: current.accent }}
                      />
                      <span className="font-display text-xs font-semibold tracking-wider text-[#F5F7FF] uppercase">
                        After • TeraNova Architecture
                      </span>
                    </div>
                    <div className="hidden items-center gap-3 text-[10px] text-[#A4AEC4] sm:flex">
                      <span>Services</span>
                      <span>Process</span>
                      <span>Pricing</span>
                      <span className="rounded-md bg-[#3478F6] px-2.5 py-1 font-medium text-[#F5F7FF]">
                        Book Consultation
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-5 sm:grid-cols-12">
                    <div className="sm:col-span-7">
                      <span className="inline-block rounded-full border border-[#00D9FF]/30 bg-[#00D9FF]/10 px-2.5 py-0.5 font-mono text-[9px] tracking-[0.18em] text-[#00D9FF] uppercase">
                        Clear Positioning &amp; Visual Hierarchy
                      </span>
                      <h4 className="mt-3 font-display text-xl font-semibold leading-tight text-[#F5F7FF] sm:text-2xl">
                        {current.afterTitle}
                      </h4>
                      <p className="mt-2.5 text-xs leading-relaxed text-[#A4AEC4]">
                        {current.afterSummary}
                      </p>

                      <div className="mt-5 flex flex-wrap gap-2">
                        <span className="rounded-lg bg-gradient-to-r from-[#3478F6] to-[#7957FF] px-3.5 py-2 text-[11px] font-semibold text-[#F5F7FF]">
                          Primary Enquiry CTA
                        </span>
                        <span className="rounded-lg border border-[#F5F7FF]/16 bg-[#0B1224] px-3 py-2 text-[11px] text-[#F5F7FF]">
                          Explore Services
                        </span>
                      </div>
                    </div>

                    <div className="hidden space-y-2.5 sm:col-span-5 sm:block">
                      {current.afterImprovements.slice(0, 3).map((point) => (
                        <div
                          key={point}
                          className="rounded-xl border border-[#00D9FF]/18 bg-[#05070D]/70 p-3 text-[11px] leading-snug text-[#F5F7FF]/90"
                        >
                          <div className="flex items-start gap-2">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00D9FF]" />
                            <span>{point}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="absolute right-4 bottom-4 rounded-full border border-[#00D9FF]/40 bg-[#05070D]/85 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-[#00D9FF] uppercase">
                    After (Illustrative)
                  </div>
                </div>

                {/* OVERLAY: BEFORE (Clipped by Slider %) */}
                <div
                  className="absolute inset-0 bg-[#1B1F27] p-5 sm:p-7"
                  style={{
                    clipPath: `inset(0 ${100 - position}% 0 0)`,
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#394150] pb-2.5">
                    <span className="font-sans text-xs font-bold text-[#D1D5DB]">
                      Before • Cluttered Legacy Site
                    </span>
                    <div className="hidden gap-2 text-[9px] text-[#9CA3AF] underline sm:flex">
                      <span>Home</span>
                      <span>AboutUs</span>
                      <span>Services1</span>
                      <span>Services2</span>
                      <span>Gallery</span>
                      <span>Blog</span>
                      <span>FAQ</span>
                      <span>Contact</span>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-12">
                    <div className="sm:col-span-7">
                      <div className="inline-block bg-[#374151] px-2 py-0.5 text-[10px] text-[#D1D5DB]">
                        Generic Template Banner
                      </div>
                      <h4 className="mt-2 font-sans text-lg font-bold text-[#E5E7EB]">
                        {current.beforeTitle}
                      </h4>
                      <p className="mt-2 text-xs leading-normal text-[#9CA3AF]">
                        {current.beforeSummary}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        <span className="border border-[#6B7280] bg-[#4B5563] px-2.5 py-1 text-[10px] text-[#E5E7EB]">
                          Click Here
                        </span>
                        <span className="border border-[#6B7280] bg-[#374151] px-2.5 py-1 text-[10px] text-[#D1D5DB]">
                          Read More...
                        </span>
                        <span className="border border-[#6B7280] bg-[#374151] px-2.5 py-1 text-[10px] text-[#D1D5DB]">
                          Call Office
                        </span>
                      </div>
                    </div>

                    <div className="hidden space-y-2 sm:col-span-5 sm:block">
                      {current.beforeIssues.slice(0, 3).map((issue) => (
                        <div
                          key={issue}
                          className="border border-[#4B5563] bg-[#111827]/75 p-2.5 text-[11px] leading-snug text-[#9CA3AF]"
                        >
                          <div className="flex items-start gap-2">
                            <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F87171]" />
                            <span>{issue}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="absolute bottom-4 left-4 rounded-full border border-[#9CA3AF]/40 bg-[#111827]/90 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-[#D1D5DB] uppercase">
                    Before (Illustrative)
                  </div>
                </div>

                {/* Vertical Divider Handle */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 z-20 w-0.5 bg-gradient-to-b from-[#00D9FF] via-[#F5F7FF] to-[#7957FF]"
                  style={{ left: `${position}%` }}
                >
                  <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#F5F7FF]/60 bg-[#05070D] text-[#00D9FF] shadow-[0_0_24px_rgba(0,217,255,0.6)]">
                    <MoveHorizontal className="h-4 w-4" />
                  </div>
                </div>

                {/* Accessible Full-Area Range Control */}
                <input
                  type="range"
                  min={5}
                  max={95}
                  value={position}
                  onChange={(e) => setPosition(Number(e.target.value))}
                  aria-label={`Before and after comparison slider for ${current.industry}`}
                  className="absolute inset-0 z-30 h-full w-full cursor-ew-resize opacity-0"
                />
              </div>
            </div>
          </div>

          {/* Right: Structured Transformation Checklist */}
          <div className="lg:col-span-4">
            <div className="glass-panel flex h-full flex-col justify-between rounded-3xl p-6">
              <div>
                <span className="font-mono text-[10px] tracking-[0.22em] text-[#00D9FF] uppercase">
                  Transformation Dimensions
                </span>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#F5F7FF]">
                  What Changes Under the Hood
                </h3>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {[
                    "Visual hierarchy",
                    "Branding",
                    "Mobile responsiveness",
                    "Customer navigation",
                    "Calls to action",
                    "Service presentation",
                    "Enquiry experience",
                  ].map((dim) => {
                    const emphasized = current.focusMetrics.includes(dim);
                    return (
                      <span
                        key={dim}
                        className={cn(
                          "rounded-lg border px-2.5 py-1 text-xs",
                          emphasized
                            ? "border-[#00D9FF]/40 bg-[#00D9FF]/10 text-[#F5F7FF]"
                            : "border-[#F5F7FF]/10 bg-[#05070D]/60 text-[#A4AEC4]"
                        )}
                      >
                        {dim}
                      </span>
                    );
                  })}
                </div>

                <div className="mt-6 space-y-3">
                  <div className="font-mono text-[10px] tracking-[0.2em] text-[#A4AEC4] uppercase">
                    Key Structural Upgrades
                  </div>
                  {current.afterImprovements.map((item) => (
                    <div
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-[#A4AEC4]"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#00D9FF]" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 border-t border-[#F5F7FF]/10 pt-4 text-xs leading-relaxed text-[#A4AEC4]/80">
                Visual transformations illustrate UX and architecture upgrades.
                Actual business results vary by market, offer and traffic
                quality.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
