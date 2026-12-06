import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { Interactive3DCard } from "@/components/ui/Interactive3DCard";
import { getIndustryBySlug, industriesData } from "@/data/industries";
import { getServiceBySlug } from "@/data/services";
import { getPortfolioBySlug } from "@/data/portfolio";
import { siteConfig } from "@/config/site";
import { resolveServerPricingContext } from "@/lib/geo-pricing.server";
import { formatRegionalMoney } from "@/lib/quotation";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildServiceJsonLd,
} from "@/lib/seo";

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
  const index = industriesData.findIndex((i) => i.slug === slug);
  const industry = index >= 0 ? industriesData[index] : getIndustryBySlug(slug);
  if (!industry) notFound();

  const prevIndustry =
    industriesData[(index - 1 + industriesData.length) % industriesData.length];
  const nextIndustry = industriesData[(index + 1) % industriesData.length];

  const recommendedServices = industry.recommendedServiceSlugs
    .map((s) => getServiceBySlug(s))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const relatedConcept = industry.relatedConceptSlug
    ? getPortfolioBySlug(industry.relatedConceptSlug)
    : undefined;

  const serverPricing = await resolveServerPricingContext();
  const launchFormatted = formatRegionalMoney(
    serverPricing.pricing.packages.businessLaunch,
    serverPricing.pricing,
    { includeCode: true }
  );

  const industryFaqs = [
    {
      question: `How long does a custom ${industry.shortName} website take to build?`,
      answer: `Focused Business Launch sites (starting at ${launchFormatted} in ${serverPricing.pricing.countryName}) typically launch in 2–3 weeks, while multi-page conversion builds with booking, CRM sync or interactive 3D visuals follow a fixed milestone schedule agreed in writing before engineering begins.`,
    },
    {
      question: `Can TeraNova integrate industry-specific booking, CRM or AI lead qualification for ${industry.name}?`,
      answer: `Yes. We architect validated enquiry forms, automated CRM webhooks, appointment or quote funnels and scoped AI triage workflows tailored to how ${industry.shortName} customers enquire.`,
    },
    {
      question: `Do you serve ${industry.shortName} businesses internationally?`,
      answer: `Yes. As a remote-first international technology studio, we deliver custom websites and digital systems for ${industry.shortName} teams across the USA, UK, Canada, Australia, UAE, Singapore, Europe, India and global markets.`,
    },
  ];

  const serviceJsonLd = buildServiceJsonLd({
    name: `${industry.name} Website & Digital Solutions`,
    description: `${industry.tagline} ${industry.summary}`,
    path: `/industries/${industry.slug}`,
    serviceTypes: industry.keyCapabilities,
    startingPrice: serverPricing.pricing.packages.businessLaunch,
    priceCurrency: serverPricing.pricing.currencyCode,
  });

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Industries", path: "/industries" },
    { name: industry.name, path: `/industries/${industry.slug}` },
  ]);

  const faqJsonLd = buildFaqJsonLd(industryFaqs);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#05070D] pt-28 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      {/* Subtle sector ambient aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,rgba(212,175,55,0.14),rgba(135,88,245,0.08)_48%,transparent_75%)]"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/industries"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#F5D58A] hover:text-[#00D9FF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All 12 Industries
        </Link>

        {/* Sector Hero Split: Editorial Copy + Dedicated Environment Frame */}
        <header className="mt-6 grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex rounded-full border border-[#D4AF37]/45 bg-[#D4AF37]/12 px-3.5 py-1 font-mono text-[11px] font-semibold tracking-[0.2em] text-[#FFD36A] uppercase">
              {industry.category}
            </span>
            <h1 className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] text-[#F5F7FF] sm:text-5xl">
              Digital Solutions for{" "}
              <span className="text-gradient-signature block">
                {industry.name}
              </span>
            </h1>
            <p className="mt-4 text-lg font-medium text-[#F5F7FF]/92">
              {industry.tagline}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#D8DEE8]/85 sm:text-base">
              {industry.summary}
            </p>

            <div className="mt-7 flex flex-wrap gap-3.5">
              <Link
                href={`/contact?package=${encodeURIComponent(
                  `${industry.name} Website Solution`
                )}`}
                className="btn-teranova-gradient gold-light-sweep inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
              >
                Discuss Your {industry.shortName} Project
                <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link
                href="/audit"
                className="btn-gold-glass inline-flex items-center rounded-full px-5 py-3 text-sm font-medium"
              >
                Get Free Website Audit
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <Interactive3DCard maxTilt={7} className="rounded-3xl">
              <div className="gold-hero-panel group overflow-hidden rounded-3xl p-2">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl">
                  <Image
                    src={`/images/industries/${industry.slug}.jpg`}
                    alt={`${industry.name} high-definition showcase`}
                    fill
                    priority
                    quality={92}
                    sizes="(max-width: 1024px) 92vw, 560px"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-[130%] skew-x-[-22deg] bg-gradient-to-r from-transparent via-[#FFF1C6]/30 to-transparent transition-transform duration-1000 ease-out group-hover:translate-x-[145%]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#05070D]/80 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-4 font-mono text-[10px] tracking-[0.2em] text-[#FFD36A] uppercase">
                    Sector Focus // {industry.shortName}
                  </div>
                </div>
              </div>
            </Interactive3DCard>
          </div>
        </header>

        {/* Challenges vs Solutions Cards */}
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          <section className="gold-glass-card rounded-3xl p-7">
            <h2 className="font-mono text-xs font-semibold tracking-[0.2em] text-[#F5D58A] uppercase">
              Typical Industry Bottlenecks
            </h2>
            <ul className="mt-5 space-y-3.5">
              {industry.challenges.map((ch) => (
                <li
                  key={ch}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[#D8DEE8]/85"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FFD36A]" />
                  <span>{ch}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="gold-hero-panel rounded-3xl p-7">
            <h2 className="font-mono text-xs font-semibold tracking-[0.2em] text-[#00D9FF] uppercase">
              How TeraNova Solves Them
            </h2>
            <ul className="mt-5 space-y-3.5">
              {industry.solutions.map((sol) => (
                <li
                  key={sol}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[#F5F7FF]/92"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D9FF]" />
                  <span>{sol}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Key Capabilities & Recommended Services */}
        <section className="gold-glass-card mt-10 rounded-3xl p-7">
          <h2 className="font-display text-2xl font-semibold text-[#F5F7FF]">
            Recommended Capabilities for {industry.name}
          </h2>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {industry.keyCapabilities.map((cap) => (
              <span
                key={cap}
                className="rounded-xl border border-[#D4AF37]/30 bg-[#05070D]/80 px-4 py-2 text-sm text-[#F5F7FF]"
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
                className="rounded-2xl border border-[#D4AF37]/25 bg-[#05070D]/80 p-5 transition-all hover:border-[#FFD36A]/65"
              >
                <div className="font-mono text-[10px] text-[#FFD36A]">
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
          <section className="gold-hero-panel mt-10 flex flex-col items-start justify-between gap-4 rounded-3xl p-7 sm:flex-row sm:items-center">
            <div>
              <span className="font-mono text-[10px] tracking-[0.2em] text-[#FFD36A] uppercase">
                {relatedConcept.conceptBadge}
              </span>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#F5F7FF]">
                Inspect Our {relatedConcept.name} Concept
              </h2>
              <p className="mt-1 text-sm text-[#D8DEE8]/82">
                {relatedConcept.tagline}
              </p>
            </div>
            <Link
              href={`/portfolio/${relatedConcept.slug}`}
              className="btn-teranova-gradient inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold"
            >
              View Concept Study
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </section>
        )}

        {/* Industry Pricing Guidance & FAQs */}
        <section className="gold-glass-card mt-10 rounded-3xl p-7">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#FFD36A] uppercase">
                Transparent Investment &amp; Answers
              </span>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#F5F7FF]">
                {industry.shortName} Website FAQs
              </h2>
            </div>
            <Link
              href="/tools/website-cost-estimator"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00D9FF] hover:underline"
            >
              Calculate {industry.shortName} Project Cost
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {industryFaqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-2xl border border-[#F5F7FF]/10 bg-[#05070D]/80 p-5"
              >
                <h3 className="font-display text-sm font-semibold text-white">
                  {faq.question}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#C5CEE0]">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Smooth Prev / Next Industry Sector Transitions */}
        <nav
          aria-label="Adjacent industries"
          className="mt-12 grid gap-4 border-t border-[#D4AF37]/20 pt-8 sm:grid-cols-2"
        >
          <Link
            href={`/industries/${prevIndustry.slug}`}
            className="gold-glass-card group flex items-center justify-between rounded-2xl p-5"
          >
            <div>
              <div className="font-mono text-[10px] text-[#D8DEE8]/70 uppercase">
                ← Previous Sector
              </div>
              <div className="mt-1 font-display text-base font-semibold text-[#F5F7FF] group-hover:text-[#FFD36A]">
                {prevIndustry.name}
              </div>
            </div>
            <ArrowLeft className="h-4 w-4 text-[#FFD36A] transition-transform group-hover:-translate-x-1" />
          </Link>

          <Link
            href={`/industries/${nextIndustry.slug}`}
            className="gold-glass-card group flex items-center justify-between rounded-2xl p-5 text-right sm:text-left"
          >
            <div>
              <div className="font-mono text-[10px] text-[#D8DEE8]/70 uppercase">
                Next Sector →
              </div>
              <div className="mt-1 font-display text-base font-semibold text-[#F5F7FF] group-hover:text-[#00D9FF]">
                {nextIndustry.name}
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[#00D9FF] transition-transform group-hover:translate-x-1" />
          </Link>
        </nav>
      </div>
    </div>
  );
}
