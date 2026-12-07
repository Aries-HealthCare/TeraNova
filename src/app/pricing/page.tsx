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
  title: "Website & 3D Web Pricing Packages (40 Countries)",
  description:
    "Compare transparent Business Launch, Accelerator & Digital Transformation packages localized across 40 countries. Start with a free homepage demo.",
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
