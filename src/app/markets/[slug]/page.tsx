import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Globe2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { ContactEnquiryForm } from "@/components/forms/ContactEnquiryForm";
import { Interactive3DCard } from "@/components/ui/Interactive3DCard";
import { getWhatsAppUrl, siteConfig } from "@/config/site";
import { getMarketBySlug, globalMarkets } from "@/data/markets";
import { getCountryPricingByIso } from "@/config/pricing-engine";
import { getLocalizedPackages } from "@/lib/quotation";
import { getServiceBySlug, servicesData } from "@/data/services";
import { getIndustryBySlug } from "@/data/industries";
import { portfolioProjects } from "@/data/portfolio";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildMarketHreflangMap,
  buildServiceJsonLd,
} from "@/lib/seo";
import { cn } from "@/lib/utils";

interface MarketPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return globalMarkets.map((market) => ({ slug: market.slug }));
}

export async function generateMetadata({
  params,
}: MarketPageProps): Promise<Metadata> {
  const { slug } = await params;
  const market = getMarketBySlug(slug);
  if (!market) return {};

  const canonicalPath = `/markets/${market.slug}`;
  return {
    title: market.seoTitle,
    description: market.seoDescription,
    alternates: {
      canonical: canonicalPath,
      languages: buildMarketHreflangMap(),
    },
    openGraph: {
      type: "website",
      locale: market.hreflang.replace("-", "_"),
      url: `${siteConfig.url}${canonicalPath}`,
      siteName: siteConfig.brandName,
      title: `${market.seoTitle} | ${siteConfig.brandName}`,
      description: market.seoDescription,
      images: [
        {
          url: "/images/brand/teranova-og.jpg",
          width: 1200,
          height: 630,
          alt: `${siteConfig.brandName} — ${market.name} remote digital technology studio`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${market.seoTitle} | ${siteConfig.brandName}`,
      description: market.seoDescription,
      images: ["/images/brand/teranova-og.jpg"],
    },
  };
}

export default async function MarketLandingPage({ params }: MarketPageProps) {
  const { slug } = await params;
  const market = getMarketBySlug(slug);
  if (!market) notFound();

  const whatsappHref = getWhatsAppUrl(market.whatsappPrefill);
  const mailHref = `mailto:${siteConfig.contactEmail}?subject=${encodeURIComponent(
    `${market.name} Project Enquiry — TeraNova Infotech`
  )}`;

  const linkedServices = market.recommendedServiceSlugs
    .map((s) => getServiceBySlug(s))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const linkedIndustries = market.recommendedIndustrySlugs
    .map((s) => getIndustryBySlug(s))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const marketPricing = getCountryPricingByIso(market.countryCode);
  const localizedPackages = getLocalizedPackages(marketPricing);

  // Accurate Service + BreadcrumbList + FAQPage schema with native market currency (no fake local office)
  const serviceJsonLd = buildServiceJsonLd({
    name: `${siteConfig.brandName} — ${market.name} Web, 3D & AI Engineering`,
    description: market.seoDescription,
    path: `/markets/${market.slug}`,
    serviceTypes: market.topServices,
    areaServedCountries: [market.name],
    startingPrice: marketPricing.packages.businessLaunch,
    priceCurrency: marketPricing.currencyCode,
  });

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "International Markets", path: "/markets" },
    { name: market.name, path: `/markets/${market.slug}` },
  ]);

  const faqJsonLd = buildFaqJsonLd(market.faqs);

  return (
    <div className="relative overflow-hidden bg-[#05070D] pt-28 pb-24 lg:pt-32">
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

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_42%_at_22%_12%,rgba(0,217,255,0.14),transparent_68%),radial-gradient(ellipse_55%_40%_at_80%_18%,rgba(212,175,55,0.14),transparent_68%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Visible Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-2 text-xs text-[#A4AEC4]">
          <Link href="/" className="hover:text-[#FFD36A]">
            Home
          </Link>
          <span>/</span>
          <Link href="/markets" className="hover:text-[#FFD36A]">
            International Markets
          </Link>
          <span>/</span>
          <span className="text-[#FFF1C6]">{market.name}</span>
        </nav>

        {/* Visible International Market Selector Bar */}
        <div className="mb-8 flex flex-wrap items-center gap-2">
          <Link
            href="/markets"
            className="mr-1 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#FFD36A] uppercase hover:text-white"
          >
            All Markets:
          </Link>
          {globalMarkets.map((item) => {
            const active = item.slug === market.slug;
            return (
              <Link
                key={item.slug}
                href={`/markets/${item.slug}`}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all",
                  active
                    ? "border-[#FFD36A] bg-[#D4AF37]/20 text-[#FFF1C6] shadow-[0_0_20px_-6px_rgba(255,211,106,0.6)]"
                    : "border-[#F5F7FF]/14 bg-[#081326]/70 text-[#A4AEC4] hover:border-[#FFD36A]/45 hover:text-[#F5F7FF]"
                )}
              >
                {item.priorityTier === "Priority Market" && (
                  <span className="h-1.5 w-1.5 rounded-full bg-[#00D9FF]" />
                )}
                {item.shortLabel}
              </Link>
            );
          })}
        </div>

        {/* Hero + Direct Conversion Grid */}
        <div className="grid items-start gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-[#081326]/85 px-4 py-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#FFD36A]" />
              <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#FFF1C6] uppercase">
                Remote-First Studio · Serving {market.name} ({market.timezone})
              </span>
            </div>

            <h1 className="mt-5 font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl lg:leading-[1.08]">
              {market.heroHeadline}
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#D8DEE8]/92">
              {market.leadHook}
            </p>

            {/* Primary Written & Direct Enquiry CTAs */}
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/audit"
                className="btn-teranova-gradient inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold"
              >
                Get Free Website Audit
                <ArrowRight className="h-4 w-4" />
              </Link>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold-glass inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-medium text-[#FFF1C6]"
              >
                <MessageCircle className="h-4 w-4 text-[#25D366]" />
                WhatsApp Studio
              </a>

              <a
                href={mailHref}
                className="inline-flex items-center gap-2 rounded-full border border-[#F5F7FF]/20 bg-[#081326]/80 px-5 py-3.5 text-sm font-medium text-[#F5F7FF] transition-colors hover:border-[#00D9FF]/60"
              >
                <Mail className="h-4 w-4 text-[#00D9FF]" />
                Email Brief
              </a>

              <a
                href={siteConfig.contactPhoneHref}
                className="inline-flex items-center gap-2 rounded-full border border-[#F5F7FF]/15 bg-[#050814]/80 px-4 py-3.5 text-xs font-medium text-[#A4AEC4] hover:border-[#FFD36A]/50 hover:text-white"
              >
                <Phone className="h-3.5 w-3.5 text-[#FFD36A]" />
                {siteConfig.contactPhone}
              </a>
            </div>

            {/* Timezone & Regional Readiness Cards */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="gold-glass-card rounded-2xl p-4">
                <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-[#FFD36A] uppercase">
                  <Clock className="h-3.5 w-3.5" />
                  Time-Zone Compatibility
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#E2E8F8]">
                  {market.overlapWindow}
                </p>
              </div>

              <div className="gold-glass-card rounded-2xl p-4">
                <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-[#00D9FF] uppercase">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Regional Standards &amp; Billing
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#E2E8F8]">
                  {market.complianceNote}
                </p>
              </div>
            </div>

            {/* Market-Specific Commercial Problems We Solve */}
            <div className="mt-6 rounded-2xl border border-[#D4AF37]/25 bg-[#081326]/75 p-5">
              <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.16em] text-[#FFD36A] uppercase">
                <AlertTriangle className="h-3.5 w-3.5" />
                Challenges We Solve for {market.name} Teams
              </div>
              <ul className="mt-3 space-y-2.5">
                {market.businessProblems.map((problem) => (
                  <li
                    key={problem}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-[#E2E8F8]"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00D9FF]" />
                    <span>{problem}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Cities Served Remotely */}
            <div className="mt-6 rounded-2xl border border-[#F5F7FF]/12 bg-[#081326]/65 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-white">
                  <MapPin className="h-4 w-4 text-[#FFD36A]" />
                  Remote Delivery Coverage Across {market.name}
                </div>
                <span className="font-mono text-[10px] text-[#A4AEC4]">
                  Remote-first studio · No physical local office claimed
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {market.keyCities.map((city) => (
                  <span
                    key={city}
                    className="rounded-lg border border-[#D4AF37]/25 bg-[#05070D]/80 px-3 py-1 text-xs text-[#E2E8F8]"
                  >
                    {city}
                  </span>
                ))}
              </div>
              <p className="mt-3 text-xs text-[#A4AEC4]">
                {market.currencyHint}. Focus sectors: {market.focus}
              </p>
            </div>
          </div>

          {/* Right: Pre-Localized Written Project Enquiry Form */}
          <div className="lg:col-span-5">
            <div className="gold-hero-panel gold-star-flare rounded-3xl p-1">
              <div className="px-5 pt-5 pb-1 sm:px-6">
                <div className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#00D9FF] uppercase">
                  Written {market.shortLabel} Project Desk
                </div>
                <h2 className="mt-1 font-display text-2xl font-bold text-white">
                  Request Your{" "}
                  <span className="text-gradient-signature">
                    {market.shortLabel} Quote
                  </span>
                </h2>
                <p className="mt-1 text-xs text-[#C5CEE0]">
                  Start with a free personalised homepage concept, followed by a
                  written fixed-scope quotation in {marketPricing.currencyCode}.
                </p>
              </div>
              <ContactEnquiryForm initialCountry={market.name} compact />
            </div>
          </div>
        </div>

        {/* High-Demand Services for This Market */}
        <section className="mt-20 border-t border-[#D4AF37]/20 pt-16">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-semibold tracking-[0.22em] text-[#FFD36A] uppercase">
                Tailored for {market.name}
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                Most Requested Engineering Capabilities
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#00D9FF] hover:underline"
            >
              Explore All 10 Services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {market.topServices.map((serviceName, idx) => {
              const linked =
                linkedServices[idx] ?? servicesData[idx] ?? servicesData[0];
              return (
                <Interactive3DCard key={serviceName} maxTilt={6} className="rounded-2xl">
                  <Link
                    href={`/services/${linked.slug}`}
                    className="gold-glass-card flex h-full flex-col justify-between rounded-2xl p-5"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-[#FFD36A]">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span className="font-mono text-[10px] tracking-[0.18em] uppercase">
                          0{idx + 1} · {market.shortLabel} Focus
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-lg font-semibold text-white">
                        {serviceName}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#A4AEC4]">
                        {linked.heroDescription}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#00D9FF]">
                      View Deliverables <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                </Interactive3DCard>
              );
            })}
          </div>
        </section>

        {/* Industry Opportunities & Portfolio Concepts */}
        <section className="mt-20 border-t border-[#D4AF37]/20 pt-16">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="font-mono text-xs font-semibold tracking-[0.22em] text-[#00D9FF] uppercase">
                High-Demand {market.shortLabel} Sectors
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-white">
                Industry-Specific Solutions
              </h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {linkedIndustries.map((ind) => (
                  <Link
                    key={ind.slug}
                    href={`/industries/${ind.slug}`}
                    className="gold-glass-card group rounded-2xl p-4 transition-colors hover:border-[#FFD36A]/70"
                  >
                    <div className="font-mono text-[10px] text-[#FFD36A] uppercase">
                      {ind.category}
                    </div>
                    <div className="mt-1 font-display text-sm font-bold text-white group-hover:text-[#00D9FF]">
                      {ind.name}
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-[#A4AEC4]">
                      {ind.tagline}
                    </p>
                  </Link>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <span className="font-mono text-xs font-semibold tracking-[0.22em] text-[#FFD36A] uppercase">
                Original Studio Demonstrations
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-white">
                Interactive Portfolio Concepts
              </h2>
              <div className="mt-5 space-y-3">
                {portfolioProjects.slice(0, 3).map((project) => (
                  <Link
                    key={project.slug}
                    href={`/portfolio/${project.slug}`}
                    className="gold-glass-card group flex items-center justify-between gap-4 rounded-2xl p-4 transition-colors hover:border-[#00D9FF]/65"
                  >
                    <div>
                      <div className="font-mono text-[10px] text-[#00D9FF] uppercase">
                        {project.conceptBadge} · {project.industry}
                      </div>
                      <div className="mt-1 font-display text-sm font-bold text-white group-hover:text-[#FFF1C6]">
                        {project.name}
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#FFD36A]" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Country-Specific Regional Pricing Snapshot */}
        <section className="mt-20 border-t border-[#D4AF37]/20 pt-16">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-semibold tracking-[0.22em] text-[#00D9FF] uppercase">
                {marketPricing.flag} {market.name} Regional Pricing ({marketPricing.currencyCode})
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                Clear {marketPricing.currencyCode} Packages for {market.name} Clients
              </h2>
              <p className="mt-1 text-xs text-[#A4AEC4]">
                {marketPricing.taxDisplay.shortLabel} · Zero upfront payment for your personalised homepage concept.
              </p>
            </div>
            <Link
              href="/tools/website-cost-estimator"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#FFD36A] hover:underline"
            >
              Use Interactive Website Cost Estimator
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {localizedPackages.map((tier) => (
              <div
                key={tier.id}
                className={cn(
                  "flex flex-col justify-between rounded-2xl border p-6",
                  tier.highlighted
                    ? "border-[#FFD36A]/65 bg-gradient-to-b from-[#D4AF37]/14 via-[#0B1224]/92 to-[#05070D]"
                    : "border-[#F5F7FF]/12 bg-[#081326]/70"
                )}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-white">
                      {tier.name}
                    </h3>
                    {tier.badge && (
                      <span className="rounded-full bg-[#FFD36A]/18 px-2.5 py-0.5 font-mono text-[10px] text-[#FFD36A]">
                        Popular
                      </span>
                    )}
                  </div>
                  <div className="mt-2 font-display text-2xl font-bold text-[#00D9FF]">
                    {tier.formattedPrice}
                  </div>
                  <div className="mt-1 font-mono text-[10.5px] text-[#A4AEC4]">
                    50% kickoff after approval: {tier.formattedDeposit50}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#A4AEC4]">
                    {tier.tagline}
                  </p>
                  <ul className="mt-4 space-y-2 text-xs text-[#E2E8F8]">
                    {tier.features.slice(0, 4).map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFD36A]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-col gap-2">
                  <Link
                    href={`/contact?intent=free-homepage-demo&package=${encodeURIComponent(
                      `${tier.name} (${tier.formattedPrice})`
                    )}&country=${encodeURIComponent(market.name)}`}
                    className="btn-teranova-gradient inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-center text-xs font-semibold"
                  >
                    {tier.ctaLabel}
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Localized FAQs */}
        <section className="mt-20 border-t border-[#D4AF37]/20 pt-16">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.22em] text-[#FFD36A] uppercase">
            <Globe2 className="h-4 w-4" />
            {market.name} Client FAQs
          </div>
          <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
            Common Questions from {market.name} Teams
          </h2>

          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {market.faqs.map((faq) => (
              <div
                key={faq.question}
                className="gold-glass-card rounded-2xl p-5"
              >
                <h3 className="font-display text-base font-semibold text-white">
                  {faq.question}
                </h3>
                <p className="mt-2.5 text-xs leading-relaxed text-[#D8DEE8]/85">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
