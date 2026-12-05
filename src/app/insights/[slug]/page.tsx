import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Globe2,
  Sparkles,
  UserCheck,
  Wrench,
} from "lucide-react";
import { getInsightBySlug, insightArticles } from "@/data/insights";
import { getServiceBySlug } from "@/data/services";
import { getMarketBySlug } from "@/data/markets";
import { siteConfig } from "@/config/site";
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
} from "@/lib/seo";

interface InsightPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return insightArticles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: InsightPageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getInsightBySlug(slug);
  if (!article) return {};

  const canonicalPath = `/insights/${article.slug}`;
  return {
    title: article.seoTitle,
    description: article.seoDescription,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "article",
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      authors: ["Akshay Patel"],
      url: `${siteConfig.url}${canonicalPath}`,
      title: `${article.seoTitle} | ${siteConfig.brandName}`,
      description: article.seoDescription,
      images: [
        {
          url: "/images/brand/teranova-og.jpg",
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
    },
  };
}

export default async function InsightArticlePage({ params }: InsightPageProps) {
  const { slug } = await params;
  const article = getInsightBySlug(slug);
  if (!article) notFound();

  const relatedService = getServiceBySlug(article.relatedServiceSlug);
  const relatedMarket = getMarketBySlug(article.relatedMarketSlug);
  const moreArticles = insightArticles
    .filter((a) => a.slug !== article.slug)
    .slice(0, 3);

  const articleJsonLd = buildArticleJsonLd({
    headline: article.title,
    description: article.seoDescription,
    path: `/insights/${article.slug}`,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    keywords: [article.category, article.targetIntent],
  });

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Insights", path: "/insights" },
    { name: article.title, path: `/insights/${article.slug}` },
  ]);

  const faqJsonLd = buildFaqJsonLd(article.faqs);

  return (
    <div className="relative overflow-hidden bg-[#05070D] pt-28 pb-24 lg:pt-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#A4AEC4]">
          <Link href="/" className="hover:text-[#FFD36A]">
            Home
          </Link>
          <span>/</span>
          <Link href="/insights" className="hover:text-[#FFD36A]">
            Insights
          </Link>
          <span>/</span>
          <span className="truncate text-[#FFF1C6]">{article.category}</span>
        </nav>

        <Link
          href="/insights"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#FFD36A] hover:text-[#00D9FF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Engineering Insights
        </Link>

        {/* Article Header */}
        <header className="mt-5">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="rounded-full border border-[#FFD36A]/45 bg-[#D4AF37]/15 px-3 py-0.5 font-mono text-[10px] font-semibold text-[#FFD36A] uppercase">
              {article.category}
            </span>
            <span className="inline-flex items-center gap-1 text-[#A4AEC4]">
              <Clock className="h-3.5 w-3.5 text-[#00D9FF]" />
              {article.readTime}
            </span>
            <span className="text-[#A4AEC4]">Updated {article.updatedAt}</span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-bold leading-tight tracking-[-0.03em] text-white sm:text-5xl">
            {article.title}
          </h1>

          {/* E-E-A-T Author Attribution Bar */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D4AF37]/25 bg-[#081326]/75 px-4 py-3 text-xs">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#FFD36A]/50 bg-[#D4AF37]/15 text-[#FFD36A]">
                <UserCheck className="h-4 w-4" />
              </span>
              <div>
                <div className="font-semibold text-white">
                  Written by{" "}
                  <Link href="/about#founder" className="text-[#FFD36A] hover:underline">
                    Akshay Patel
                  </Link>
                </div>
                <div className="text-[11px] text-[#A4AEC4]">
                  Founder &amp; Principal Engineer, {siteConfig.brandName}
                </div>
              </div>
            </div>
            <span className="font-mono text-[10px] tracking-[0.16em] text-[#00D9FF] uppercase">
              Commercial Technical Research
            </span>
          </div>
        </header>

        {/* Direct Answer Summary Box (AEO / AI Overviews & Executive Readers) */}
        <section
          aria-label="Direct Answer Summary"
          className="gold-hero-panel mt-8 rounded-3xl p-6 sm:p-7"
        >
          <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.2em] text-[#FFD36A] uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            Direct Answer
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#F5F7FF] sm:text-base">
            {article.directAnswer}
          </p>
          <ul className="mt-4 space-y-2 border-t border-[#D4AF37]/20 pt-4">
            {article.keyTakeaways.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2.5 text-xs leading-relaxed text-[#E2E8F8] sm:text-sm"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D9FF]" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Comparison Table (if applicable) */}
        {article.comparisonTable && (
          <section className="mt-10 overflow-hidden rounded-2xl border border-[#D4AF37]/25 bg-[#080F24]/90">
            <div className="border-b border-[#D4AF37]/20 px-5 py-3.5 font-mono text-[11px] font-semibold tracking-[0.16em] text-[#FFD36A] uppercase">
              {article.comparisonTable.caption}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="border-b border-[#F5F7FF]/10 bg-[#050814] text-[11px] uppercase text-[#A4AEC4]">
                  <tr>
                    {article.comparisonTable.headers.map((h) => (
                      <th key={h} className="px-5 py-3 font-mono font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5F7FF]/10">
                  {article.comparisonTable.rows.map((row) => (
                    <tr key={row.label} className="hover:bg-[#D4AF37]/5">
                      <td className="px-5 py-3.5 font-semibold text-white">
                        {row.label}
                      </td>
                      <td className="px-5 py-3.5 text-[#D8DEE8]/90">{row.colA}</td>
                      <td className="px-5 py-3.5 font-medium text-[#00D9FF]">
                        {row.colB}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Main Editorial Sections */}
        <div className="mt-10 space-y-10">
          {article.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                {section.heading}
              </h2>
              <div className="mt-4 space-y-4 text-sm leading-relaxed text-[#D8DEE8]/90 sm:text-base">
                {section.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              {section.bullets && (
                <ul className="mt-4 space-y-2.5 rounded-2xl border border-[#F5F7FF]/10 bg-[#080F24]/75 p-5">
                  {section.bullets.map((b) => (
                    <li
                      key={b}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[#E2E8F8]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD36A]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {/* Contextual Commercial Links (Service + Market + Free Tool) */}
        <section className="mt-12 grid gap-4 sm:grid-cols-3">
          {relatedService && (
            <Link
              href={`/services/${relatedService.slug}`}
              className="gold-glass-card group rounded-2xl p-5 hover:border-[#FFD36A]/70"
            >
              <div className="font-mono text-[10px] text-[#FFD36A] uppercase">
                Related Service
              </div>
              <div className="mt-1.5 font-display text-sm font-bold text-white group-hover:text-[#00D9FF]">
                {relatedService.title}
              </div>
              <span className="mt-2 inline-flex items-center gap-1 text-xs text-[#00D9FF]">
                Explore Service <ArrowRight className="h-3 w-3" />
              </span>
            </Link>
          )}
          {relatedMarket && (
            <Link
              href={`/markets/${relatedMarket.slug}`}
              className="gold-glass-card group rounded-2xl p-5 hover:border-[#FFD36A]/70"
            >
              <div className="flex items-center gap-1 font-mono text-[10px] text-[#00D9FF] uppercase">
                <Globe2 className="h-3 w-3" />
                Regional Guide
              </div>
              <div className="mt-1.5 font-display text-sm font-bold text-white group-hover:text-[#FFD36A]">
                Serving {relatedMarket.name}
              </div>
              <span className="mt-2 inline-flex items-center gap-1 text-xs text-[#FFD36A]">
                View {relatedMarket.shortLabel} Scope <ArrowRight className="h-3 w-3" />
              </span>
            </Link>
          )}
          <Link
            href={`/tools/${article.relatedToolSlug}`}
            className="gold-glass-card group rounded-2xl p-5 hover:border-[#00D9FF]/70"
          >
            <div className="flex items-center gap-1 font-mono text-[10px] text-[#FFD36A] uppercase">
              <Wrench className="h-3 w-3" />
              Free Planning Tool
            </div>
            <div className="mt-1.5 font-display text-sm font-bold text-white group-hover:text-[#00D9FF]">
              Interactive Calculator &amp; Checklist
            </div>
            <span className="mt-2 inline-flex items-center gap-1 text-xs text-[#00D9FF]">
              Open Free Tool <ArrowRight className="h-3 w-3" />
            </span>
          </Link>
        </section>

        {/* FAQs */}
        <section className="mt-12 rounded-3xl border border-[#D4AF37]/25 bg-[#080F24]/85 p-6 sm:p-8">
          <h2 className="font-display text-2xl font-bold text-white">
            Frequently Asked Questions
          </h2>
          <div className="mt-5 space-y-5">
            {article.faqs.map((faq) => (
              <div key={faq.question} className="border-b border-[#F5F7FF]/10 pb-4 last:border-b-0 last:pb-0">
                <h3 className="font-display text-base font-semibold text-[#FFF1C6]">
                  {faq.question}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#C5CEE0]">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Commercial Conversion CTA */}
        <section className="gold-hero-panel mt-12 rounded-3xl p-7 text-center sm:p-9">
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Want a Fixed Written Scope or Free Technical Audit?
          </h2>
          <p className="mx-auto mt-2.5 max-w-xl text-sm text-[#D8DEE8]/88">
            Share your current website or project brief in writing and receive
            clear engineering recommendations and fixed USD pricing.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/audit"
              className="btn-teranova-gradient inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
            >
              Request Free Website Audit
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="btn-gold-glass inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium text-[#FFF1C6]"
            >
              Request Project Quote
            </Link>
          </div>
        </section>

        {/* Related Insights */}
        <section className="mt-14 border-t border-[#D4AF37]/20 pt-10">
          <h2 className="font-display text-xl font-bold text-white">
            More Engineering &amp; Pricing Guides
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {moreArticles.map((item) => (
              <Link
                key={item.slug}
                href={`/insights/${item.slug}`}
                className="gold-glass-card rounded-2xl p-4 hover:border-[#FFD36A]/65"
              >
                <div className="font-mono text-[10px] text-[#00D9FF] uppercase">
                  {item.category}
                </div>
                <div className="mt-1.5 font-display text-sm font-semibold text-white">
                  {item.title}
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
