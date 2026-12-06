import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Globe2, ShieldCheck, Wrench } from "lucide-react";
import { siteConfig } from "@/config/site";
import { globalMarkets } from "@/data/markets";
import { servicesData } from "@/data/services";
import { industriesData } from "@/data/industries";
import { portfolioProjects } from "@/data/portfolio";
import { insightArticles } from "@/data/insights";
import { freeToolsData } from "@/data/tools";
import { getBackendDeliveryStatus } from "@/lib/lead-delivery";
import {
  getEnabledRazorpayCurrencies,
  getRazorpayCredentials,
} from "@/lib/razorpay";
import {
  COUNTRY_PRICING_MATRIX,
  PRICING_EFFECTIVE_DATE,
} from "@/config/pricing-engine";
import { getSecurityReadinessSummary } from "@/lib/security-config.server";

export const metadata: Metadata = {
  title: "Internal SEO & Organic Growth Readiness Dashboard",
  description:
    "Internal noindex architecture status and search integration dashboard for TeraNova Infotech.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function InternalSeoDashboardPage() {
  const leadBackend = getBackendDeliveryStatus();
  const razorpayStatus = getRazorpayCredentials();
  const securitySummary = getSecurityReadinessSummary();
  const hasGa4 = Boolean(
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() ||
      process.env.NEXT_PUBLIC_GTM_ID?.trim()
  );
  const hasGsc = Boolean(process.env.NEXT_PUBLIC_GSC_VERIFICATION?.trim());
  const hasBing = Boolean(process.env.NEXT_PUBLIC_BING_VERIFICATION?.trim());
  const hasClarity = Boolean(process.env.NEXT_PUBLIC_CLARITY_ID?.trim());
  const hasCustomDomain = !siteConfig.url.includes("vercel.app");

  const indexableCount =
    15 +
    globalMarkets.length +
    servicesData.length +
    industriesData.length +
    portfolioProjects.length +
    insightArticles.length +
    freeToolsData.length;

  const integrations = [
    {
      name: "Permanent Custom HTTPS Domain (`NEXT_PUBLIC_SITE_URL`)",
      connected: hasCustomDomain,
      detail: hasCustomDomain
        ? siteConfig.url
        : `Currently using temporary ${siteConfig.url} — connect permanent brand domain.`,
    },
    {
      name: "Google Search Console Verification (`NEXT_PUBLIC_GSC_VERIFICATION`)",
      connected: hasGsc,
      detail: hasGsc
        ? "Meta verification configured."
        : "Not connected yet — add verification token in Vercel environment variables.",
    },
    {
      name: "Google Analytics 4 / Google Tag Manager (`NEXT_PUBLIC_GTM_ID` / `NEXT_PUBLIC_GA_MEASUREMENT_ID`)",
      connected: hasGa4,
      detail: hasGa4
        ? `Consent Mode v2 enabled (${process.env.NEXT_PUBLIC_GTM_ID?.trim() || process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim()}).`
        : "Not connected yet — add GTM-XXXX or G-XXXXXXXXXX ID to activate Consent Mode v2 tracking.",
    },
    {
      name: "Bing Webmaster Tools (`NEXT_PUBLIC_BING_VERIFICATION`)",
      connected: hasBing,
      detail: hasBing
        ? "Bing verification configured."
        : "Not connected yet — verify domain and submit sitemap in Bing Webmaster Tools.",
    },
    {
      name: "Microsoft Clarity (`NEXT_PUBLIC_CLARITY_ID`)",
      connected: hasClarity,
      detail: hasClarity
        ? "Consent-gated Clarity telemetry enabled."
        : "Optional — add Clarity project ID if UX heatmaps are approved.",
    },
    {
      name: "Lead Delivery Backend (`RESEND_API_KEY` / `SMTP_*` / `LEAD_STORAGE_MODE`)",
      connected: leadBackend.isConfigured,
      detail: leadBackend.isConfigured
        ? `Active channels: ${leadBackend.configuredChannels.join(", ")}`
        : "Not configured on this host — set Resend, SMTP, or webhook/file env vars to log leads.",
    },
    {
      name: "Razorpay Payment Collection (`RAZORPAY_KEY_ID` + `RAZORPAY_KEY_SECRET`)",
      connected: razorpayStatus.configured,
      detail: razorpayStatus.configured
        ? `Active on /pay (${razorpayStatus.keyId.startsWith("rzp_live_") ? "Live Mode" : "Test Mode"} · Enabled currencies: ${getEnabledRazorpayCurrencies().join(", ")}).`
        : "Not configured yet — add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Vercel Environment Variables.",
    },
    {
      name: "Country-Specific Pricing Engine (`pricing-engine.ts` + `proxy.ts`)",
      connected: true,
      detail: `${COUNTRY_PRICING_MATRIX.length} independently researched countries + International Fallback active (Effective ${PRICING_EFFECTIVE_DATE}; max founder discount 15% with profitability floors).`,
    },
    {
      name: "Quotation & Payment Security Gate (`DATABASE_URL` + Dedicated Signing + RBAC)",
      connected: securitySummary.livePaymentReady,
      detail: securitySummary.livePaymentReady
        ? "All production security gates verified (PostgreSQL persistence, dedicated signing secret, RBAC auth, Razorpay + Webhook)."
        : `Fail-closed blockers (${securitySummary.blockers.length}): ${securitySummary.blockers.join(" ")}`,
    },
  ];

  const liveMetricsPlaceholders = [
    "Organic Impressions & Clicks (Google Search Console)",
    "Average Search Position & CTR by Country (GSC)",
    "Indexed Page Coverage & Crawl Errors (GSC / Bing)",
    "Country-Wise, Service-Wise & Industry-Wise Enquiries (Lead CRM / Webhook)",
    "Qualified Leads, Proposals, Won Sales & Organic Revenue Attribution (CRM)",
    "Real-User Core Web Vitals p75 — LCP, INP, CLS (CrUX / Vercel Speed Insights)",
  ];

  return (
    <div className="min-h-screen bg-[#05070D] pt-28 pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#FFD36A]/45 bg-[#D4AF37]/15 px-3.5 py-1 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#FFD36A] uppercase">
          <ShieldCheck className="h-3.5 w-3.5" />
          Internal Reporting View · Noindex Enforced
        </div>

        <h1 className="mt-4 font-display text-3xl font-bold text-white sm:text-4xl">
          International SEO &amp; Organic Lead Architecture Status
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[#A4AEC4]">
          Live verification of indexed route inventory and external integration
          readiness. Zero demonstration or fabricated traffic/revenue numbers are
          displayed.
        </p>

        {/* Verified Codebase Route Inventory */}
        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total Indexable Sitemap URLs", value: String(indexableCount) },
            { label: "Dedicated Country Market Pages", value: `${globalMarkets.length} + /markets` },
            { label: "Engineering Insights & Tools", value: `${insightArticles.length} Guides · ${freeToolsData.length} Tools` },
            { label: "Services & Industries", value: `${servicesData.length} Services · ${industriesData.length} Industries` },
          ].map((stat) => (
            <div key={stat.label} className="gold-glass-card rounded-2xl p-5">
              <div className="font-mono text-[10px] tracking-[0.15em] text-[#A4AEC4] uppercase">
                {stat.label}
              </div>
              <div className="mt-2 font-display text-2xl font-bold text-white">
                {stat.value}
              </div>
            </div>
          ))}
        </section>

        {/* Connected vs Pending Owner Integrations */}
        <section className="mt-10 rounded-3xl border border-[#D4AF37]/25 bg-[#080F24]/90 p-6 sm:p-8">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.2em] text-[#00D9FF] uppercase">
            <Globe2 className="h-4 w-4" />
            External Search, Analytics &amp; Lead Delivery Integrations
          </div>
          <div className="mt-5 space-y-3">
            {integrations.map((item) => (
              <div
                key={item.name}
                className="flex flex-col justify-between gap-2 rounded-2xl border border-[#F5F7FF]/10 bg-[#050814]/85 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    {item.connected ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
                    )}
                    <span>{item.name}</span>
                  </div>
                  <p className="mt-1 text-xs text-[#A4AEC4]">{item.detail}</p>
                </div>
                <span
                  className={
                    item.connected
                      ? "shrink-0 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 font-mono text-[10px] font-semibold text-emerald-300 uppercase"
                      : "shrink-0 rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 font-mono text-[10px] font-semibold text-amber-200 uppercase"
                  }
                >
                  {item.connected ? "Connected" : "Owner Action Required"}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Honest Integration-Required Live Metrics Panel */}
        <section className="mt-8 rounded-3xl border border-[#F5F7FF]/12 bg-[#080F24]/70 p-6 sm:p-8">
          <div className="flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.2em] text-[#FFD36A] uppercase">
            <Wrench className="h-4 w-4" />
            Live Performance &amp; Revenue Telemetry (Awaiting Connected Data Sources)
          </div>
          <p className="mt-2 text-xs text-[#A4AEC4]">
            Once Google Search Console, GA4, Vercel Speed Insights and your CRM
            webhook are connected, daily / weekly / monthly reporting populates
            the following metrics without estimates or dummy figures:
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {liveMetricsPlaceholders.map((metric) => (
              <div
                key={metric}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#F5F7FF]/10 bg-[#050814]/80 px-4 py-3 text-xs text-[#E2E8F8]"
              >
                <span>{metric}</span>
                <span className="shrink-0 font-mono text-[10px] text-[#A4AEC4]">
                  Awaiting API
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3 text-xs">
            <Link href="/markets" className="text-[#00D9FF] hover:underline">
              Inspect /markets Directory →
            </Link>
            <Link href="/insights" className="text-[#FFD36A] hover:underline">
              Inspect /insights Hub →
            </Link>
            <Link href="/tools" className="text-[#00D9FF] hover:underline">
              Inspect /tools Suite →
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
