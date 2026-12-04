"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Handshake } from "lucide-react";

export function PartnershipBridgeHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const goldSweepRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sectionRef.current || typeof window === "undefined") return;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      if (goldSweepRef.current) {
        gsap.fromTo(
          goldSweepRef.current,
          { opacity: 0.25, scaleX: 0.88 },
          {
            opacity: 0.85,
            scaleX: 1.08,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 0.65,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[82svh] flex-col items-center justify-center overflow-hidden pt-28 pb-16 lg:pt-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
        <Image
          src="/images/scenes/partnership-bridge-gold.webp"
          alt="Two futuristic glass and titanium cliff pavilions linked across a twilight alpine valley by a luminous brushed-gold suspension light bridge"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="hidden object-cover object-center md:block"
        />
        <Image
          src="/images/scenes/mobile/partnership-bridge-gold.webp"
          alt="Luminous brushed-gold architectural bridge connecting international studio pavilions"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-center md:hidden"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#05070D]/80 via-[#05070D]/35 to-[#05070D]" />
      </div>

      {/* Scroll-Driven Golden Bridge Illumination Envelope (awaits dedicated partnership-bridge.glb) */}
      <div
        ref={goldSweepRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[54%] z-[1] mx-auto h-36 max-w-5xl rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,211,106,0.34),rgba(0,217,255,0.14)_52%,transparent_75%)] blur-3xl will-change-transform"
      />

      <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/55 bg-[#081326]/82 px-4 py-1.5 shadow-[0_0_24px_-6px_rgba(255,211,106,0.45)] backdrop-blur-md">
          <Handshake className="h-3.5 w-3.5 text-[#FFD36A]" />
          <span className="font-mono text-[11px] font-semibold tracking-[0.24em] text-[#F5D58A] uppercase">
            International White-Label Bridge
          </span>
        </div>

        <h1 className="mt-5 font-display text-4xl font-bold tracking-[-0.03em] text-[#F5F7FF] sm:text-5xl lg:text-[3.75rem] lg:leading-[1.05]">
          Your Clients. Your Brand.{" "}
          <span className="text-gradient-signature block">
            Our Engineering.
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#D8DEE8]/92 sm:text-lg">
          A quiet, confidential technical bridge for agencies and consultancies
          across the USA, UK, Canada, Australia, UAE and Singapore — delivering
          custom Next.js, 3D WebGL and full-stack builds on fixed written scope.
        </p>
      </div>
    </section>
  );
}
