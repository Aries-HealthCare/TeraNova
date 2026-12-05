import { describe, expect, it } from "vitest";
import { existsSync } from "fs";
import path from "path";
import { servicesData } from "@/data/services";
import { industriesData } from "@/data/industries";
import { portfolioProjects } from "@/data/portfolio";
import { insightArticles } from "@/data/insights";
import { freeToolsData } from "@/data/tools";
import { qualifyLead } from "@/lib/lead-qualification";
import { getWhatsAppUrl, siteConfig } from "@/config/site";
import {
  globalMarkets,
  pricingTiers,
  processSteps,
} from "@/data/site-content";

describe("studio data integrity", () => {
  it("contains all 10 required services with unique slugs", () => {
    expect(servicesData).toHaveLength(10);
    const slugs = new Set(servicesData.map((s) => s.slug));
    expect(slugs.size).toBe(10);
  });

  it("contains all 12 required industries with unique slugs", () => {
    expect(industriesData).toHaveLength(12);
    const slugs = new Set(industriesData.map((i) => i.slug));
    expect(slugs.size).toBe(12);
  });

  it("labels all 5 portfolio projects honestly as concepts with existing local images", () => {
    expect(portfolioProjects).toHaveLength(5);
    for (const project of portfolioProjects) {
      expect(project.isConcept).toBe(true);
      const imgPath = path.join(process.cwd(), "public", project.image);
      expect(existsSync(imgPath)).toBe(true);
    }
  });

  it("contains 7 process steps, 13 international markets with valid en-* hreflang, 8 insights, 3 tools, and 3 pricing packages", () => {
    expect(processSteps).toHaveLength(7);
    expect(globalMarkets).toHaveLength(13);
    const marketSlugs = new Set(globalMarkets.map((m) => m.slug));
    expect(marketSlugs.size).toBe(13);
    for (const market of globalMarkets) {
      expect(market.hreflang).toMatch(/^en-[A-Z]{2}$/);
    }
    expect(insightArticles).toHaveLength(8);
    expect(freeToolsData).toHaveLength(3);

    const highPriority = qualifyLead({
      kind: "contact",
      country: "United States",
      estimatedBudget: "$5,000 – $9,999 USD (Digital Transformation)",
      projectDeadline: "Within 4 weeks",
      requiredServices: ["3D and Interactive Websites"],
      websiteUrl: "https://example.com",
      requirementsLength: 150,
    });
    expect(highPriority.stage).toBe("High-priority opportunity");

    expect(siteConfig.url).toBe("https://teranovainfotech.com");
    expect(siteConfig.contactPhone).toBe("+91-9372681410");
    expect(siteConfig.whatsappNumber).toBe("+91-9372681410");
    expect(siteConfig.contactEmail).toBe("Teranova.infotech@gmail.com");
    expect(getWhatsAppUrl("Hello")).toContain("https://wa.me/919372681410?text=");
    expect(pricingTiers).toHaveLength(3);
    expect(pricingTiers[0].startingAmount).toBe(999);
    expect(pricingTiers[1].startingAmount).toBe(2499);
    expect(pricingTiers[2].startingAmount).toBe(4999);
  });

  it("includes approved founder portrait and desktop + mobile cinematic scene plates", () => {
    const requiredAssets = [
      "/images/founder/akshay-patel.jpg",
      "/images/scenes/home-gateway-desktop.jpg",
      "/images/scenes/home-gateway-mobile.jpg",
      "/images/scenes/about-pavilion.jpg",
      "/images/scenes/mobile/about-pavilion.jpg",
      "/images/scenes/solutions-ecosystem.jpg",
      "/images/scenes/mobile/solutions-ecosystem.jpg",
      "/images/scenes/industries-universe.jpg",
      "/images/scenes/mobile/industries-universe.jpg",
      "/images/scenes/portfolio-gallery.jpg",
      "/images/scenes/mobile/portfolio-gallery.jpg",
      "/images/scenes/pricing-platforms.jpg",
      "/images/scenes/mobile/pricing-platforms.jpg",
      "/images/scenes/partnerships-bridge.jpg",
      "/images/scenes/mobile/partnerships-bridge.jpg",
      "/images/scenes/audit-diagnostic.jpg",
      "/images/scenes/mobile/audit-diagnostic.jpg",
      "/images/scenes/home-landscape-no-portal.webp",
      "/images/scenes/mobile/home-landscape-no-portal.webp",
      "/images/scenes/posters/earth-poster.webp",
      "/images/scenes/posters/robot-poster.webp",
      "/images/scenes/posters/portal-tn-emblem.jpg",
      "/videos/portal-tn-emblem-loop.mp4",
      "/images/scenes/mobile/contact-studio.jpg",
      "/images/brand/tn-shield-mark.png",
      "/images/brand/teranova-wordmark.png",
      "/images/brand/teranova-og.jpg",
      "/images/scenes/services-engineering-gold.webp",
      "/images/scenes/pricing-platforms-gold.webp",
      "/images/scenes/partnership-bridge-gold.webp",
      "/images/scenes/audit-diagnostic-gold.webp",
      "/videos/about-pavilion-ambient.mp4",
      "/videos/about-pavilion-flythrough.mp4",
      "/images/uploaded/home-portal-backdrop.jpg",
      "/images/uploaded/about-cliff-studio.jpg",
      "/images/uploaded/contact-office-backdrop.jpg",
      "/images/uploaded/founder-office-backdrop.jpg",
      "/images/uploaded/industries-globe-backdrop.jpg",
      "/images/uploaded/portfolio-horizon-backdrop.jpg",
      "/images/uploaded/solutions-stage-backdrop.jpg",
      "/images/solutions/website-development.jpg",
      "/images/solutions/ecommerce-development.jpg",
      "/images/solutions/mobile-app-development.jpg",
      "/images/solutions/ai-solutions.jpg",
      "/images/solutions/business-automation.jpg",
      "/images/solutions/ui-ux-design.jpg",
      "/models/teranova-robot.glb",
      "/models/realistic-earth.glb",
      "/models/portal-gateway.glb",
      "/models/neural-cube-pedestal.glb",
      "/models/optical-crystal.glb",
      "/models/circular-podium.glb",
      ...industriesData.map((i) => `/images/industries/${i.slug}.jpg`),
    ];
    for (const rel of requiredAssets) {
      expect(existsSync(path.join(process.cwd(), "public", rel))).toBe(true);
    }
  });
});
