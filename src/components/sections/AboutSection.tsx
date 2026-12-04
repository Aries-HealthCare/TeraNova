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
      className="relative overflow-hidden border-t border-[#D4AF37]/20 bg-[#05070D] py-24 sm:py-28 lg:py-32"
    >
      {/* Distinct warm-gold & sapphire architectural aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_58%_48%_at_18%_45%,rgba(212,175,55,0.11),transparent_70%),radial-gradient(ellipse_50%_45%_at_85%_80%,rgba(22,140,255,0.1),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Sticky Split Column + Real 3D Mechanical Portal Gateway */}
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <Reveal>
              <SectionHeading
                eyebrow="About TeraNova Infotech"
                title={
                  <>
                    An Independent Studio Built for{" "}
                    <span className="text-gradient-signature">
                      Digital Precision.
                    </span>
                  </>
                }
                description="TeraNova Infotech is an independent digital technology studio specialising in modern website development, photorealistic interactive 3D interfaces, custom full-stack software and AI-assisted business solutions."
              />
            </Reveal>

            <Reveal delay={0.1}>
              <div className="gold-hero-panel relative mt-8 overflow-hidden rounded-3xl p-4">
                <div className="flex items-center justify-between border-b border-[#D4AF37]/20 px-2 pb-3">
                  <span className="font-mono text-[10px] tracking-[0.22em] text-[#FFD36A] uppercase">
                    3D Architectural Portal // Drag to Inspect
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#00D9FF]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#00D9FF] shadow-[0_0_8px_#00D9FF]" />
                    PBR WebGL
                  </span>
                </div>
                <div className="h-[290px] w-full sm:h-[320px]">
                  <AboutAbstractVisual />
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.16}>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  href="/contact"
                  className="btn-gold-glass inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium"
                >
                  Discuss Your Project Scope
                  <ArrowUpRight className="h-4 w-4 text-[#FFD36A]" />
                </Link>
                <span className="text-xs text-[#D8DEE8]/75">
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
                  <article className="gold-glass-card gold-light-sweep group flex h-full flex-col justify-between rounded-2xl p-6">
                    <div>
                      <span className="font-mono text-[11px] font-semibold tracking-[0.22em] text-[#FFD36A]">
                        {pillar.tag}
                      </span>
                      <h3 className="mt-3 font-display text-xl font-semibold text-[#F5F7FF] transition-colors group-hover:text-[#FFD36A]">
                        {pillar.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-[#D8DEE8]/82">
                        {pillar.description}
                      </p>
                    </div>
                    <div className="mt-6 h-px w-full bg-gradient-to-r from-[#D4AF37]/45 via-[#00D9FF]/25 to-transparent" />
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
