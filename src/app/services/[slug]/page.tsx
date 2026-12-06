import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CheckCircle2, Code2, Sparkles } from "lucide-react";
import { getServiceBySlug, servicesData } from "@/data/services";
import { getPortfolioBySlug } from "@/data/portfolio";
import { siteConfig } from "@/config/site";
import { resolveServerPricingContext } from "@/lib/geo-pricing.server";
import { formatRegionalMoney } from "@/lib/quotation";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildServiceJsonLd,
} from "@/lib/seo";

interface ServicePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return servicesData.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) return {};

  return {
    title: `${service.title} Services`,
    description: service.heroDescription,
    alternates: {
      canonical: `/services/${service.slug}`,
    },
    openGraph: {
      title: `${service.title} | ${siteConfig.brandName}`,
      description: service.summary,
      url: `${siteConfig.url}/services/${service.slug}`,
    },
  };
}

export default async function ServiceDetailPage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);
  if (!service) notFound();

  const relatedConcepts = service.relatedPortfolioSlugs
    .map((s) => getPortfolioBySlug(s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const serverPricing = await resolveServerPricingContext();
  const regionalLaunch = formatRegionalMoney(
    serverPricing.pricing.packages.businessLaunch,
    serverPricing.pricing,
    { includeCode: true }
  );

  const serviceJsonLd = buildServiceJsonLd({
    name: service.title,
    description: service.heroDescription,
    path: `/services/${service.slug}`,
    serviceTypes: service.deliverables,
    startingPrice: serverPricing.pricing.packages.businessLaunch,
    priceCurrency: serverPricing.pricing.currencyCode,
  });

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: service.title, path: `/services/${service.slug}` },
  ]);

  const faqJsonLd =
    service.faqs.length > 0 ? buildFaqJsonLd(service.faqs) : null;

  return (
    <div className="bg-hero-cosmos pt-32 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/services"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#A4AEC4] transition-colors hover:text-[#00D9FF]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Services
        </Link>

        {/* Hero Block */}
        <header className="mt-6 max-w-4xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#3478F6]/35 bg-[#3478F6]/12 px-3.5 py-1 font-mono text-[11px] tracking-[0.2em] text-[#00D9FF] uppercase">
            Service {service.number} {"//"} TeraNova Infotech
          </div>
          <h1 className="mt-5 font-display text-4xl font-semibold tracking-[-0.03em] text-[#F5F7FF] sm:text-5xl">
            {service.title}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-[#A4AEC4] sm:text-lg">
            {service.heroDescription}
          </p>

          <div className="mt-8 flex flex-wrap gap-3.5">
            <Link
              href={`/contact?intent=free-homepage-demo&service=${encodeURIComponent(
                service.title
              )}&country=${encodeURIComponent(serverPricing.pricing.countryName)}`}
              className="btn-teranova-gradient inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold"
            >
              Get Your Free Personalised Homepage Demo
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#081326] px-5 py-3.5 text-sm font-medium text-[#FFF1C6] hover:border-[#FFD36A]"
            >
              View {serverPricing.pricing.shortName} Pricing (From {regionalLaunch})
            </Link>
            <Link
              href="/tools/website-cost-estimator"
              className="inline-flex items-center gap-2 rounded-full border border-[#F5F7FF]/16 bg-[#0B1224] px-5 py-3.5 text-sm font-medium text-[#F5F7FF] hover:border-[#00D9FF]/45"
            >
              Estimate Project Cost
            </Link>
          </div>
        </header>

        {/* Structured Details Grid */}
        <div className="mt-14 grid gap-6 lg:grid-cols-12">
          <section className="glass-panel-elevated rounded-3xl p-7 lg:col-span-7">
            <div className="flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-[#00D9FF] uppercase">
              <Sparkles className="h-4 w-4" />
              Business Outcomes &amp; Deliverables
            </div>
            <h2 className="mt-3 font-display text-2xl font-semibold text-[#F5F7FF]">
              What This Capability Delivers
            </h2>
            <ul className="mt-5 space-y-3.5">
              {service.businessValue.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm leading-relaxed text-[#A4AEC4]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D9FF]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <h3 className="mt-8 font-mono text-xs tracking-[0.2em] text-[#F5F7FF] uppercase">
              Core Deliverables
            </h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {service.deliverables.map((del) => (
                <div
                  key={del}
                  className="rounded-xl border border-[#F5F7FF]/10 bg-[#05070D]/75 p-3.5 text-xs leading-relaxed text-[#F5F7FF]/90"
                >
                  {del}
                </div>
              ))}
            </div>
          </section>

          <aside className="space-y-6 lg:col-span-5">
            <div className="glass-panel rounded-3xl p-7">
              <div className="flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-[#7957FF] uppercase">
                <Code2 className="h-4 w-4" />
                Technical Approach
              </div>
              <ul className="mt-4 space-y-3">
                {service.technicalApproach.map((tech) => (
                  <li
                    key={tech}
                    className="flex items-start gap-2.5 text-sm text-[#A4AEC4]"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7957FF]" />
                    <span>{tech}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-panel rounded-3xl p-7">
              <h3 className="font-mono text-xs tracking-[0.2em] text-[#00D9FF] uppercase">
                Ideal Fit
              </h3>
              <ul className="mt-4 space-y-2.5">
                {service.idealFor.map((fit) => (
                  <li key={fit} className="text-sm text-[#F5F7FF]/90">
                    • {fit}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        {/* Related Studio Concepts */}
        {relatedConcepts.length > 0 && (
          <section className="mt-14">
            <h2 className="font-display text-2xl font-semibold text-[#F5F7FF]">
              Related Studio Concepts
            </h2>
            <p className="mt-1 text-xs text-[#A4AEC4]">
              Original concept case studies demonstrating visual and technical
              direction.
            </p>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {relatedConcepts.map((concept) => (
                <Link
                  key={concept.slug}
                  href={`/portfolio/${concept.slug}`}
                  className="glass-panel group rounded-2xl p-6 transition-colors hover:border-[#00D9FF]/45"
                >
                  <span className="font-mono text-[10px] tracking-[0.18em] text-[#7957FF] uppercase">
                    {concept.conceptBadge}
                  </span>
                  <h3 className="mt-2 font-display text-xl font-semibold text-[#F5F7FF] group-hover:text-[#00D9FF]">
                    {concept.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#A4AEC4]">
                    {concept.tagline}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* FAQs */}
        {service.faqs.length > 0 && (
          <section className="mt-14 rounded-3xl border border-[#F5F7FF]/10 bg-[#080E1E]/85 p-7 sm:p-9">
            <h2 className="font-display text-2xl font-semibold text-[#F5F7FF]">
              Frequently Asked Questions
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {service.faqs.map((faq) => (
                <div key={faq.question}>
                  <h3 className="font-display text-base font-semibold text-[#F5F7FF]">
                    {faq.question}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A4AEC4]">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
