"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Award,
  Code2,
  Cpu,
  Globe2,
  Layers,
  Palette,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { PortalEnergyOverlay } from "@/components/three/SceneWrappers";
import { Interactive3DCard } from "@/components/ui/Interactive3DCard";

const rightCapabilities = [
  {
    icon: Code2,
    title: "Product Engineering",
    href: "/services/full-stack-web-applications",
  },
  {
    icon: Layers,
    title: "Digital Transformation",
    href: "/solutions",
  },
  {
    icon: Palette,
    title: "Experience Design",
    href: "/services/ui-ux-design",
  },
  {
    icon: TrendingUp,
    title: "Growth Solutions",
    href: "/services/technical-seo-performance",
  },
];

const bottomPillars = [
  {
    icon: Code2,
    title: "Bespoke 3D & Web",
    subtitle: "Custom Architecture",
  },
  {
    icon: Globe2,
    title: "Global Delivery",
    subtitle: "US · UK · CA · AU · UAE · SG",
  },
  {
    icon: ShieldCheck,
    title: "Transparent Scope",
    subtitle: "Fixed USD Packages $999+",
  },
  {
    icon: Cpu,
    title: "AI-Ready Systems",
    subtitle: "Automation & Intelligence",
  },
];

const scrollChapters = [
  "01 · The Digital Frontier",
  "02 · Approach the Gateway",
  "03 · Golden Activation",
  "04 · Digital World",
  "05 · Capabilities",
];

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const auraRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef<number>(0);
  const [activeChapter, setActiveChapter] = useState(0);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion || !sectionRef.current || !bgRef.current) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      gsap.to(bgRef.current, {
        scale: 1.15,
        yPercent: -4,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 0.75,
          onUpdate: (self) => {
            scrollProgressRef.current = self.progress;
            const idx = Math.min(
              scrollChapters.length - 1,
              Math.floor(self.progress * scrollChapters.length)
            );
            setActiveChapter(idx);
          },
        },
      });

      if (auraRef.current) {
        gsap.fromTo(
          auraRef.current,
          { opacity: 0.25, scale: 0.94 },
          {
            opacity: 0.85,
            scale: 1.12,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 0.75,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#05070D] pt-24 pb-8 lg:pt-28"
    >
      {/* Layer 1 & 2: Monumental Gold-and-Violet Portal Backdrop (LCP fetchPriority="high") */}
      <div
        ref={bgRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 origin-center will-change-transform"
      >
        <Image
          src="/images/uploaded/home-portal-backdrop.jpg"
          alt="Monumental brushed-gold and titanium circular portal ring suspended above alpine mountains and luminous twilight clouds"
          fill
          priority
          fetchPriority="high"
          unoptimized
          sizes="100vw"
          className="object-cover object-center contrast-[1.06] saturate-[1.12]"
        />
        <div className="absolute inset-0 bg-[#05070D]/42 md:bg-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#05070D]/82 via-[#05070D]/18 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#05070D]/92 via-[#05070D]/35 to-transparent" />
      </div>

      {/* Layer 3: Scroll-Activated Golden Portal Energy Pulse */}
      <div
        ref={auraRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-[14%] left-[44%] z-[1] h-[440px] w-[440px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,211,106,0.34)_0%,rgba(135,88,245,0.22)_46%,transparent_72%)] opacity-25 blur-3xl will-change-transform"
      />

      {/* Layer 4 & 5: Real-Time Interactive 3D Diamond Crystals & Atmospheric Particles */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2]"
      >
        <PortalEnergyOverlay scrollProgressRef={scrollProgressRef} />
      </div>

      {/* Layer 6 & 7: Main Split Editorial & Interactive Capabilities Stage */}
      <div className="relative z-10 mx-auto my-auto grid w-full max-w-[1400px] items-center gap-10 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Hero Editorial Copy */}
        <div className="lg:col-span-6 xl:col-span-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/55 bg-[#081326]/82 px-4 py-1.5 shadow-[0_0_24px_-6px_rgba(255,211,106,0.48)] backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-[#FFD36A]" />
            <span className="text-xs font-medium tracking-wide text-[#F5D58A]">
              A Premium Digital Studio
            </span>
            <span className="hidden h-3 w-px bg-[#D4AF37]/40 sm:inline-block" />
            <span className="hidden font-mono text-[10px] tracking-[0.12em] text-[#00D9FF] sm:inline-block">
              {scrollChapters[activeChapter]}
            </span>
          </div>

          <h1 className="mt-6 font-display text-4xl font-bold tracking-[-0.03em] text-[#F5F7FF] sm:text-5xl lg:text-[3.35rem] lg:leading-[1.07]">
            Building the Future of{" "}
            <span className="text-gradient-signature block">
              Digital Experiences
            </span>
          </h1>

          {/* Signature Golden Calligraphic Underline Swoosh */}
          <svg
            aria-hidden="true"
            viewBox="0 0 320 18"
            fill="none"
            className="mt-2 h-3.5 w-64 sm:w-72"
          >
            <path
              d="M4 13C74 4 196 3 316 11"
              stroke="url(#heroGoldLine)"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="heroGoldLine" x1="4" y1="10" x2="316" y2="10">
                <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.25" />
                <stop offset="45%" stopColor="#FFD36A" />
                <stop offset="100%" stopColor="#8758F5" stopOpacity="0.25" />
              </linearGradient>
            </defs>
          </svg>

          <p className="mt-5 max-w-lg text-base leading-relaxed text-[#D8DEE8]/92 sm:text-[1.06rem]">
            We craft next-generation digital products, interactive 3D websites,
            full-stack platforms and AI-powered business solutions engineered
            for ambitious international brands.
          </p>

          <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
            <Link
              href="/audit"
              className="btn-teranova-gradient gold-light-sweep group inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold sm:text-[15px]"
            >
              Start Your Journey
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>

            <Link
              href="/portfolio"
              className="btn-gold-glass gold-light-sweep group inline-flex items-center justify-center gap-2.5 rounded-full px-6 py-3.5 text-sm font-medium sm:text-[15px]"
            >
              Explore Our Work
              <ArrowRight className="h-4 w-4 text-[#FFD36A] transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Center Spacer letting the Portal & 3D Halo breathe */}
        <div className="hidden lg:col-span-3 xl:col-span-4 lg:block" />

        {/* Right 4 Floating Gold-Rimmed Glass Capability Pills with 3D Hover Tilt & Gold Light Sweep */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-3 lg:grid-cols-1">
          {rightCapabilities.map((item) => {
            const Icon = item.icon;
            return (
              <Interactive3DCard key={item.title} maxTilt={7} className="rounded-2xl">
                <Link
                  href={item.href}
                  className="gold-glass-card gold-star-flare gold-light-sweep group flex items-center justify-between gap-3 rounded-2xl px-4 py-3.5"
                >
                  <div className="flex items-center gap-3">
                    <div className="gold-icon-tile inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#F5D58A]">
                      <Icon className="h-4 w-4 text-[#00D9FF]" />
                    </div>
                    <span className="font-display text-sm font-semibold text-[#F5F7FF] group-hover:text-[#FFD36A]">
                      {item.title}
                    </span>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#FFD36A] transition-transform group-hover:translate-x-1" />
                </Link>
              </Interactive3DCard>
            );
          })}
        </div>
      </div>

      {/* Bottom Gold-Rimmed Studio Pillar Bar (honest verified capabilities, zero fake stats) */}
      <div className="relative z-10 mx-auto mt-6 w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="gold-glass-bar grid gap-4 rounded-2xl px-5 py-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-center lg:divide-x lg:divide-[#D4AF37]/28">
          {bottomPillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="flex items-center gap-3 lg:px-4 first:lg:pl-1"
              >
                <Icon className="h-5 w-5 shrink-0 text-[#FFD36A]" />
                <div>
                  <div className="font-display text-sm font-semibold text-[#F5F7FF]">
                    {pillar.title}
                  </div>
                  <div className="text-[11px] text-[#D8DEE8]/78">
                    {pillar.subtitle}
                  </div>
                </div>
              </div>
            );
          })}

          <div className="flex items-center gap-2.5 lg:justify-end lg:pl-4">
            <Award className="h-5 w-5 shrink-0 text-[#FFD36A]" />
            <span className="font-editorial text-base italic text-[#F5D58A]">
              A Trusted Studio for Digital Innovation
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
