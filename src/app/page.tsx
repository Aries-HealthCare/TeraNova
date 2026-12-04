import type { Metadata } from "next";
import { HeroSection } from "@/components/sections/HeroSection";
import { TechMarqueeSection } from "@/components/sections/TechMarqueeSection";
import { FounderSpotlightSection } from "@/components/sections/FounderSpotlightSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { IndustriesSection } from "@/components/sections/IndustriesSection";
import { PortfolioSection } from "@/components/sections/PortfolioSection";
import { BeforeAfterSection } from "@/components/sections/BeforeAfterSection";
import { AiAutomationSection } from "@/components/sections/AiAutomationSection";
import { ProcessTimelineSection } from "@/components/sections/ProcessTimelineSection";
import { WhyChooseSection } from "@/components/sections/WhyChooseSection";
import { GlobalCoverageSection } from "@/components/sections/GlobalCoverageSection";
import { PricingSection } from "@/components/sections/PricingSection";
import { RoiCalculatorSection } from "@/components/sections/RoiCalculatorSection";
import { WhiteLabelSection } from "@/components/sections/WhiteLabelSection";
import { AuditLeadSection } from "@/components/sections/AuditLeadSection";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `${siteConfig.brandName} — 3D Websites, Next.js & AI Automation for UK, USA, Canada & Global`,
  description:
    "High-converting bespoke websites, interactive 3D WebGL experiences, full-stack software and AI lead automation built for ambitious businesses in the UK, USA, Canada, Australia, UAE, Singapore and India. Call or WhatsApp +91-9372681410.",
  alternates: {
    canonical: "/",
    languages: {
      "en-GB": `${siteConfig.url}/markets/uk`,
      "en-US": `${siteConfig.url}/markets/usa`,
      "en-CA": `${siteConfig.url}/markets/canada`,
      "en-AU": `${siteConfig.url}/markets/australia`,
      "en-AE": `${siteConfig.url}/markets/uae`,
      "en-SG": `${siteConfig.url}/markets/singapore`,
      "en-IN": `${siteConfig.url}/markets/india`,
      "x-default": siteConfig.url,
    },
  },
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <TechMarqueeSection />
      <FounderSpotlightSection />
      <AboutSection />
      <ServicesSection />
      <IndustriesSection />
      <PortfolioSection />
      <BeforeAfterSection />
      <AiAutomationSection />
      <ProcessTimelineSection />
      <WhyChooseSection />
      <GlobalCoverageSection />
      <PricingSection />
      <RoiCalculatorSection />
      <WhiteLabelSection />
      <AuditLeadSection />
    </>
  );
}
