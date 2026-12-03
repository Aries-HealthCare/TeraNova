"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowRight, ArrowUpRight, Compass, Layers, Shield } from "lucide-react";
import { OpticalGlassPortal } from "@/components/three/SceneWrappers";

/**
 * HOME — Monumental Architectural Gateway above mountain landscapes and clouds.
 * GSAP ScrollTrigger smoothly pushes camera & portal depth forward (supporting
 * forward and reverse scrolling) into the TeraNova futuristic digital world,
 * with a crisp "Skip Gateway" control so scroll is never trapped.
 */
export function HeroSection() {
  const triggerRef = useRef<HTMLElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);
  const beatOneRef = useRef<HTMLDivElement>(null);
  const beatTwoRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef<number>(0);
  const [phase, setPhase] = useState<"gateway" | "arrival">("gateway");

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isDesktop = window.innerWidth >= 1024;
    if (prefersReducedMotion || !isDesktop || !triggerRef.current) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: triggerRef.current,
          start: "top top",
          end: "+=115%",
          scrub: 0.9,
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            scrollProgressRef.current = self.progress;
            setPhase(self.progress > 0.52 ? "arrival" : "gateway");
          },
        },
      });

      // Push subtly into the architectural alpine gateway as user scrolls
      if (bgLayerRef.current) {
        tl.to(
          bgLayerRef.current,
          {
            scale: 1.18,
            yPercent: -4,
            ease: "none",
          },
          0
        );
      }

      if (beatOneRef.current) {
        tl.to(
          beatOneRef.current,
          {
            opacity: 0,
            y: -48,
            duration: 0.36,
            ease: "power2.inOut",
          },
          0.26
        );
      }

      if (beatTwoRef.current) {
        tl.fromTo(
          beatTwoRef.current,
          { opacity: 0, y: 42 },
          { opacity: 1, y: 0, duration: 0.36, ease: "power2.out" },
          0.54
        );
      }
    }, triggerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      ref={triggerRef}
      className="relative flex min-h-[100svh] w-full items-center overflow-hidden bg-[#03050A]"
    >
      {/* Photorealistic Monumental Alpine Gateway Art Layer (separate Desktop 16:9 & Mobile 9:16) */}
      <div
        ref={bgLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 origin-center will-change-transform"
      >
        <Image
          src="/images/scenes/home-gateway-desktop.jpg"
          alt="Monumental brushed-titanium and optical glass architectural gateway towering above alpine mountain peaks and twilight clouds"
          fill
          priority
          sizes="100vw"
          className="hidden object-cover object-center md:block"
        />
        <Image
          src="/images/scenes/home-gateway-mobile.jpg"
          alt="Monumental brushed-titanium architectural gateway above twilight clouds"
          fill
          priority
          sizes="100vw"
          className="block object-cover object-bottom md:hidden"
        />

        {/* Editorial Contrast Veil preserving full visual drama on mobile and desktop */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#03050A]/82 via-[#03050A]/38 to-[#03050A] md:bg-gradient-to-r md:from-[#03050A]/92 md:via-[#03050A]/45 md:to-[#03050A]/15" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#03050A] to-transparent" />
      </div>

      {/* Real-Time Scroll-Synchronized Optical Glass & Portal Halo 3D WebGL Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] opacity-90"
      >
        <OpticalGlassPortal scrollProgressRef={scrollProgressRef} />
      </div>

      {/* Precision CAD Frame Corner Crosshairs (Sevensense-inspired) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-24 bottom-8 z-[2] hidden justify-between lg:flex"
      >
        <div className="flex flex-col justify-between font-mono text-[10px] text-[#C5CEE0]/40">
          <span>+ 00.1 // GATEWAY</span>
          <span>+ 46.8°N // ELEVATED ARCHITECTURE</span>
        </div>
        <div className="flex flex-col items-end justify-between font-mono text-[10px] text-[#C5CEE0]/40">
          <span>TERANOVA INFOTECH +</span>
          <span>
            {phase === "gateway"
              ? "SCROLL TO ENTER THE STUDIO +"
              : "DIGITAL WORLD UNLOCKED +"}
          </span>
        </div>
      </div>

      {/* Beat 1: Monumental Gateway Above Mountains & Clouds */}
      <div
        ref={beatOneRef}
        className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-28 pb-20 sm:px-6 lg:px-8"
      >
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#F7F8FC]/16 bg-[#060A15]/75 px-4 py-1.5 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[#38D9FF] shadow-[0_0_12px_#38D9FF]" />
            <span className="font-mono text-[11px] font-medium tracking-[0.24em] text-[#C5CEE0] uppercase">
              Independent Digital Technology Studio
            </span>
          </div>

          <h1 className="mt-7 font-display text-4xl font-semibold tracking-[-0.03em] text-[#F7F8FC] sm:text-5xl lg:text-[4.15rem] lg:leading-[1.03]">
            We Engineer Digital Experiences Beyond the{" "}
            <span className="font-editorial italic font-normal text-gradient-brand">
              Ordinary.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-[#C5CEE0]/90 sm:text-lg">
            Bespoke architectural websites, real-time 3D web experiences,
            full-stack software and AI-powered systems engineered for ambitious
            international businesses.
          </p>

          <div className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center">
            <Link
              href="/audit"
              className="btn-ivory group inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold sm:text-[15px]"
            >
              Get Your Free Website Audit
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>

            <Link
              href="/portfolio"
              className="btn-optical group inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-medium sm:text-[15px]"
            >
              Explore Our Work
              <ArrowRight className="h-4 w-4 text-[#C5CEE0] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#38D9FF]" />
            </Link>
          </div>

          {/* Grounded Commercial Credibility Pillars (Zero Fabricated Numbers) */}
          <div className="mt-12 grid grid-cols-1 gap-4 border-t border-[#F7F8FC]/12 pt-6 sm:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <Compass className="mt-0.5 h-4 w-4 shrink-0 text-[#38D9FF]" />
              <div>
                <div className="font-mono text-[10px] tracking-[0.18em] text-[#F7F8FC] uppercase">
                  Bespoke 3D Craft
                </div>
                <p className="mt-0.5 text-xs text-[#98A4BE]">
                  Custom-engineered architectures
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Layers className="mt-0.5 h-4 w-4 shrink-0 text-[#9B82FF]" />
              <div>
                <div className="font-mono text-[10px] tracking-[0.18em] text-[#F7F8FC] uppercase">
                  Defined USD Scope
                </div>
                <p className="mt-0.5 text-xs text-[#98A4BE]">
                  Structured packages from $999+
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#2E74FF]" />
              <div>
                <div className="font-mono text-[10px] tracking-[0.18em] text-[#F7F8FC] uppercase">
                  Global Remote Studio
                </div>
                <p className="mt-0.5 text-xs text-[#98A4BE]">
                  Written-first international delivery
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Beat 2 (Desktop Scroll-Reveal inside pinned gateway): Entering the Digital World */}
      <div
        ref={beatTwoRef}
        aria-hidden={phase !== "arrival"}
        className="pointer-events-none absolute inset-0 z-10 hidden items-center opacity-0 lg:flex"
      >
        <div className="mx-auto w-full max-w-7xl px-8">
          <div className="optical-card pointer-events-auto max-w-xl rounded-3xl p-8">
            <span className="font-mono text-[11px] tracking-[0.24em] text-[#38D9FF] uppercase">
              02 // Entering the TeraNova Digital World
            </span>
            <h2 className="mt-4 font-display text-3xl font-semibold leading-tight text-[#F7F8FC] sm:text-4xl">
              Where Cinematic Craft Meets{" "}
              <span className="font-editorial italic font-normal text-gradient-brand">
                Commercial Precision.
              </span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#C5CEE0]">
              Step inside ten interconnected digital disciplines — from flagship
              websites and real-time WebGL product showcases to full-stack
              applications, AI triage workflows and confidential white-label
              engineering.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/solutions"
                className="btn-ivory inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold"
              >
                Enter Solutions Ecosystem
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/founder"
                className="btn-optical inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-medium"
              >
                Meet Founder Akshay Patel
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Accessible Skip-Cinematic-Intro & Scroll Cue (Never Traps Scroll!) */}
      <div className="absolute inset-x-0 bottom-6 z-20 flex items-center justify-center px-4">
        <a
          href="#tech-marquee"
          className="inline-flex items-center gap-2 rounded-full border border-[#F7F8FC]/15 bg-[#050811]/75 px-4 py-2 font-mono text-[10px] tracking-[0.2em] text-[#C5CEE0] uppercase backdrop-blur-md transition-colors hover:border-[#38D9FF]/50 hover:text-[#F7F8FC]"
        >
          <span>Skip Intro / Explore Studio</span>
          <ArrowDown className="h-3.5 w-3.5 text-[#38D9FF]" />
        </a>
      </div>
    </section>
  );
}
