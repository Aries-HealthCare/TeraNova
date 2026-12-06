import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { servicesData } from "@/data/services";
import { industriesData } from "@/data/industries";
import { portfolioProjects } from "@/data/portfolio";
import { globalMarkets } from "@/data/markets";
import { insightArticles } from "@/data/insights";
import { freeToolsData } from "@/data/tools";
import { CONTENT_DATES } from "@/lib/seo";

/**
 * Clean, canonical XML sitemap:
 * - Uses genuine deterministic content-modification dates (never `new Date()` on every build).
 * - Excludes non-indexable demo routes (`/portfolio/[slug]/live`), redirects (`/founder`, `/partnerships`),
 *   API routes, and internal noindex views (`/seo-dashboard`).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = siteConfig.url;

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: CONTENT_DATES.core,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/markets`,
      lastModified: CONTENT_DATES.markets,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: CONTENT_DATES.services,
      changeFrequency: "monthly",
      priority: 0.92,
    },
    {
      url: `${baseUrl}/solutions`,
      lastModified: CONTENT_DATES.core,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/pricing`,
      lastModified: CONTENT_DATES.core,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/free-demo`,
      lastModified: CONTENT_DATES.core,
      changeFrequency: "weekly",
      priority: 0.94,
    },
    {
      url: `${baseUrl}/pay`,
      lastModified: CONTENT_DATES.core,
      changeFrequency: "monthly",
      priority: 0.78,
    },
    {
      url: `${baseUrl}/audit`,
      lastModified: CONTENT_DATES.core,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/insights`,
      lastModified: CONTENT_DATES.insights,
      changeFrequency: "weekly",
      priority: 0.88,
    },
    {
      url: `${baseUrl}/tools`,
      lastModified: CONTENT_DATES.tools,
      changeFrequency: "monthly",
      priority: 0.88,
    },
    {
      url: `${baseUrl}/industries`,
      lastModified: CONTENT_DATES.industries,
      changeFrequency: "monthly",
      priority: 0.86,
    },
    {
      url: `${baseUrl}/portfolio`,
      lastModified: CONTENT_DATES.portfolio,
      changeFrequency: "monthly",
      priority: 0.86,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: CONTENT_DATES.core,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/partnership`,
      lastModified: CONTENT_DATES.core,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: CONTENT_DATES.core,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: CONTENT_DATES.legal,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms-and-conditions`,
      lastModified: CONTENT_DATES.legal,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const marketRoutes: MetadataRoute.Sitemap = globalMarkets.map((market) => ({
    url: `${baseUrl}/markets/${market.slug}`,
    lastModified: market.lastModified,
    changeFrequency: "monthly",
    priority: market.priorityTier === "Priority Market" ? 0.94 : 0.85,
  }));

  const serviceRoutes: MetadataRoute.Sitemap = servicesData.map((service) => ({
    url: `${baseUrl}/services/${service.slug}`,
    lastModified: CONTENT_DATES.services,
    changeFrequency: "monthly",
    priority: 0.88,
  }));

  const industryRoutes: MetadataRoute.Sitemap = industriesData.map((industry) => ({
    url: `${baseUrl}/industries/${industry.slug}`,
    lastModified: CONTENT_DATES.industries,
    changeFrequency: "monthly",
    priority: 0.82,
  }));

  // Only index the analytical case-study pages; `/live` demo routes are `noindex, follow`
  const portfolioRoutes: MetadataRoute.Sitemap = portfolioProjects.map((project) => ({
    url: `${baseUrl}/portfolio/${project.slug}`,
    lastModified: CONTENT_DATES.portfolio,
    changeFrequency: "monthly",
    priority: 0.82,
  }));

  const insightRoutes: MetadataRoute.Sitemap = insightArticles.map((article) => ({
    url: `${baseUrl}/insights/${article.slug}`,
    lastModified: article.updatedAt,
    changeFrequency: "monthly",
    priority: 0.84,
  }));

  const toolRoutes: MetadataRoute.Sitemap = freeToolsData.map((tool) => ({
    url: `${baseUrl}/tools/${tool.slug}`,
    lastModified: CONTENT_DATES.tools,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  return [
    ...staticRoutes,
    ...marketRoutes,
    ...serviceRoutes,
    ...industryRoutes,
    ...portfolioRoutes,
    ...insightRoutes,
    ...toolRoutes,
  ];
}
