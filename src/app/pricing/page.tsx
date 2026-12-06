import type { Metadata } from "next";
import { PricingHeroStage } from "@/components/sections/PricingHeroStage";
import { PricingSection } from "@/components/sections/PricingSection";
import { RoiCalculatorSection } from "@/components/sections/RoiCalculatorSection";
import { siteConfig } from "@/config/site";
import { resolveServerPricingContext } from "@/lib/geo-pricing.server";
import {
  buildBreadcrumbJsonLd,
  buildPricingOfferCatalogJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = {
  title: "Pricing — Regional Website Development Packages & ROI Model",
  description:
    "Explore TeraNova Infotech's country-specific website development and digital transformation packages across USA, UK, Canada, Australia, Europe, UAE, Singapore, India and worldwide — starting with a free personalised homepage concept.",
  alternates: {
    canonical: "/pricing",
  },
  openGraph: {
    title: `Regional Pricing & Packages | ${siteConfig.brandName}`,
    description:
      "Business Launch, Business Accelerator, and Digital Transformation with country-calibrated pricing, free personalised homepage concept, and transparent written quotations.",
    url: `${siteConfig.url}/pricing`,
  },
};

export default async function PricingPage() {
  const serverPricing = await resolveServerPricingContext();
  const offerCatalogJsonLd = buildPricingOfferCatalogJsonLd(
    serverPricing.pricing
  );
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Pricing", path: "/pricing" },
  ]);

  return (
    <div className="bg-[#05070D]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(offerCatalogJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <PricingHeroStage />
      <PricingSection />
      <RoiCalculatorSection />
    </div>
  );
}
