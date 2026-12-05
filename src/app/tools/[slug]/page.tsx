import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Info } from "lucide-react";
import { freeToolsData, getToolBySlug } from "@/data/tools";
import { InteractiveToolSuite } from "@/components/tools/InteractiveToolSuite";
import { siteConfig } from "@/config/site";
import { buildBreadcrumbJsonLd, buildWebApplicationJsonLd } from "@/lib/seo";

interface ToolPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return freeToolsData.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) return {};

  const canonicalPath = `/tools/${tool.slug}`;
  return {
    title: tool.seoTitle,
    description: tool.seoDescription,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title: `${tool.name} | ${siteConfig.brandName}`,
      description: tool.seoDescription,
      url: `${siteConfig.url}${canonicalPath}`,
    },
  };
}

export default async function ToolDetailPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) notFound();

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Free Tools", path: "/tools" },
    { name: tool.name, path: `/tools/${tool.slug}` },
  ]);

  const webAppJsonLd = buildWebApplicationJsonLd({
    name: tool.name,
    description: tool.seoDescription,
    path: `/tools/${tool.slug}`,
  });

  return (
    <div className="relative overflow-hidden bg-[#05070D] pt-28 pb-24 lg:pt-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-[#A4AEC4]">
          <Link href="/" className="hover:text-[#FFD36A]">
            Home
          </Link>
          <span>/</span>
          <Link href="/tools" className="hover:text-[#FFD36A]">
            Free Tools
          </Link>
          <span>/</span>
          <span className="text-[#FFF1C6]">{tool.shortLabel}</span>
        </nav>

        <Link
          href="/tools"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#FFD36A] hover:text-[#00D9FF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Free Planning Tools
        </Link>

        <header className="mt-5 max-w-3xl">
          <span className="rounded-full border border-[#00D9FF]/35 bg-[#00D9FF]/10 px-3 py-0.5 font-mono text-[10px] font-semibold text-[#00D9FF] uppercase">
            {tool.category} · Free &amp; Ungated
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl">
            {tool.name}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#D8DEE8]/90 sm:text-base">
            {tool.tagline}
          </p>
        </header>

        <section className="mt-10 rounded-3xl border border-[#D4AF37]/28 bg-[#080F24]/80 p-5 sm:p-8">
          <InteractiveToolSuite slug={tool.slug} />
        </section>

        {/* Transparent Assumptions Note */}
        <aside className="mt-8 flex items-start gap-3 rounded-2xl border border-[#F5F7FF]/12 bg-[#060A18]/90 p-5 text-xs leading-relaxed text-[#C5CEE0]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD36A]" />
          <div>
            <strong className="text-white">Transparent Assumptions: </strong>
            {tool.assumptionsNote}
          </div>
        </aside>

        {/* Cross-Cluster Links */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#D4AF37]/20 pt-6 text-xs">
          <Link
            href={`/insights/${tool.relatedInsightSlug}`}
            className="inline-flex items-center gap-1.5 text-[#00D9FF] hover:underline"
          >
            Read Related Engineering Guide
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href={`/services/${tool.relatedServiceSlug}`}
            className="inline-flex items-center gap-1.5 text-[#FFD36A] hover:underline"
          >
            Explore Related Service Scope
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
