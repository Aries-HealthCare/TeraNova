import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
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
import {
  getMarketBySlug,
  globalMarkets,
  pricingTiers,
} from "@/data/site-content";
import { servicesData } from "@/data/services";
import { cn } from "@/lib/utils";

interface MarketPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return globalMarkets.map((market) => ({ slug: market.slug }));
}

function buildHreflangMap(): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const market of globalMarkets) {
    languages[market.hreflang] = `${siteConfig.url}/markets/${market.slug}`;
  }
  languages["x-default"] = `${siteConfig.url}/markets/uk`;
  return languages;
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
    keywords: market.keywords,
    alternates: {
      canonical: canonicalPath,
      languages: buildHreflangMap(),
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
          alt: `${siteConfig.brandName} — ${market.name} digital technology studio`,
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

  const professionalServiceJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: `${siteConfig.brandName} — ${market.name}`,
    url: `${siteConfig.url}/markets/${market.slug}`,
    description: market.seoDescription,
    telephone: siteConfig.contactPhone,
    email: siteConfig.contactEmail,
    priceRange: "$999 - $10,000+ USD",
    areaServed: {
      "@type": "Country",
      name: market.name,
    },
    serviceType: market.topServices,
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: siteConfig.contactPhone,
        email: siteConfig.contactEmail,
        contactType: "sales",
        areaServed: market.countryCode,
        availableLanguage: ["English"],
      },
    ],
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: market.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <div className="relative overflow-hidden bg-[#05070D] pt-28 pb-24 lg:pt-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(professionalServiceJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd),
        }}
      />

      {/* Ambient Atmospheric Radiance */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_42%_at_22%_12%,rgba(0,217,255,0.14),transparent_68%),radial-gradient(ellipse_55%_40%_at_80%_18%,rgba(212,175,55,0.14),transparent_68%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Market Switcher Bar (UK -> USA -> Canada First) */}
        <div className="mb-8 flex flex-wrap items-center gap-2">
          <span className="mr-1 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#FFD36A] uppercase">
            Markets:
          </span>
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
                {market.priorityTier} · {market.name} ({market.timezone})
              </span>
            </div>

            <h1 className="mt-5 font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-5xl lg:leading-[1.08]">
              {market.heroHeadline}
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#D8DEE8]/92">
              {market.leadHook}
            </p>

            {/* Instant 3-Channel Direct Lead CTAs */}
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-teranova-gradient inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp {siteConfig.whatsappNumber}
              </a>

              <a
                href={siteConfig.contactPhoneHref}
                className="btn-gold-glass inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-medium text-[#FFF1C6]"
              >
                <Phone className="h-4 w-4 text-[#FFD36A]" />
                Call {siteConfig.contactPhone}
              </a>

              <a
                href={mailHref}
                className="inline-flex items-center gap-2 rounded-full border border-[#F5F7FF]/20 bg-[#081326]/80 px-5 py-3.5 text-sm font-medium text-[#F5F7FF] transition-colors hover:border-[#00D9FF]/60"
              >
                <Mail className="h-4 w-4 text-[#00D9FF]" />
                {siteConfig.contactEmail}
              </a>
            </div>

            {/* Key Regional Readiness Cards */}
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="gold-glass-card rounded-2xl p-4">
                <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-[#FFD36A] uppercase">
                  <Clock className="h-3.5 w-3.5" />
                  Timezone Overlap
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#E2E8F8]">
                  {market.overlapWindow}
                </p>
              </div>

              <div className="gold-glass-card rounded-2xl p-4">
                <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-[#00D9FF] uppercase">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Regional Standards
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#E2E8F8]">
                  {market.complianceNote}
                </p>
              </div>
            </div>

            {/* Cities Served Remotely */}
            <div className="mt-6 rounded-2xl border border-[#F5F7FF]/12 bg-[#081326]/65 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-white">
                  <MapPin className="h-4 w-4 text-[#FFD36A]" />
                  Remote Delivery Coverage Across {market.name}
                </div>
                <span className="font-mono text-[10px] text-[#A4AEC4]">
                  Remote-first studio · No local office overhead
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

          {/* Right: Pre-Localized Lead Form */}
          <div className="lg:col-span-5">
            <div className="gold-hero-panel gold-star-flare rounded-3xl p-1">
              <div className="px-5 pt-5 pb-1 sm:px-6">
                <div className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#00D9FF] uppercase">
                  Direct {market.shortLabel} Project Desk
                </div>
                <h2 className="mt-1 font-display text-2xl font-bold text-white">
                  Request Your{" "}
                  <span className="text-gradient-signature">
                    {market.shortLabel} Quote
                  </span>
                </h2>
                <p className="mt-1 text-xs text-[#C5CEE0]">
                  Get a structured scope, timeline and fixed USD quotation — or
                  dispatch straight to WhatsApp ({siteConfig.whatsappNumber}).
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
              const linked = servicesData[idx] ?? servicesData[0];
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

        {/* Transparent USD Pricing Snapshot */}
        <section className="mt-20 border-t border-[#D4AF37]/20 pt-16">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-semibold tracking-[0.22em] text-[#00D9FF] uppercase">
                Transparent Fixed Pricing
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                Clear Packages for {market.name} Clients
              </h2>
            </div>
            <Link
              href="/audit"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#FFD36A] hover:underline"
            >
              Or Request a Free Written Website Audit
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {pricingTiers.map((tier) => (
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
                    {tier.priceLabel}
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
                    href={`/contact?package=${encodeURIComponent(
                      `${tier.name} (${tier.priceLabel})`
                    )}&country=${encodeURIComponent(market.name)}`}
                    className="btn-teranova-gradient inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold"
                  >
                    {tier.ctaLabel}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <a
                    href={getWhatsAppUrl(
                      `Hi TeraNova Infotech, I am based in ${market.name} and interested in ${tier.name} (${tier.priceLabel}).`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#F5F7FF]/15 py-2 text-xs text-[#E2E8F8] hover:border-[#25D366]/60 hover:text-white"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" />
                    Ask on WhatsApp
                  </a>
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
