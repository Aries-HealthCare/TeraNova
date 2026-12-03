"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight, Layers, Shield, Sparkles } from "lucide-react";
import { HeroDigitalCore } from "@/components/three/SceneWrappers";

export function HeroSection() {
  const reducedMotion = useReducedMotion();

  const fadeUp = (delay: number) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.72, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <section
      id="hero"
      className="bg-hero-cosmos relative flex min-h-[100svh] items-center overflow-hidden pt-28 pb-16 lg:pt-32 lg:pb-20"
    >
      {/* Subtle deep-space grid & atmospheric horizon */}
      <div
        aria-hidden="true"
        className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_40%,#000_35%,transparent_100%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[780px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(121,87,255,0.14),transparent_68%)] blur-3xl"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Left Editorial Content */}
        <div className="lg:col-span-6 xl:col-span-6">
          <motion.div
            {...fadeUp(0.05)}
            className="inline-flex items-center gap-2.5 rounded-full border border-[#F5F7FF]/12 bg-[#0B1224]/80 px-4 py-1.5 backdrop-blur-md"
          >
            <span className="h-2 w-2 rounded-full bg-[#00D9FF] shadow-[0_0_12px_#00D9FF]" />
            <span className="font-mono text-[11px] font-medium tracking-[0.22em] text-[#F5F7FF]/90 uppercase">
              Independent Digital Technology Studio
            </span>
          </motion.div>

          <motion.h1
            {...fadeUp(0.14)}
            className="mt-7 font-display text-4xl font-semibold tracking-[-0.03em] text-[#F5F7FF] sm:text-5xl lg:text-[3.75rem] lg:leading-[1.06]"
          >
            We Engineer Digital Experiences{" "}
            <span className="text-gradient-brand">Beyond the Ordinary.</span>
          </motion.h1>

          <motion.p
            {...fadeUp(0.24)}
            className="mt-6 max-w-xl text-base leading-relaxed text-[#A4AEC4] sm:text-lg lg:text-[1.125rem]"
          >
            Premium websites, intelligent software and AI-powered digital
            solutions designed to help ambitious businesses grow.
          </motion.p>

          <motion.div
            {...fadeUp(0.34)}
            className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center"
          >
            <Link
              href="/#website-audit"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#3478F6] via-[#5B63FB] to-[#7957FF] px-6 py-3.5 text-sm font-semibold text-[#F5F7FF] shadow-[0_10px_36px_-8px_rgba(52,120,246,0.65)] transition-all duration-200 hover:brightness-110 hover:shadow-[0_14px_44px_-8px_rgba(0,217,255,0.5)] sm:text-base"
            >
              Get Your Free Website Audit
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>

            <Link
              href="/#portfolio"
              className="group inline-flex items-center justify-center gap-2 rounded-xl border border-[#F5F7FF]/15 bg-[#0B1224]/75 px-6 py-3.5 text-sm font-medium text-[#F5F7FF] backdrop-blur-md transition-all duration-200 hover:border-[#00D9FF]/45 hover:bg-[#0B1224] sm:text-base"
            >
              Explore Our Work
              <ArrowRight className="h-4 w-4 text-[#A4AEC4] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#00D9FF]" />
            </Link>
          </motion.div>

          {/* Subtle Architectural Trust Strip — zero fabricated numbers */}
          <motion.div
            {...fadeUp(0.44)}
            className="mt-11 grid grid-cols-1 gap-3 border-t border-[#F5F7FF]/10 pt-6 sm:grid-cols-3"
          >
            <div className="flex items-start gap-2.5">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#00D9FF]" />
              <div>
                <div className="font-mono text-[11px] tracking-[0.16em] text-[#F5F7FF] uppercase">
                  Bespoke 3D &amp; Web
                </div>
                <p className="mt-0.5 text-xs text-[#A4AEC4]">
                  Custom-engineered architecture
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Layers className="mt-0.5 h-4 w-4 shrink-0 text-[#7957FF]" />
              <div>
                <div className="font-mono text-[11px] tracking-[0.16em] text-[#F5F7FF] uppercase">
                  Transparent Scope
                </div>
                <p className="mt-0.5 text-xs text-[#A4AEC4]">
                  Clear deliverables from $999+
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#3478F6]" />
              <div>
                <div className="font-mono text-[11px] tracking-[0.16em] text-[#F5F7FF] uppercase">
                  Global Delivery
                </div>
                <p className="mt-0.5 text-xs text-[#A4AEC4]">
                  Async remote engineering
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Interactive 3D Digital Core */}
        <motion.div
          {...fadeUp(0.2)}
          className="relative lg:col-span-6 xl:col-span-6"
        >
          <div className="relative mx-auto h-[340px] w-full max-w-[580px] sm:h-[430px] lg:h-[540px]">
            {/* Ambient volumetric glow behind the 3D sphere */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(52,120,246,0.22)_0%,rgba(121,87,255,0.14)_42%,transparent_72%)] blur-2xl"
            />

            <HeroDigitalCore />

            {/* Subtle corner telemetry labels positioned cleanly outside CTA & text */}
            <div className="glass-panel pointer-events-none absolute top-4 right-2 hidden rounded-xl px-3.5 py-2 sm:block">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#00D9FF]" />
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#A4AEC4] uppercase">
                  TeraNova Core // WebGL
                </span>
              </div>
            </div>

            <div className="glass-panel pointer-events-none absolute bottom-4 left-2 hidden rounded-xl px-3.5 py-2 sm:block">
              <div className="font-mono text-[10px] tracking-[0.18em] text-[#F5F7FF]/90 uppercase">
                Next.js • Three.js • AI Systems
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
