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
  title: `${siteConfig.brandName} — Independent 3D Web & Digital Technology Studio`,
  description:
    "Premium websites, interactive 3D web experiences, full-stack software and AI-powered business solutions engineered for ambitious international businesses.",
  alternates: {
    canonical: "/",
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
