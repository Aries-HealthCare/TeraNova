import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CinematicStage } from "@/components/ui/CinematicStage";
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
    <div className="bg-[#03050A]">
      {/* Three Illuminated Architectural Platforms Hero */}
      <CinematicStage
        desktopImage="/images/scenes/pricing-platforms.jpg"
        mobileImage="/images/scenes/mobile/pricing-platforms.jpg"
        imageAlt="Three illuminated brushed-titanium and optical glass architectural pedestal platforms rising from a dark reflective pool under gallery spotlights"
        priority
        className="flex min-h-[76svh] items-center pt-32 pb-16"
        overlayClassName="bg-gradient-to-b from-[#03050A]/82 via-[#03050A]/44 to-[#03050A]"
      >
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#F7F8FC]/15 bg-[#060A15]/78 px-4 py-1.5 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[#38D9FF]" />
            <span className="font-mono text-[11px] tracking-[0.24em] text-[#C5CEE0] uppercase">
              Architectural Package Exhibition
            </span>
          </div>

          <h1 className="mt-6 font-display text-4xl font-semibold tracking-[-0.03em] text-[#F7F8FC] sm:text-5xl lg:text-[4rem] lg:leading-[1.05]">
            Three Illuminated Tiers,{" "}
            <span className="font-editorial italic font-normal text-gradient-brand">
              Transparent Scope.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#C5CEE0] sm:text-lg">
            Whether you are launching an authoritative flagship website or
            commissioning a bespoke 3D &amp; AI-powered platform, every project
            starts with a written fixed-scope USD quotation.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3.5">
            <a
              href="#pricing"
              className="btn-ivory inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold"
            >
              Compare All Three Tiers
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <Link
              href="/audit"
              className="btn-optical inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium"
            >
              Start With a Free Audit
            </Link>
          </div>
        </div>
      </CinematicStage>

      <PricingSection />
      <RoiCalculatorSection />
    </div>
  );
}
