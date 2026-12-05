import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calculator, ClipboardCheck, Sparkles, Wrench } from "lucide-react";
import { freeToolsData } from "@/data/tools";
import { siteConfig } from "@/config/site";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Free Website Cost, AI ROI & Technical SEO Tools",
  description:
    "Use TeraNova Infotech's free, ungated interactive planning tools: Website & 3D Cost Estimator, AI Automation ROI Calculator and 24-Point Technical SEO Launch Checklist.",
  alternates: {
    canonical: "/tools",
  },
  openGraph: {
    title: `Free Interactive Planning Tools | ${siteConfig.brandName}`,
    description:
      "Transparent calculators and checklists for founders and agencies scoping websites, 3D WebGL experiences and AI workflows.",
    url: `${siteConfig.url}/tools`,
  },
};

export default function ToolsIndexPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Free Tools", path: "/tools" },
  ]);

  const iconBySlug = {
    "website-cost-estimator": Calculator,
    "ai-automation-roi-calculator": Sparkles,
    "website-launch-readiness-checklist": ClipboardCheck,
  };

  return (
    <div className="relative overflow-hidden bg-[#05070D] pt-28 pb-24 lg:pt-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-[#A4AEC4]">
          <Link href="/" className="hover:text-[#FFD36A]">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#FFF1C6]">Free Tools</span>
        </nav>

        <header className="max-w-4xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-[#081326]/85 px-4 py-1.5">
            <Wrench className="h-3.5 w-3.5 text-[#00D9FF]" />
            <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#FFF1C6] uppercase">
              Free Ungated Planning Tools
            </span>
          </div>
          <h1 className="mt-5 font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
            Scope Smarter With{" "}
            <span className="text-gradient-signature">Transparent Calculators.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#D8DEE8]/90">
            Zero email gates and zero fabricated performance scores. Every tool
            shows its exact math so you can evaluate website investment, AI
            automation payback and launch readiness before speaking to any studio.
          </p>
        </header>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {freeToolsData.map((tool) => {
            const Icon = iconBySlug[tool.slug];
            return (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                className="gold-glass-card group flex flex-col justify-between rounded-3xl p-7 transition-all hover:-translate-y-1 hover:border-[#FFD36A]/75"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#D4AF37]/40 bg-[#D4AF37]/12 text-[#FFD36A]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-[#00D9FF]/35 bg-[#00D9FF]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#00D9FF] uppercase">
                      {tool.category}
                    </span>
                  </div>
                  <h2 className="mt-5 font-display text-xl font-bold text-white group-hover:text-[#FFF1C6]">
                    {tool.name}
                  </h2>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#C5CEE0] sm:text-sm">
                    {tool.tagline}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#D4AF37]/20 pt-4 text-xs font-semibold text-[#FFD36A]">
                  <span>Launch Free Tool</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
