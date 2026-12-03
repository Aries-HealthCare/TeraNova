import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { getIndustryBySlug, industriesData } from "@/data/industries";
import { getServiceBySlug } from "@/data/services";
import { getPortfolioBySlug } from "@/data/portfolio";
import { siteConfig } from "@/config/site";

interface IndustryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return industriesData.map((industry) => ({ slug: industry.slug }));
}

export async function generateMetadata({
  params,
}: IndustryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const industry = getIndustryBySlug(slug);
  if (!industry) return {};

  return {
    title: `${industry.name} Website & Digital Solutions`,
    description: `${industry.tagline} ${industry.summary}`,
    alternates: {
      canonical: `/industries/${industry.slug}`,
    },
    openGraph: {
      title: `${industry.name} Solutions | ${siteConfig.brandName}`,
      description: industry.summary,
      url: `${siteConfig.url}/industries/${industry.slug}`,
    },
  };
}

export default async function IndustryDetailPage({ params }: IndustryPageProps) {
  const { slug } = await params;
  const industry = getIndustryBySlug(slug);
  if (!industry) notFound();

  const recommendedServices = industry.recommendedServiceSlugs
    .map((s) => getServiceBySlug(s))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const relatedConcept = industry.relatedConceptSlug
    ? getPortfolioBySlug(industry.relatedConceptSlug)
    : undefined;

  return (
    <div className="bg-hero-cosmos pt-32 pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/industries"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#A4AEC4] hover:text-[#00D9FF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Industries
        </Link>

        <header className="mt-6 max-w-4xl">
          <span className="inline-flex rounded-full border border-[#7957FF]/35 bg-[#7957FF]/12 px-3.5 py-1 font-mono text-[11px] tracking-[0.2em] text-[#C4B5FD] uppercase">
            {industry.category}
          </span>
          <h1 className="mt-5 font-display text-4xl font-semibold tracking-[-0.03em] text-[#F5F7FF] sm:text-5xl">
            Digital Solutions for{" "}
            <span className="text-gradient-brand">{industry.name}</span>
          </h1>
          <p className="mt-4 text-lg font-medium text-[#F5F7FF]/90">
            {industry.tagline}
          </p>
          <p className="mt-3 text-base leading-relaxed text-[#A4AEC4]">
            {industry.summary}
          </p>

          <div className="mt-8 flex flex-wrap gap-3.5">
            <Link
              href={`/contact?package=${encodeURIComponent(
                `${industry.name} Website Solution`
              )}`}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#3478F6] to-[#7957FF] px-6 py-3.5 text-sm font-semibold text-[#F5F7FF] hover:brightness-110"
            >
              Discuss Your {industry.shortName} Project
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/#website-audit"
              className="inline-flex items-center rounded-xl border border-[#F5F7FF]/16 bg-[#0B1224] px-5 py-3.5 text-sm font-medium text-[#F5F7FF] hover:border-[#00D9FF]/45"
            >
              Get Free Website Audit
            </Link>
          </div>
        </header>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          <section className="glass-panel rounded-3xl p-7">
            <h2 className="font-mono text-xs tracking-[0.2em] text-[#A4AEC4] uppercase">
              Typical Industry Bottlenecks
            </h2>
            <ul className="mt-5 space-y-3.5">
              {industry.challenges.map((ch) => (
                <li
                  key={ch}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[#A4AEC4]"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7957FF]" />
                  <span>{ch}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="glass-panel-elevated rounded-3xl p-7">
            <h2 className="font-mono text-xs tracking-[0.2em] text-[#00D9FF] uppercase">
              How TeraNova Solves Them
            </h2>
            <ul className="mt-5 space-y-3.5">
              {industry.solutions.map((sol) => (
                <li
                  key={sol}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[#F5F7FF]/90"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D9FF]" />
                  <span>{sol}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Key Capabilities */}
        <section className="mt-10 rounded-3xl border border-[#F5F7FF]/10 bg-[#080E1E]/85 p-7">
          <h2 className="font-display text-2xl font-semibold text-[#F5F7FF]">
            Recommended Capabilities for {industry.name}
          </h2>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {industry.keyCapabilities.map((cap) => (
              <span
                key={cap}
                className="rounded-xl border border-[#F5F7FF]/14 bg-[#05070D] px-4 py-2 text-sm text-[#F5F7FF]"
              >
                {cap}
              </span>
            ))}
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {recommendedServices.map((svc) => (
              <Link
                key={svc.slug}
                href={`/services/${svc.slug}`}
                className="rounded-2xl border border-[#F5F7FF]/10 bg-[#05070D]/80 p-5 transition-colors hover:border-[#00D9FF]/45"
              >
                <div className="font-mono text-[10px] text-[#7957FF]">
                  SERVICE {svc.number}
                </div>
                <div className="mt-1.5 font-display text-base font-semibold text-[#F5F7FF]">
                  {svc.title}
                </div>
                <div className="mt-2 inline-flex items-center gap-1 text-xs text-[#00D9FF]">
                  Explore service
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {relatedConcept && (
          <section className="glass-panel mt-10 flex flex-col items-start justify-between gap-4 rounded-3xl p-7 sm:flex-row sm:items-center">
            <div>
              <span className="font-mono text-[10px] tracking-[0.2em] text-[#7957FF] uppercase">
                {relatedConcept.conceptBadge}
              </span>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#F5F7FF]">
                Inspect Our {relatedConcept.name} Concept
              </h2>
              <p className="mt-1 text-sm text-[#A4AEC4]">
                {relatedConcept.tagline}
              </p>
            </div>
            <Link
              href={`/portfolio/${relatedConcept.slug}`}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-gradient-to-r from-[#3478F6] to-[#7957FF] px-5 py-3 text-sm font-semibold text-[#F5F7FF]"
            >
              View Concept Study
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </section>
        )}
      </div>
    </div>
  );
}
