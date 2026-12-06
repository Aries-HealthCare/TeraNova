"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Cpu,
  Eye,
  Globe2,
  Layers,
  Monitor,
  Rocket,
  Target,
} from "lucide-react";
import { Ambient3DParticles } from "@/components/three/SceneWrappers";

const purposeVisionMission = [
  {
    icon: Rocket,
    iconColor: "text-[#E879F9]",
    title: "Our Purpose",
    description: "To build digital solutions that create real business impact.",
  },
  {
    icon: Eye,
    iconColor: "text-[#00D9FF]",
    title: "Our Vision",
    description:
      "To be a trusted global technology partner for businesses across industries.",
  },
  {
    icon: Target,
    iconColor: "text-[#FFD36A]",
    title: "Our Mission",
    description:
      "To make advanced technology simple, accessible and growth-driven for every business.",
  },
];

const aboutBottomBar = [
  {
    icon: Monitor,
    color: "text-[#8758F5]",
    title: "Web Excellence",
    subtitle: "Modern, Scalable & Secure",
  },
  {
    icon: Layers,
    color: "text-[#00D9FF]",
    title: "End-to-End Solutions",
    subtitle: "Design · Develop · Deploy",
  },
  {
    icon: Cpu,
    color: "text-[#FFD36A]",
    title: "AI-Powered Delivery",
    subtitle: "Faster & Smarter Builds",
  },
  {
    icon: Globe2,
    color: "text-[#168CFF]",
    title: "Global Service",
    subtitle: "Businesses Worldwide",
  },
];

const aboutChapters = [
  "01 · Cliffside Studio",
  "02 · Glass Facade Entry",
  "03 · Engineering Bay",
  "04 · Global Execution",
  "05 · Executive Hand-Off",
];

function getAboutChapterIndex(p: number): number {
  if (p < 0.2) return 0;
  if (p < 0.44) return 1;
  if (p < 0.7) return 2;
  if (p < 0.92) return 3;
  return 4;
}

export function AboutCinematicHero({ founderName }: { founderName: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const ambientVideoRef = useRef<HTMLVideoElement>(null);
  const flyVideoRef = useRef<HTMLVideoElement>(null);
  const particlesWrapRef = useRef<HTMLDivElement>(null);
  const leftHeroRef = useRef<HTMLDivElement>(null);
  const purposeCardRef = useRef<HTMLDivElement>(null);
  const visionCardRef = useRef<HTMLDivElement>(null);
  const missionCardRef = useRef<HTMLDivElement>(null);
  const progressTextRef = useRef<HTMLSpanElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const lastChapterRef = useRef(0);
  const [activeChapter, setActiveChapter] = useState(0);

  useEffect(() => {
    if (!sectionRef.current || typeof window === "undefined") return;

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedQuery.matches && ambientVideoRef.current) {
      ambientVideoRef.current.pause();
    }

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
      () => {
        const flyVid = flyVideoRef.current;
        if (flyVid) {
          flyVid.pause();
        }

        let rafId = 0;
        let isActive = true;

        const tickVideoScrub = () => {
          if (!isActive) return;
          const target = targetProgressRef.current;
          currentProgressRef.current += (target - currentProgressRef.current) * 0.24;

          const v = flyVideoRef.current;
          if (
            v &&
            v.readyState >= 2 &&
            !v.seeking &&
            Number.isFinite(v.duration) &&
            v.duration > 0
          ) {
            const desiredTime = Math.min(
              v.duration - 0.04,
              Math.max(0, currentProgressRef.current * v.duration)
            );
            if (Math.abs(v.currentTime - desiredTime) > 0.008) {
              v.currentTime = desiredTime;
            }
          }

          rafId = window.requestAnimationFrame(tickVideoScrub);
        };

        rafId = window.requestAnimationFrame(tickVideoScrub);

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "+=340%",
            pin: true,
            scrub: 0.35,
            anticipatePin: 1,
            onUpdate: (self) => {
              const p = self.progress;
              targetProgressRef.current = p;

              if (progressTextRef.current) {
                progressTextRef.current.textContent = `${Math.round(p * 100)}%`;
              }
              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${p})`;
              }

              const nextChapter = getAboutChapterIndex(p);
              if (nextChapter !== lastChapterRef.current) {
                lastChapterRef.current = nextChapter;
                setActiveChapter(nextChapter);
              }
            },
          },
        });

        // Smooth crossfade from living waterfall loop to scroll-scrubbed architectural fly-through
        if (ambientVideoRef.current) {
          tl.to(
            ambientVideoRef.current,
            { opacity: 0, ease: "none", duration: 0.06 },
            0.02
          );
        }
        if (flyVideoRef.current) {
          tl.to(
            flyVideoRef.current,
            { opacity: 1, ease: "none", duration: 0.05 },
            0.01
          );
        }

        // Fade subtle particles cleanly before interior engineering bay reveals
        if (particlesWrapRef.current) {
          tl.to(
            particlesWrapRef.current,
            { opacity: 0.1, ease: "power1.out", duration: 0.2 },
            0.35
          );
        }

        // Chapter 01 -> 02: Clear initial left column cleanly BEFORE Purpose card enters
        if (leftHeroRef.current) {
          tl.to(
            leftHeroRef.current,
            {
              x: -40,
              opacity: 0,
              pointerEvents: "none",
              ease: "power2.inOut",
              duration: 0.1,
            },
            0.12
          );
        }

        // Chapter 02 (Glass Facade Entry 0.20–0.44): Our Purpose floating card
        if (purposeCardRef.current) {
          tl.fromTo(
            purposeCardRef.current,
            { opacity: 0, y: 24, pointerEvents: "none" },
            {
              opacity: 1,
              y: 0,
              pointerEvents: "auto",
              ease: "power2.out",
              duration: 0.07,
            },
            0.24
          ).to(
            purposeCardRef.current,
            {
              opacity: 0,
              y: -18,
              pointerEvents: "none",
              ease: "power2.in",
              duration: 0.05,
            },
            0.4
          );
        }

        // Chapter 03 (Engineering Bay 0.44–0.70): Our Vision floating card
        if (visionCardRef.current) {
          tl.fromTo(
            visionCardRef.current,
            { opacity: 0, y: 24, pointerEvents: "none" },
            {
              opacity: 1,
              y: 0,
              pointerEvents: "auto",
              ease: "power2.out",
              duration: 0.07,
            },
            0.47
          ).to(
            visionCardRef.current,
            {
              opacity: 0,
              y: -18,
              pointerEvents: "none",
              ease: "power2.in",
              duration: 0.05,
            },
            0.66
          );
        }

        // Chapter 04–05 (Global Execution & Hand-Off 0.70–1.00): Our Mission card + CTAs
        if (missionCardRef.current) {
          tl.fromTo(
            missionCardRef.current,
            { opacity: 0, y: 24, pointerEvents: "none" },
            {
              opacity: 1,
              y: 0,
              pointerEvents: "auto",
              ease: "power2.out",
              duration: 0.07,
            },
            0.73
          );
        }

        // Pin exact timeline length to 1.00s so self.progress maps 1:1 to cue offsets
        tl.to({}, { duration: 0.01 }, 0.99);

        return () => {
          isActive = false;
          if (rafId) window.cancelAnimationFrame(rafId);
        };
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <section
      id="about-hero"
      ref={sectionRef}
      className="relative flex min-h-[100svh] flex-col justify-between overflow-x-clip bg-[#05070D] pt-24 pb-16 sm:pb-8 lg:pt-28"
    >
      {/* Layer 1: Poster Fallback + Dual Hybrid Architectural Studio Videos */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <Image
          src="/images/uploaded/about-cliff-studio.webp"
          alt="Aspirational futuristic cliffside architectural glass pavilion with golden illumination, waterfalls and luminous global connectivity sphere"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-right contrast-[1.06] saturate-[1.12]"
        />

        {/* Scroll-Scrubbed Exterior-to-Interior Studio Fly-Through (UHD 1080p CAS) */}
        <video
          ref={flyVideoRef}
          muted
          playsInline
          preload="auto"
          poster="/images/uploaded/about-cliff-studio.webp"
          style={{ transform: "translate3d(0, 0, 0)" }}
          className="absolute inset-0 hidden h-full w-full object-cover object-center opacity-0 will-change-[opacity,transform] md:block"
        >
          <source src="/videos/about-pavilion-flythrough.mp4" type="video/mp4" />
        </video>

        {/* Living Cliffside Waterfall & Hologram Globe Arrival Loop (UHD 1080p CAS) */}
        <video
          ref={ambientVideoRef}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          poster="/images/uploaded/about-cliff-studio.webp"
          style={{ transform: "translate3d(0, 0, 0)" }}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-100 will-change-[opacity,transform]"
        >
          <source src="/videos/about-pavilion-ambient.mp4" type="video/mp4" />
        </video>

        <div className="absolute inset-0 bg-gradient-to-r from-[#05070D]/80 via-[#05070D]/16 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#05070D]/90 via-[#05070D]/30 to-transparent" />
      </div>

      {/* Layer 2: Subtle Atmospheric Particles (fade gently upon studio interior entry) */}
      <div
        ref={particlesWrapRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2]"
      >
        <Ambient3DParticles variant="about" />
      </div>

      {/* Top Center Active Chapter Pill (Desktop) */}
      <div className="pointer-events-none absolute top-24 left-1/2 z-20 hidden -translate-x-1/2 md:block">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#05070D]/76 px-3.5 py-1 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-[#FFD36A]" />
          <span className="font-mono text-[10px] tracking-[0.16em] text-[#F5D58A] uppercase">
            {aboutChapters[activeChapter]}
          </span>
        </div>
      </div>

      {/* Layer 3: Editorial Hero Column (visible on Arrival, cleared during Fly-Through on Desktop) */}
      <div className="relative z-10 mx-auto my-auto grid w-full max-w-[1400px] items-center gap-8 px-4 py-3 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div ref={leftHeroRef} className="lg:col-span-5 will-change-transform">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-semibold tracking-[0.26em] text-[#F5D58A] uppercase">
              About TeraNova Infotech
            </span>
            <span className="h-[1.5px] w-16 bg-gradient-to-r from-[#D4AF37] via-[#FFD36A] to-transparent" />
          </div>

          <h1 className="mt-4 font-display text-3xl font-bold tracking-[-0.03em] text-[#F5F7FF] min-[380px]:text-4xl sm:text-5xl lg:text-[3.35rem] lg:leading-[1.05]">
            A Digital Partner{" "}
            <span className="block">
              for{" "}
              <span className="text-gradient-signature">Global Growth</span>
            </span>
          </h1>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-[#D8DEE8]/92 sm:text-base">
            TeraNova Infotech is a global digital technology studio that helps
            international businesses turn ideas into powerful, scalable and
            future-ready digital experiences.
          </p>

          {/* Purpose / Vision / Mission Triad (Full inline display on Arrival / Mobile) */}
          <div className="mt-6 space-y-4">
            {purposeVisionMission.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="group flex items-start gap-4">
                  <div className="gold-icon-tile inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105">
                    <Icon className={`h-6 w-6 ${item.iconColor}`} />
                  </div>
                  <div>
                    <h2 className="font-display text-base font-bold text-[#F5F7FF]">
                      {item.title}
                    </h2>
                    <p className="mt-0.5 max-w-sm text-xs leading-relaxed text-[#D8DEE8]/90 sm:text-sm">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#founder"
              className="btn-teranova-gradient inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold"
            >
              Meet Founder {founderName}
              <ArrowRight className="h-4 w-4" />
            </a>
            <Link
              href="/solutions"
              className="btn-gold-glass inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium"
            >
              Explore Solutions
            </Link>
          </div>

          <p className="mt-4 font-mono text-[10px] tracking-[0.12em] text-[#D8DEE8]/65">
            Conceptual architectural visualization — remote-first studio serving
            USA, UK, Canada, Australia, UAE &amp; Singapore.
          </p>
        </div>
      </div>

      {/* Scroll-Choreographed Floating Glass Story Cards (Chapters 02, 03, 04–05 on Desktop) */}
      <div
        ref={purposeCardRef}
        className="pointer-events-none absolute bottom-28 left-6 z-20 hidden max-w-md rounded-3xl border border-[#D4AF37]/45 bg-[#05070D]/82 p-6 opacity-0 shadow-[0_20px_70px_-15px_rgba(212,175,55,0.4)] backdrop-blur-xl md:block xl:left-14"
      >
        <div className="flex items-center gap-3.5">
          <div className="gold-icon-tile inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl">
            <Rocket className="h-5 w-5 text-[#E879F9]" />
          </div>
          <div>
            <div className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#FFD36A] uppercase">
              02 · Glass Facade Entry
            </div>
            <h2 className="font-display text-xl font-bold text-[#F5F7FF]">
              Our Purpose
            </h2>
          </div>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[#D8DEE8]/92">
          To build digital solutions that create real business impact — turning
          complex product visions into fast, intuitive commercial architecture.
        </p>
      </div>

      <div
        ref={visionCardRef}
        className="pointer-events-none absolute bottom-28 left-6 z-20 hidden max-w-md rounded-3xl border border-[#D4AF37]/45 bg-[#05070D]/82 p-6 opacity-0 shadow-[0_20px_70px_-15px_rgba(0,217,255,0.35)] backdrop-blur-xl md:block xl:left-14"
      >
        <div className="flex items-center gap-3.5">
          <div className="gold-icon-tile inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl">
            <Eye className="h-5 w-5 text-[#00D9FF]" />
          </div>
          <div>
            <div className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#FFD36A] uppercase">
              03 · Engineering Bay
            </div>
            <h2 className="font-display text-xl font-bold text-[#F5F7FF]">
              Our Vision
            </h2>
          </div>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[#D8DEE8]/92">
          To be a trusted global technology partner for businesses across
          industries — uniting senior engineering, 3D craft, and live operational
          telemetry.
        </p>
      </div>

      <div
        ref={missionCardRef}
        className="pointer-events-none absolute bottom-28 left-6 z-20 hidden max-w-md rounded-3xl border border-[#D4AF37]/50 bg-[#05070D]/84 p-6 opacity-0 shadow-[0_20px_70px_-15px_rgba(255,211,106,0.42)] backdrop-blur-xl md:block xl:left-14"
      >
        <div className="flex items-center gap-3.5">
          <div className="gold-icon-tile inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl">
            <Target className="h-5 w-5 text-[#FFD36A]" />
          </div>
          <div>
            <div className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#FFD36A] uppercase">
              04 · Global Execution
            </div>
            <h2 className="font-display text-xl font-bold text-[#F5F7FF]">
              Our Mission
            </h2>
          </div>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[#D8DEE8]/92">
          To make advanced technology simple, accessible and growth-driven for
          every business worldwide.
        </p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <a
            href="#founder"
            className="btn-teranova-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            Meet Founder {founderName}
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
          <Link
            href="/solutions"
            className="btn-gold-glass inline-flex items-center rounded-full px-4 py-2 text-xs font-medium"
          >
            Explore Solutions
          </Link>
        </div>
      </div>

      {/* Bottom Luminous Gold-Rimmed 4-Pillar Bar + Timeline Progress Rail */}
      <div className="relative z-10 mx-auto mt-4 w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="gold-glass-bar relative overflow-hidden rounded-2xl px-6 py-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:items-center lg:divide-x lg:divide-[#D4AF37]/30">
            {aboutBottomBar.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-center gap-3.5 lg:px-4 first:lg:pl-1"
                >
                  <Icon className={`h-7 w-7 shrink-0 ${item.color}`} />
                  <div>
                    <div className="font-display text-sm font-semibold text-[#F5F7FF]">
                      {item.title}
                    </div>
                    <div className="text-xs text-[#D8DEE8]/80">
                      {item.subtitle}
                    </div>
                  </div>
                </div>
              );
            })}

            <div className="flex items-center justify-between gap-2 lg:justify-end lg:pl-4">
              <span className="font-mono text-[10px] tracking-[0.14em] text-[#F5D58A] uppercase">
                Studio Fly-Through
              </span>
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
