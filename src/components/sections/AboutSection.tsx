"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/MotionPrimitives";
import { AboutAbstractVisual } from "@/components/three/SceneWrappers";
import { aboutPillars } from "@/data/site-content";

export function AboutSection() {
  return (
    <section
      id="about"
      className="relative overflow-hidden bg-[#060A14] py-24 sm:py-28 lg:py-32"
    >
      {/* Distinct architectural backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_18%_45%,rgba(121,87,255,0.12),transparent_70%),radial-gradient(ellipse_50%_45%_at_85%_80%,rgba(52,120,246,0.1),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Sticky Split Column + 3D Abstract Visual */}
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <Reveal>
              <SectionHeading
                eyebrow="About TeraNova Infotech"
                title={
                  <>
                    An Independent Studio Built for{" "}
                    <span className="text-gradient-brand">
                      Digital Precision.
                    </span>
                  </>
                }
                description="TeraNova Infotech is an independent digital technology studio specialising in modern website development, interactive 3D interfaces, custom full-stack software and AI-assisted business solutions."
              />
            </Reveal>

            <Reveal delay={0.1}>
              <div className="glass-panel-elevated relative mt-8 overflow-hidden rounded-3xl p-4">
                <div className="flex items-center justify-between border-b border-[#F5F7FF]/10 px-2 pb-3">
                  <span className="font-mono text-[10px] tracking-[0.22em] text-[#A4AEC4] uppercase">
                    Architecture // Design Synthesis
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#00D9FF]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#00D9FF]" />
                    Interactive 3D
                  </span>
                </div>
                <div className="h-[260px] w-full sm:h-[300px]">
                  <AboutAbstractVisual />
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.16}>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#F5F7FF]/16 bg-[#0B1224] px-5 py-3 text-sm font-medium text-[#F5F7FF] transition-colors hover:border-[#00D9FF]/50 hover:text-[#00D9FF]"
                >
                  Discuss Your Project Scope
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <span className="text-xs text-[#A4AEC4]">
                  Written-first collaboration • Direct engineers
                </span>
              </div>
            </Reveal>
          </div>

          {/* Right Split Editorial Pillar Stack */}
          <div className="lg:col-span-7">
            <div className="grid gap-4 sm:grid-cols-2">
              {aboutPillars.map((pillar, index) => (
                <Reveal key={pillar.title} delay={index * 0.05}>
                  <article className="glass-panel group flex h-full flex-col justify-between rounded-2xl p-6 transition-all duration-300 hover:border-[#7957FF]/40 hover:bg-[#0B1224]/90">
                    <div>
                      <span className="font-mono text-[11px] tracking-[0.22em] text-[#7957FF]">
                        {pillar.tag}
                      </span>
                      <h3 className="mt-3 font-display text-xl font-semibold text-[#F5F7FF] transition-colors group-hover:text-[#00D9FF]">
                        {pillar.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-[#A4AEC4]">
                        {pillar.description}
                      </p>
                    </div>
                    <div className="mt-6 h-px w-full bg-gradient-to-r from-[#3478F6]/35 via-[#7957FF]/20 to-transparent" />
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
