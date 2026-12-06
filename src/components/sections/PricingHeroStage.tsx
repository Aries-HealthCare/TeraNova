"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { PricingPlatforms3D } from "@/components/three/SceneWrappers";
import { usePricing } from "@/components/pricing/PricingProvider";

export function PricingHeroStage() {
  const { pricing, formatMoney } = usePricing();
  const sectionRef = useRef<HTMLElement>(null);
  const scrollProgressRef = useRef<number>(0);

  useEffect(() => {
    if (!sectionRef.current || typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[86svh] flex-col items-center justify-center overflow-hidden pt-28 pb-16 lg:pt-32"
    >
      {/* Atmospheric Architectural Background Plate */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      >
        <Image
          src="/images/scenes/pricing-platforms-gold.webp"
          alt="Illuminated dark volcanic marble gallery framing three brushed-gold architectural exhibition platforms"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="hidden object-cover object-center opacity-55 md:block"
        />
        <Image
          src="/images/scenes/mobile/pricing-platforms-gold.webp"
          alt="Illuminated brushed-gold architectural exhibition platforms"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-center opacity-55 md:hidden"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#05070D]/82 via-[#05070D]/42 to-[#05070D]" />
      </div>

      {/* Real Coordinated 3-Podium 3D Exhibition Stage (circular-podium.glb + optical-crystal.glb) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 top-12 z-[1]"
      >
        <PricingPlatforms3D scrollProgressRef={scrollProgressRef} />
      </div>

      {/* Crisp Readable USD Tier Headline & CTAs */}
      <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/55 bg-[#081326]/86 px-4 py-1.5 shadow-[0_0_24px_-6px_rgba(255,211,106,0.45)] backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-[#FFD36A]" />
          <span className="font-mono text-[11px] font-semibold tracking-[0.24em] text-[#F5D58A] uppercase">
            3D Architectural Package Exhibition
          </span>
        </div>

        <h1 className="mt-5 font-display text-4xl font-bold tracking-[-0.03em] text-[#F5F7FF] drop-shadow-[0_4px_20px_rgba(5,7,13,0.9)] sm:text-5xl lg:text-[3.75rem] lg:leading-[1.05]">
          Three Illuminated Tiers,{" "}
          <span className="text-gradient-signature block">
            Transparent Scope.
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl rounded-2xl border border-[#D4AF37]/20 bg-[#05070D]/68 px-5 py-3 text-base leading-relaxed text-[#D8DEE8]/94 backdrop-blur-md sm:text-lg">
          Showing {pricing.countryName} ({pricing.currencyCode}) pricing: from{" "}
          <strong className="text-white">
            {formatMoney(pricing.packages.businessLaunch, { includeCode: true })}
          </strong>{" "}
          for a flagship Business Launch to{" "}
          <strong className="text-white">
            {formatMoney(pricing.packages.digitalTransformation, {
              includeCode: true,
            })}
            +
          </strong>{" "}
          for bespoke 3D &amp; AI platforms — starting with a free personalised
          homepage concept.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3.5">
          <a
            href="#pricing"
            className="btn-teranova-gradient gold-light-sweep inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold"
          >
            Compare All Three Tiers
            <ArrowUpRight className="h-4 w-4" />
          </a>
          <Link
            href={`/contact?intent=free-homepage-demo&country=${encodeURIComponent(
              pricing.countryName
            )}`}
            className="btn-gold-glass inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium"
          >
            Get Your Free Personalised Homepage Demo
          </Link>
        </div>
      </div>
    </section>
  );
}
