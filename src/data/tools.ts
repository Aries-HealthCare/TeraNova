export type ToolSlug =
  | "website-cost-estimator"
  | "ai-automation-roi-calculator"
  | "website-launch-readiness-checklist";

export interface FreeToolDefinition {
  slug: ToolSlug;
  name: string;
  shortLabel: string;
  seoTitle: string;
  seoDescription: string;
  category: string;
  tagline: string;
  assumptionsNote: string;
  relatedServiceSlug: string;
  relatedInsightSlug: string;
}

export const freeToolsData: FreeToolDefinition[] = [
  {
    slug: "website-cost-estimator",
    name: "Website & 3D Website Cost Estimator",
    shortLabel: "Cost Estimator",
    seoTitle: "Free Website & 3D Cost Estimator (USD Calculator)",
    seoDescription:
      "Estimate custom website, Next.js redesign, e-commerce or 3D WebGL project pricing transparently in USD — no email gate required.",
    category: "Pricing & Scoping",
    tagline:
      "Model page count, interactive 3D WebGL scope, CRM/booking integrations and timeline with transparent USD package assumptions.",
    assumptionsNote:
      "Estimates align with TeraNova Infotech's published USD tiers ($999 Business Launch, $2,499 Business Accelerator, $4,999+ Digital Transformation). Final fixed quotes are confirmed in writing after reviewing detailed scope.",
    relatedServiceSlug: "website-development",
    relatedInsightSlug: "website-development-cost-usa",
  },
  {
    slug: "ai-automation-roi-calculator",
    name: "AI & Workflow Automation ROI Calculator",
    shortLabel: "AI ROI Calculator",
    seoTitle: "Free AI & Automation ROI Calculator (Payback)",
    seoDescription:
      "Calculate annual hours saved, operating cost reclaimed and payback months from automating lead triage, CRM sync and follow-up workflows.",
    category: "AI & Efficiency",
    tagline:
      "Test your own team hours, hourly cost and realistic automation capture percentage with fully visible math.",
    assumptionsNote:
      "Formula: Annual Gross Value = Weekly Manual Hours × Loaded Hourly Rate × 52 × Estimated Automation Capture %. Payback Months = Implementation Investment ÷ Monthly Value Reclaimed. Adjust inputs conservatively to reflect your actual operations.",
    relatedServiceSlug: "ai-solutions",
    relatedInsightSlug: "ai-automation-for-service-businesses",
  },
  {
    slug: "website-launch-readiness-checklist",
    name: "24-Point Technical SEO & Launch Readiness Checklist",
    shortLabel: "Launch Checklist",
    seoTitle: "Free 24-Point Technical SEO & Launch Checklist",
    seoDescription:
      "Interactive website launch checklist covering canonical URLs, hreflang, sitemaps, structured data, Core Web Vitals, accessibility and lead delivery.",
    category: "Technical SEO & QA",
    tagline:
      "Audit your current or upcoming website across technical SEO, international readiness, performance and conversion hygiene.",
    assumptionsNote:
      "This checklist surfaces real engineering readiness gaps without generating fabricated automated scores. Request a manual written audit if you want senior review of your live URL.",
    relatedServiceSlug: "technical-seo-performance",
    relatedInsightSlug: "nextjs-vs-wordpress-business-websites",
  },
];

export function getToolBySlug(slug: string): FreeToolDefinition | undefined {
  return freeToolsData.find((t) => t.slug === slug);
}
