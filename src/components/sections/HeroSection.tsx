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
import { HomePortalScene } from "@/components/three/SceneWrappers";
import { Interactive3DCard } from "@/components/ui/Interactive3DCard";
import { usePricing } from "@/components/pricing/PricingProvider";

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
    subtitle: "UK · USA · CA · AU · UAE · SG · IN",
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
  "01 · Arrival",
  "02 · Arc Ignition",
  "03 · Plasma Vortex",
  "04 · Portal Approach",
  "05 · Wormhole Crossing",
  "06 · Cosmic Nebula",
  "07 · Capabilities",
];

function getChapterIndex(p: number): number {
  if (p < 0.1) return 0;
  if (p < 0.25) return 1;
  if (p < 0.4) return 2;
  if (p < 0.6) return 3;
  if (p < 0.75) return 4;
  if (p < 0.9) return 5;
  return 6;
}

export function HeroSection() {
  const { pricing, formatMoney } = usePricing();
  const localizedBottomPillars = bottomPillars.map((pillar) =>
    pillar.title === "Transparent Scope"
      ? {
          ...pillar,
          subtitle: `${pricing.currencyCode} Packages ${formatMoney(
            pricing.packages.businessLaunch
          )}+`,
        }
      : pillar
  );
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const auraRef = useRef<HTMLDivElement>(null);
  const leftCopyRef = useRef<HTMLDivElement>(null);
  const rightStackRef = useRef<HTMLDivElement>(null);
  const revealCardRef = useRef<HTMLDivElement>(null);
  const progressTextRef = useRef<HTMLSpanElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const scrollProgressRef = useRef<number>(0);
  const lastChapterRef = useRef<number>(0);
  const [activeChapter, setActiveChapter] = useState(0);

  useEffect(() => {
    if (!sectionRef.current || typeof window === "undefined") return;

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
      () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "+=340%",
            pin: true,
            scrub: 0.75,
            anticipatePin: 1,
            onUpdate: (self) => {
              const p = self.progress;
              scrollProgressRef.current = p;

              // Zero per-frame React re-render: update percentage & progress rail via DOM refs
              if (progressTextRef.current) {
                progressTextRef.current.textContent = `${Math.round(p * 100)}%`;
              }
              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${p})`;
              }

              const nextChapter = getChapterIndex(p);
              if (nextChapter !== lastChapterRef.current) {
                lastChapterRef.current = nextChapter;
                setActiveChapter(nextChapter);
              }
            },
          },
        });

        // Background landscape deepens early (0.28->0.56) so cosmic wormhole owns 100% of frame by crossing
        if (bgRef.current) {
          tl.to(
            bgRef.current,
            {
              scale: 1.08,
              opacity: 0.03,
              ease: "power1.inOut",
              duration: 0.28,
            },
            0.28
          );
        }

        // Electric-cyan & champagne-gold plasma activation aura (0.10->0.55), fading post-crossing
        if (auraRef.current) {
          tl.fromTo(
            auraRef.current,
            { opacity: 0.2, scale: 0.88 },
            { opacity: 0.94, scale: 1.18, ease: "sine.inOut", duration: 0.25 },
            0.1
          ).to(
            auraRef.current,
            { opacity: 0.08, scale: 1.38, ease: "power1.out", duration: 0.22 },
            0.54
          );
        }

        // Foreground split headline & capability stack clear cleanly before Camera Approach (0.40)
        if (leftCopyRef.current) {
          tl.to(
            leftCopyRef.current,
            {
              x: -44,
              opacity: 0,
              pointerEvents: "none",
              ease: "power2.inOut",
              duration: 0.2,
            },
            0.32
          );
        }
        if (rightStackRef.current) {
          tl.to(
            rightStackRef.current,
            {
              x: 44,
              opacity: 0,
              pointerEvents: "none",
              ease: "power2.inOut",
              duration: 0.2,
            },
            0.32
          );
        }

        // Chapter 06–07 (0.75–1.00): Sanctuary Capabilities Overlay enters smoothly
        if (revealCardRef.current) {
          tl.fromTo(
            revealCardRef.current,
            { opacity: 0, y: 24, pointerEvents: "none" },
            {
              opacity: 1,
              y: 0,
              pointerEvents: "auto",
              ease: "power2.out",
              duration: 0.22,
            },
            0.75
          );
        }
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex min-h-[100svh] flex-col justify-between overflow-x-clip bg-[#05070D] pt-24 pb-20 sm:pb-10 lg:pt-28"
    >
      {/* Layer 1: Portal-Free Twilight Alpine Landscape Plate (no baked duplicate portal) */}
      <div
        ref={bgRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 origin-center will-change-transform"
      >
        <Image
          src="/images/scenes/home-landscape-no-portal.webp"
          alt="Twilight alpine mountain peaks and luminous sea of clouds behind the monumental TeraNova mechanical portal"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="hidden object-cover object-center contrast-[1.06] saturate-[1.1] md:block"
        />
        <Image
          src="/images/scenes/mobile/home-landscape-no-portal.webp"
          alt="Twilight alpine mountain valley and luminous horizon clouds"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-center contrast-[1.06] saturate-[1.1] md:hidden"
        />
        <div className="absolute inset-0 bg-[#05070D]/38 md:bg-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#05070D]/86 via-[#05070D]/24 to-[#05070D]/20" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#05070D] via-[#05070D]/42 to-transparent" />
      </div>

      {/* Layer 2: Synchronized Electric-Cyan & Champagne-Gold Plasma Activation Aura */}
      <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden" aria-hidden="true">
        <div
          ref={auraRef}
          className="absolute top-[18%] left-1/2 h-[380px] w-[min(460px,94vw)] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(66,216,255,0.34)_0%,rgba(255,211,106,0.28)_42%,rgba(135,88,245,0.16)_62%,transparent_76%)] opacity-20 blur-3xl will-change-transform sm:left-[52%] sm:h-[460px]"
        />
      </div>

      {/* Layer 3: Real-Time 3D Portal Gateway + 8-Blade Mechanical Iris + Destination World */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2]"
      >
        <HomePortalScene scrollProgressRef={scrollProgressRef} />
      </div>

      {/* Layer 4: Accessible Editorial Arrival Copy & Right Capabilities Stage (Chapters 01–03) */}
      <div className="relative z-10 mx-auto my-auto grid w-full max-w-[1400px] items-center gap-10 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div ref={leftCopyRef} className="lg:col-span-5 xl:col-span-5 will-change-transform">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/55 bg-[#081326]/86 px-4 py-1.5 shadow-[0_0_24px_-6px_rgba(255,211,106,0.48)] backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-[#FFD36A]" />
            <span className="text-xs font-medium tracking-wide text-[#F5D58A]">
              A Premium Digital Studio
            </span>
            <span className="hidden h-3 w-px bg-[#D4AF37]/40 sm:inline-block" />
            <span className="hidden font-mono text-[10px] tracking-[0.12em] text-[#00D9FF] sm:inline-block">
              {scrollChapters[activeChapter]}
            </span>
          </div>

          <h1 className="mt-6 font-display text-3xl font-bold tracking-[-0.03em] text-[#F5F7FF] min-[380px]:text-4xl sm:text-5xl lg:text-[3.35rem] lg:leading-[1.07]">
            Building the Future of{" "}
            <span className="text-gradient-signature block">
              Digital Experiences
            </span>
          </h1>

          <svg
            aria-hidden="true"
            viewBox="0 0 320 18"
            fill="none"
            className="mt-2 h-3.5 w-48 max-w-full sm:w-72"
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

          <p className="mt-5 max-w-lg text-base leading-relaxed text-[#D8DEE8]/94 sm:text-[1.06rem]">
            We craft next-generation digital products, interactive 3D websites,
            full-stack platforms and AI-powered business solutions engineered
            for ambitious international brands.
          </p>

          <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
            <Link
              href="/free-demo"
              className="btn-teranova-gradient gold-light-sweep group inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold sm:text-[15px]"
            >
              Get My Free Personalised Demo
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

        <div className="hidden lg:col-span-3 lg:block xl:col-span-4" />

        <div
          ref={rightStackRef}
          className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1 xl:col-span-3 will-change-transform"
        >
          {rightCapabilities.map((item) => {
            const Icon = item.icon;
            return (
              <Interactive3DCard key={item.title} maxTilt={7} className="rounded-2xl">
                <Link
                  href={item.href}
                  className="gold-glass-card gold-star-flare gold-light-sweep group flex items-center justify-between gap-2.5 rounded-2xl px-3.5 py-3 sm:gap-3 sm:px-4 sm:py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                    <div className="gold-icon-tile inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#F5D58A] sm:h-10 sm:w-10">
                      <Icon className="h-4 w-4 text-[#00D9FF]" />
                    </div>
                    <span className="truncate font-display text-[13px] font-semibold text-[#F5F7FF] group-hover:text-[#FFD36A] sm:text-sm">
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

      {/* Chapters 06–07: Revealed Inside the Engineering Sanctuary */}
      <div
        ref={revealCardRef}
        className="pointer-events-none absolute top-[18%] left-6 z-20 hidden max-w-md rounded-3xl border border-[#D4AF37]/50 bg-[#05070D]/82 p-6 opacity-0 shadow-[0_20px_70px_-15px_rgba(212,175,55,0.45)] backdrop-blur-xl md:block xl:left-14"
      >
        <div className="font-mono text-[10px] font-semibold tracking-[0.22em] text-[#FFD36A] uppercase">
          {scrollChapters[activeChapter]}
        </div>
        <h2 className="mt-2 font-display text-2xl font-bold text-[#F5F7FF]">
          Multi-Device 3D Precision
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-[#D8DEE8]/90">
          Beyond the gateway lies every flagship discipline: responsive desktop,
          tablet, and mobile architectures engineered for speed, visual authority,
          and measurable conversion.
        </p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <Link
            href="/services"
            className="btn-teranova-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            Explore Services
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/contact"
            className="btn-gold-glass inline-flex items-center rounded-full px-4 py-2 text-xs font-medium"
          >
            Start Project
          </Link>
        </div>
      </div>

      {/* Persistent Active Chapter Indicator During Approach / Crossing (Desktop) */}
      <div className="pointer-events-none absolute top-24 left-1/2 z-20 hidden -translate-x-1/2 md:block">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/35 bg-[#05070D]/72 px-3.5 py-1 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-[#FFD36A]" />
          <span className="font-mono text-[10px] tracking-[0.16em] text-[#F5D58A] uppercase">
            {scrollChapters[activeChapter]}
          </span>
        </div>
      </div>

      {/* Bottom Studio Pillar Bar + GPU Timeline Progress */}
      <div className="relative z-10 mx-auto mt-6 w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="gold-glass-bar relative overflow-hidden rounded-2xl px-5 py-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-center lg:divide-x lg:divide-[#D4AF37]/28">
            {localizedBottomPillars.map((pillar) => {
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

            <div className="flex items-center justify-between gap-2.5 lg:justify-end lg:pl-4">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 shrink-0 text-[#FFD36A]" />
                <span className="font-editorial text-base italic text-[#F5D58A]">
                  A Trusted Studio
                </span>
              </div>
              <span
                ref={progressTextRef}
                className="hidden font-mono text-[10px] text-[#00D9FF] lg:inline"
              >
                0%
              </span>
            </div>
          </div>

          <div
            ref={progressBarRef}
            aria-hidden="true"
            style={{ transform: "scaleX(0)" }}
            className="absolute right-0 bottom-0 left-0 h-[2px] origin-left bg-gradient-to-r from-[#00D9FF] via-[#FFD36A] to-[#8758F5]"
          />
        </div>
      </div>
    </section>
  );
}
