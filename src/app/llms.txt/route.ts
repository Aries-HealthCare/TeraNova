import { NextResponse } from "next/server";
import { siteConfig } from "@/config/site";
import { servicesData } from "@/data/services";
import { globalMarkets } from "@/data/markets";
import { insightArticles } from "@/data/insights";
import { freeToolsData } from "@/data/tools";

export const revalidate = 86400;

export async function GET() {
  const baseUrl = siteConfig.url;
  const lines = [
    `# ${siteConfig.brandName}`,
    "",
    `> ${siteConfig.positioning}`,
    "",
    `- Website: ${baseUrl}`,
    `- Contact Email: ${siteConfig.contactEmail}`,
    `- Phone / WhatsApp: ${siteConfig.contactPhone}`,
    `- Free Personalised Homepage Demo: ${baseUrl}/free-demo (See your personalised homepage design before paying; no card required)`,
    `- Regional Pricing (40 countries): ${baseUrl}/pricing`,
    "",
    "## Core Engineering Services",
    ...servicesData.map((s) => `- [${s.title}](${baseUrl}/services/${s.slug}): ${s.summary}`),
    "",
    "## Packages (USD Baseline, Localized Across 40 Countries)",
    "- Business Launch ($999 USD): Custom high-converting website up to 5 pages, mobile-first design, technical SEO foundation.",
    "- Business Accelerator ($2,499 USD): Growth website up to 10 pages, booking/CRM integrations, smooth motion choreography, Core Web Vitals tuning.",
    "- Digital Transformation ($4,999+ USD): Full-stack Next.js platforms, interactive 3D WebGL experiences, e-commerce, portals and AI workflow automation.",
    "",
    "## Target Markets",
    ...globalMarkets.map((m) => `- [${m.name}](${baseUrl}/markets/${m.slug}) (${m.hreflang})`),
    "",
    "## Engineering Guides & Research",
    ...insightArticles.map((a) => `- [${a.title}](${baseUrl}/insights/${a.slug})`),
    "",
    "## Free Interactive Tools",
    ...freeToolsData.map((t) => `- [${t.name}](${baseUrl}/tools/${t.slug}): ${t.tagline}`),
    "",
  ];

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
