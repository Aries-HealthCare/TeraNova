import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Sparkles, UserCheck } from "lucide-react";
import { insightArticles } from "@/data/insights";
import { siteConfig } from "@/config/site";
import { buildBreadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Insights & Engineering Guides — Website Pricing, 3D Web, Next.js & AI",
  description:
    "Original, research-backed guides on US & UK website development costs, cinematic 3D WebGL engineering, Next.js vs WordPress, AI business automation and international remote delivery.",
  alternates: {
    canonical: "/insights",
  },
  openGraph: {
    title: `Insights & Technical Guides | ${siteConfig.brandName}`,
    description:
      "Commercial pricing breakdowns, technical SEO comparisons and engineering playbooks written by TeraNova Infotech.",
    url: `${siteConfig.url}/insights`,
  },
};

export default function InsightsIndexPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Insights", path: "/insights" },
  ]);

  const featured = insightArticles[0];
  const rest = insightArticles.slice(1);

  return (
    <div className="relative overflow-hidden bg-[#05070D] pt-28 pb-24 lg:pt-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_68%_50%_at_28%_0%,rgba(212,175,55,0.14),rgba(0,217,255,0.08)_50%,transparent_75%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-[#A4AEC4]">
          <Link href="/" className="hover:text-[#FFD36A]">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#FFF1C6]">Insights</span>
        </nav>

        <header className="max-w-4xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-[#081326]/85 px-4 py-1.5">
            <BookOpen className="h-3.5 w-3.5 text-[#FFD36A]" />
            <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#FFF1C6] uppercase">
              Engineering Insights &amp; Commercial Playbooks
            </span>
          </div>
          <h1 className="mt-5 font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
            Transparent Pricing, Architecture &amp;{" "}
            <span className="text-gradient-signature">Growth Guides.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#D8DEE8]/90">
            Practical, honest commercial research authored by{" "}
            <Link href="/about#founder" className="text-[#00D9FF] hover:underline">
              Akshay Patel
            </Link>{" "}
            — helping founders and agency directors scope websites, interactive 3D
            experiences, Next.js migrations and AI workflows without guesswork.
          </p>
        </header>

        {/* Featured Pillar Guide */}
        <article className="gold-hero-panel mt-12 rounded-3xl p-6 sm:p-9">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full border border-[#FFD36A]/50 bg-[#D4AF37]/15 px-3 py-0.5 font-mono text-[10px] font-semibold text-[#FFD36A] uppercase">
              <Sparkles className="h-3 w-3" />
              Featured Pillar · {featured.category}
            </span>
            <span className="inline-flex items-center gap-1 text-[#A4AEC4]">
              <Clock className="h-3.5 w-3.5 text-[#00D9FF]" />
              {featured.readTime}
            </span>
            <span className="inline-flex items-center gap-1 text-[#A4AEC4]">
              <UserCheck className="h-3.5 w-3.5 text-[#FFD36A]" />
              Akshay Patel · Updated {featured.updatedAt}
            </span>
          </div>

          <h2 className="mt-4 max-w-4xl font-display text-2xl font-bold text-white sm:text-4xl">
            <Link
              href={`/insights/${featured.slug}`}
              className="transition-colors hover:text-[#FFF1C6]"
            >
              {featured.title}
            </Link>
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#D8DEE8]/88 sm:text-base">
            {featured.directAnswer}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href={`/insights/${featured.slug}`}
              className="btn-teranova-gradient inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-semibold sm:text-sm"
            >
              Read Full Pricing Breakdown
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/tools/website-cost-estimator"
              className="btn-gold-glass inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-medium text-[#FFF1C6]"
            >
              Open Interactive Cost Estimator
            </Link>
          </div>
        </article>

        {/* Remaining Articles Grid */}
        <section className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((article) => (
            <article
              key={article.slug}
              className="gold-glass-card group flex flex-col justify-between rounded-3xl p-6 transition-all hover:-translate-y-1 hover:border-[#FFD36A]/70"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <span className="rounded-full border border-[#00D9FF]/35 bg-[#00D9FF]/10 px-2.5 py-0.5 font-mono font-semibold text-[#00D9FF] uppercase">
                    {article.category}
                  </span>
                  <span className="font-mono text-[#A4AEC4]">{article.readTime}</span>
                </div>

                <h2 className="mt-4 font-display text-xl font-bold leading-snug text-white group-hover:text-[#FFF1C6]">
                  <Link href={`/insights/${article.slug}`}>{article.title}</Link>
                </h2>

                <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-[#C5CEE0]">
                  {article.directAnswer}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#D4AF37]/20 pt-4 text-xs">
                <span className="text-[#A4AEC4]">Updated {article.updatedAt}</span>
                <Link
                  href={`/insights/${article.slug}`}
                  className="inline-flex items-center gap-1 font-semibold text-[#FFD36A] hover:text-[#00D9FF]"
                >
                  Read Guide
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </section>

        {/* Free Tools Cross-Link Banner */}
        <section className="gold-glass-card mt-16 rounded-3xl p-7 sm:p-9">
          <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <span className="font-mono text-xs font-semibold tracking-[0.2em] text-[#00D9FF] uppercase">
                Free Interactive Planning Tools
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-white">
                Model Your Project Budget, AI ROI or Launch Readiness
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[#C5CEE0]">
                All calculators use transparent, editable assumptions with zero
                forced email gates — request a written scope only when ready.
              </p>
            </div>
            <Link
              href="/tools"
              className="btn-teranova-gradient inline-flex shrink-0 items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
            >
              Explore Free Tools
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
