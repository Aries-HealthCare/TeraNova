import type { Metadata } from "next";
import { PricingHeroStage } from "@/components/sections/PricingHeroStage";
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
      <PricingHeroStage />
      <PricingSection />
      <RoiCalculatorSection />
    </div>
  );
}
