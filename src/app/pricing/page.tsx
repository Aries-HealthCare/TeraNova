import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { PricingSection } from "@/components/sections/PricingSection";
import { RoiCalculatorSection } from "@/components/sections/RoiCalculatorSection";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Pricing — Transparent USD Packages & ROI Model",
  description:
    "Explore TeraNova Infotech's three architectural website & digital transformation tiers starting from $999, $2,499 and $4,999 USD, plus optional monthly care plans and ROI calculator.",
  alternates: {
    canonical: "/pricing",
  },
  openGraph: {
    title: `Pricing Exhibition | ${siteConfig.brandName}`,
    description:
      "Business Launch ($999), Business Accelerator ($2,499) and Digital Transformation ($4,999+) with transparent fixed-scope quotations.",
    url: `${siteConfig.url}/pricing`,
  },
};

export default function PricingPage() {
  return (
    <div className="bg-[#05070D]">
      {/* Three Illuminated Gold-and-Obsidian Architectural Platforms Hero */}
      <section className="relative flex min-h-[82svh] flex-col items-center justify-center overflow-hidden pt-28 pb-16 lg:pt-32">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
        >
          <Image
            src="/images/scenes/pricing-platforms-gold.webp"
            alt="Three illuminated dark volcanic marble and brushed-gold architectural display platforms casting reflections across a mirror obsidian floor"
            fill
            priority
            fetchPriority="high"
            unoptimized
            sizes="100vw"
            className="hidden object-cover object-center md:block"
          />
          <Image
            src="/images/scenes/mobile/pricing-platforms-gold.webp"
            alt="Illuminated brushed-gold architectural display platforms"
            fill
            priority
            fetchPriority="high"
            unoptimized
            sizes="100vw"
            className="object-cover object-center md:hidden"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#05070D]/80 via-[#05070D]/32 to-[#05070D]" />
        </div>

        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/55 bg-[#081326]/82 px-4 py-1.5 shadow-[0_0_24px_-6px_rgba(255,211,106,0.45)] backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-[#FFD36A]" />
            <span className="font-mono text-[11px] font-semibold tracking-[0.24em] text-[#F5D58A] uppercase">
              Architectural Package Exhibition
            </span>
          </div>

          <h1 className="mt-5 font-display text-4xl font-bold tracking-[-0.03em] text-[#F5F7FF] sm:text-5xl lg:text-[3.75rem] lg:leading-[1.05]">
            Three Illuminated Tiers,{" "}
            <span className="text-gradient-signature block">
              Transparent Scope.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#D8DEE8]/92 sm:text-lg">
            Whether you are launching an authoritative flagship website or
            commissioning a bespoke 3D &amp; AI-powered platform, every project
            starts with a written fixed-scope USD quotation.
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
              href="/audit"
              className="btn-gold-glass inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium"
            >
              Start With a Free Audit
            </Link>
          </div>
        </div>
      </section>

      <PricingSection />
      <RoiCalculatorSection />
    </div>
  );
}
