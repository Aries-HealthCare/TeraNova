"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Globe2, Rocket, Target, Users, Zap } from "lucide-react";
import { Ambient3DParticles } from "@/components/three/SceneWrappers";
import { Interactive3DCard } from "@/components/ui/Interactive3DCard";
import { founderProfile } from "@/config/founder";

const founderPillars = [
  { icon: Rocket, title: "Innovation", subtitle: "First", color: "text-[#E879F9]" },
  { icon: Users, title: "Business", subtitle: "Focused", color: "text-[#8758F5]" },
  { icon: Zap, title: "Fast &", subtitle: "Efficient", color: "text-[#00D9FF]" },
  { icon: Globe2, title: "Global", subtitle: "Mindset", color: "text-[#FFD36A]" },
];

export function AboutFounderStage() {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const missionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current || typeof window === "undefined") return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (bgRef.current) {
        gsap.fromTo(
          bgRef.current,
          { yPercent: -6, scale: 1.04 },
          {
            yPercent: 6,
            scale: 1.1,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.75,
            },
          }
        );
      }

      const cards = [leftRef.current, portraitRef.current, missionRef.current].filter(
        Boolean
      );
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { y: 28, opacity: 0.2 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 80%",
              end: "top 30%",
              scrub: 0.6,
            },
          }
        );
      }
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="founder"
      ref={sectionRef}
      className="relative flex min-h-[100svh] flex-col justify-between overflow-x-clip bg-[#05070D] py-20 lg:py-24"
    >
      {/* Executive Penthouse Studio Backdrop with Reversible Scroll Scrub Depth */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div
          ref={bgRef}
          className="absolute inset-0 will-change-transform"
        >
          <Image
            src="/images/uploaded/founder-office-backdrop.webp"
            alt="Executive penthouse studio with backlit bookshelf, glowing crystal pyramid, illuminated earth globe and twilight skyline"
            fill
            sizes="100vw"
            className="object-cover object-center contrast-[1.06] saturate-[1.12]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#05070D]/88 via-[#05070D]/24 to-[#05070D]/32" />
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#05070D] to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#05070D] to-transparent" />
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
      >
        <Ambient3DParticles variant="founder" />
      </div>

      <div className="relative z-10 mx-auto my-auto grid w-full max-w-[1400px] items-center gap-8 px-4 py-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Vision & Editorial Founder Credit */}
        <div ref={leftRef} className="lg:col-span-5">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-semibold tracking-[0.28em] text-[#F5D58A] uppercase">
              Meet the Founder
            </span>
            <span className="h-[1.5px] w-16 bg-gradient-to-r from-[#D4AF37] via-[#FFD36A] to-transparent" />
          </div>

          <h2 className="mt-4 font-display text-3xl font-bold tracking-[-0.03em] text-[#F5F7FF] min-[380px]:text-4xl sm:text-5xl lg:text-[3.3rem] lg:leading-[1.06]">
            The Vision Behind{" "}
            <span className="text-gradient-signature block">
              TeraNova Infotech
            </span>
          </h2>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-[#D8DEE8]/92 sm:text-base">
            Driven by a passion for technology and a belief in its power to
            transform businesses, I founded TeraNova Infotech to help global
            brands build extraordinary digital experiences.
          </p>

          <div className="mt-6">
            <div className="font-editorial text-4xl italic tracking-wide text-[#F5D58A] sm:text-5xl">
              {founderProfile.name}
            </div>
            <div className="mt-1.5 h-[2px] w-48 rounded-full bg-gradient-to-r from-[#D4AF37] via-[#FFD36A] to-[#00D9FF] shadow-[0_0_14px_rgba(255,211,106,0.7)]" />
            <div className="mt-2.5 font-mono text-xs font-semibold tracking-[0.24em] text-[#F5D58A] uppercase">
              Founder &amp; CEO
            </div>
            <div className="mt-0.5 text-xs text-[#D8DEE8]/80">
              TeraNova Infotech
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/contact"
              className="btn-teranova-gradient inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
            >
              Start a Project With Us
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/portfolio"
              className="btn-gold-glass inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium"
            >
              Explore Our Work
            </Link>
          </div>
        </div>

        {/* Center Approved Executive Portrait of Akshay Patel */}
        <div ref={portraitRef} className="lg:col-span-4">
          <Interactive3DCard
            maxTilt={6}
            className="mx-auto max-w-[365px] rounded-[2rem]"
          >
            <div className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-[2.4rem] bg-[radial-gradient(circle_at_40%_30%,rgba(255,211,106,0.48),rgba(135,88,245,0.32)_52%,rgba(0,217,255,0.18)_75%,transparent_88%)] blur-2xl"
              />
              <div className="gold-hero-panel gold-star-flare relative overflow-hidden rounded-[2rem] p-2">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.5rem]">
                  <Image
                    src={founderProfile.portraitSrc}
                    alt={founderProfile.portraitAlt}
                    fill
                    unoptimized
                    sizes="(max-width: 1024px) 90vw, 365px"
                    className="object-cover object-top contrast-[1.05] saturate-[1.08]"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#05070D]/92 via-[#05070D]/35 to-transparent" />
                  <div className="absolute inset-x-5 bottom-4 flex items-end justify-between">
                    <div>
                      <div className="font-display text-lg font-semibold text-[#F5F7FF]">
                        {founderProfile.name}
                      </div>
                      <div className="font-mono text-[10px] tracking-[0.22em] text-[#FFD36A] uppercase">
                        Founder &amp; CEO
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Interactive3DCard>
        </div>

        {/* Right Floating "My Mission" Luminous Gold-Violet Glass Panel */}
        <div ref={missionRef} className="lg:col-span-3">
          <Interactive3DCard maxTilt={8} className="rounded-3xl">
            <div className="gold-hero-panel gold-star-flare rounded-3xl p-6">
              <div className="flex items-center gap-3.5">
                <div className="gold-icon-tile inline-flex h-12 w-12 items-center justify-center rounded-2xl">
                  <Target className="h-5 w-5 text-[#FFD36A]" />
                </div>
                <h3 className="font-display text-xl font-bold text-[#F5F7FF]">
                  My Mission
                </h3>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#F5F7FF]/92">
                To make world-class digital technology accessible, practical
                and growth-driven for businesses across the globe.
              </p>
              <div className="mt-4 h-px bg-gradient-to-r from-[#D4AF37]/75 via-[#8758F5]/50 to-transparent" />
              <p className="mt-3.5 text-xs leading-relaxed text-[#D8DEE8]/85">
                Every engagement combines architectural craft, clean TypeScript
                engineering and transparent written collaboration.
              </p>
            </div>
          </Interactive3DCard>
        </div>
      </div>

      {/* Bottom Luminous Gold-Rimmed 4-Pillar Bar */}
      <div className="relative z-10 mx-auto mt-6 w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="gold-glass-bar grid grid-cols-2 gap-4 rounded-2xl px-6 py-4 lg:grid-cols-4 lg:divide-x lg:divide-[#D4AF37]/30">
          {founderPillars.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center justify-center gap-3.5 lg:px-4"
              >
                <Icon className={`h-7 w-7 shrink-0 ${item.color}`} />
                <div className="leading-tight">
                  <div className="font-display text-sm font-semibold text-[#F5F7FF]">
                    {item.title}
                  </div>
                  <div className="text-sm font-medium text-[#D8DEE8]">
                    {item.subtitle}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
