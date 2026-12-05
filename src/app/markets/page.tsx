import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Clock, Globe2, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { siteConfig } from "@/config/site";
import { globalMarkets, secondaryMarketsCoverage } from "@/data/markets";
import {
  buildBreadcrumbJsonLd,
  buildMarketHreflangMap,
  buildServiceJsonLd,
} from "@/lib/seo";

export const metadata: Metadata = {
  title: "International Markets — Remote Website, 3D Web & AI Studio Worldwide",
  description:
    "Explore TeraNova Infotech's international remote delivery across the United States, United Kingdom, Canada, Australia, UAE, Singapore, New Zealand, Ireland, Switzerland, Netherlands, Germany, Saudi Arabia and global markets.",
  alternates: {
    canonical: "/markets",
    languages: buildMarketHreflangMap(),
  },
  openGraph: {
    title: `International Markets | ${siteConfig.brandName}`,
    description:
      "Remote-first website development, cinematic 3D web experiences, full-stack software and AI automation serving international businesses worldwide.",
    url: `${siteConfig.url}/markets`,
  },
};

export default function GlobalMarketsDirectoryPage() {
  const priorityMarkets = globalMarkets.filter((m) => m.priorityTier === "Priority Market");
  const hubMarkets = globalMarkets.filter((m) => m.priorityTier !== "Priority Market");
  const secondaryOnly = secondaryMarketsCoverage.filter((m) => m.tier === "Secondary Market");
  const additionalOnly = secondaryMarketsCoverage.filter((m) => m.tier === "Additional Market");

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "International Markets", path: "/markets" },
  ]);

  const serviceJsonLd = buildServiceJsonLd({
    name: "International Website Development, 3D Web & AI Automation",
    description:
      "Remote-first international web engineering, cinematic Three.js/Next.js experiences, custom software and AI workflow automation delivered globally.",
    path: "/markets",
    serviceTypes: [
      "Website Development",
      "3D Interactive Websites",
      "Full-Stack Web Applications",
      "AI Solutions & Business Automation",
    ],
    startingPriceUsd: 999,
  });

  return (
    <div className="relative overflow-hidden bg-[#05070D] pt-28 pb-24 lg:pt-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(ellipse_68%_48%_at_30%_0%,rgba(0,217,255,0.14),transparent_68%),radial-gradient(ellipse_55%_42%_at_76%_10%,rgba(212,175,55,0.14),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Visible Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-[#A4AEC4]">
          <Link href="/" className="hover:text-[#FFD36A]">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#FFF1C6]">International Markets</span>
        </nav>

        {/* Hero */}
        <header className="max-w-4xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-[#081326]/85 px-4 py-1.5">
            <Globe2 className="h-3.5 w-3.5 text-[#00D9FF]" />
            <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#FFF1C6] uppercase">
              Global Remote-First Delivery Directory
            </span>
          </div>
          <h1 className="mt-5 font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-5xl lg:text-6xl">
            International Digital Engineering —{" "}
            <span className="text-gradient-signature">Zero Local Agency Bloat.</span>
          </h1>
          <p className="mt-5 max-w-3xl text-base leading-relaxed text-[#D8DEE8]/90 sm:text-lg">
            TeraNova Infotech operates as a transparent, remote-first technology
            studio. We do not maintain fictional satellite offices — instead, we
            deliver senior Next.js, cinematic 3D WebGL, full-stack software and AI
            automation directly to clients across North America, Europe, the Middle
            East and Asia-Pacific with fixed USD milestones and structured written
            communication.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/tools/website-cost-estimator"
              className="btn-teranova-gradient inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
            >
              Estimate Your Project Cost
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/audit"
              className="btn-gold-glass inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium text-[#FFF1C6]"
            >
              Request Free Website Audit
            </Link>
          </div>
        </header>

        {/* 12 Priority Country Landing Pages */}
        <section className="mt-16">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-semibold tracking-[0.22em] text-[#FFD36A] uppercase">
                12 Priority International Markets
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                Dedicated Country Delivery Guides &amp; Localized Scopes
              </h2>
            </div>
            <span className="font-mono text-[11px] text-[#00D9FF]">
              Fixed USD Billing · Written-First Collaboration
            </span>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[...priorityMarkets, ...hubMarkets].map((market) => (
              <Link
                key={market.slug}
                href={`/markets/${market.slug}`}
                className="gold-glass-card group flex flex-col justify-between rounded-2xl p-6 transition-all hover:-translate-y-1 hover:border-[#FFD36A]/75"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#FFD36A] uppercase">
                      <Sparkles className="h-3 w-3" />
                      {market.countryCode} · {market.hreflang}
                    </span>
                    <span className="font-mono text-[10px] text-[#A4AEC4]">
                      {market.currencyCode} / USD
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-xl font-bold text-white group-hover:text-[#FFF1C6]">
                    {market.name}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#D8DEE8]/85">
                    {market.focus}
                  </p>

                  <div className="mt-4 space-y-1.5 text-[11px] text-[#A4AEC4]">
                    <div className="flex items-start gap-2">
                      <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00D9FF]" />
                      <span>{market.timezone}</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFD36A]" />
                      <span className="line-clamp-1">
                        {market.keyCities.slice(0, 5).join(", ")}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#D4AF37]/20 pt-4 text-xs font-semibold text-[#00D9FF]">
                  <span>View {market.shortLabel} Guide &amp; FAQs</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Secondary & Additional Markets Served Remotely */}
        <section className="mt-20 border-t border-[#D4AF37]/20 pt-16">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-xs font-semibold tracking-[0.22em] text-[#00D9FF] uppercase">
                Extended Global Remote Coverage
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                Secondary &amp; Additional International Markets We Serve
              </h2>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs text-[#A4AEC4]">
              <ShieldCheck className="h-4 w-4 text-[#FFD36A]" />
              English-language written delivery · Fixed USD contracts
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="gold-glass-card rounded-3xl p-6">
              <h3 className="font-display text-lg font-bold text-white">
                Secondary European, GCC &amp; East Asian Markets ({secondaryOnly.length})
              </h3>
              <p className="mt-1 text-xs text-[#A4AEC4]">
                Dedicated landing pages are published only when research confirms
                distinct local search demand. Teams in all markets below are fully
                supported via our global project desk.
              </p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {secondaryOnly.map((item) => (
                  <Link
                    key={item.countryCode}
                    href={`/contact?country=${encodeURIComponent(item.name)}`}
                    className="rounded-xl border border-[#F5F7FF]/10 bg-[#050814]/80 px-3.5 py-2.5 transition-colors hover:border-[#FFD36A]/55"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-white">
                      <span>{item.name}</span>
                      <span className="font-mono text-[10px] text-[#00D9FF]">
                        {item.region}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-1 text-[11px] text-[#A4AEC4]">
                      {item.primaryFocus}
                    </p>
                  </Link>
                ))}
              </div>
            </div>

            <div className="gold-glass-card rounded-3xl p-6">
              <h3 className="font-display text-lg font-bold text-white">
                Additional Global Markets ({additionalOnly.length})
              </h3>
              <p className="mt-1 text-xs text-[#A4AEC4]">
                International remote delivery available anywhere standard USD wire,
                Stripe or international invoice settlement is supported.
              </p>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {additionalOnly.map((item) => (
                  <Link
                    key={item.countryCode}
                    href={`/contact?country=${encodeURIComponent(item.name)}`}
                    className="rounded-xl border border-[#F5F7FF]/10 bg-[#050814]/80 px-3.5 py-2.5 transition-colors hover:border-[#00D9FF]/55"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-white">
                      <span>{item.name}</span>
                      <span className="font-mono text-[10px] text-[#FFD36A]">
                        {item.region}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-1 text-[11px] text-[#A4AEC4]">
                      {item.primaryFocus}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Cross-Cluster Internal Links */}
        <section className="gold-hero-panel mt-16 rounded-3xl p-7 sm:p-9">
          <div className="grid items-center gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <span className="font-mono text-xs font-semibold tracking-[0.2em] text-[#FFD36A] uppercase">
                Next Step
              </span>
              <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                Planning an International Website, 3D Platform or AI Build?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#D8DEE8]/88">
                Explore transparent USD packages, read our regional cost guides in
                Insights, or use our free estimator before requesting a written scope.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <Link
                href="/insights"
                className="btn-gold-glass rounded-full px-5 py-2.5 text-xs font-semibold text-[#FFF1C6]"
              >
                Read Cost Guides
              </Link>
              <Link
                href="/contact"
                className="btn-teranova-gradient rounded-full px-5 py-2.5 text-xs font-semibold"
              >
                Request Written Quote
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
