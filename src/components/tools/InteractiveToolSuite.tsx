"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, CheckCircle2, ClipboardCheck, RotateCcw, Sparkles } from "lucide-react";
import type { ToolSlug } from "@/data/tools";
import { usePricing } from "@/components/pricing/PricingProvider";
import { trackAnalyticsEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type EstimatorModuleKey =
  | "technicalSeoAddon"
  | "crmAttributionAddon"
  | "bookingFlowAddon"
  | "aiLeadTriageAddon"
  | "headlessCmsAddon"
  | "multilingualHreflangAddon";

const ESTIMATOR_MODULES: Array<{
  id: string;
  label: string;
  pricingKey: EstimatorModuleKey;
}> = [
  { id: "seo", label: "Technical SEO & Schema Setup", pricingKey: "technicalSeoAddon" },
  { id: "crm", label: "CRM Webhook & Lead Attribution", pricingKey: "crmAttributionAddon" },
  { id: "booking", label: "Interactive Booking / Quoting Flow", pricingKey: "bookingFlowAddon" },
  { id: "ai", label: "AI Lead Triage & Auto-Briefing", pricingKey: "aiLeadTriageAddon" },
  { id: "cms", label: "Headless CMS / Editorial Hub", pricingKey: "headlessCmsAddon" },
  { id: "multilingual", label: "Multi-Region / Hreflang Architecture", pricingKey: "multilingualHreflangAddon" },
];

function WebsiteCostEstimatorWidget() {
  const { pricing, formatMoney } = usePricing();
  const [siteType, setSiteType] = useState<"business" | "redesign" | "3d" | "ecommerce" | "saas">("business");
  const [pages, setPages] = useState(8);
  const [threeDTier, setThreeDTier] = useState<"none" | "hero" | "full">("none");
  const [modules, setModules] = useState<string[]>(["seo", "crm"]);

  const estimate = useMemo(() => {
    const { packages, additionalServices, roiDefaults } = pricing;
    const baseByType: Record<typeof siteType, number> = {
      business: packages.businessLaunch,
      redesign: additionalServices.redesignBase,
      "3d": additionalServices.threeDSiteBase,
      ecommerce: additionalServices.ecommerceBase,
      saas: packages.digitalTransformation,
    };

    const extraPages = Math.max(0, pages - 5) * additionalServices.extraPageRate;
    const threeDAddon =
      siteType === "3d"
        ? threeDTier === "full"
          ? additionalServices.full3dWorldAddon
          : Math.round(additionalServices.interactive3dHeroAddon * 0.6)
        : threeDTier === "hero"
          ? additionalServices.interactive3dHeroAddon
          : threeDTier === "full"
            ? additionalServices.full3dWorldAddon
            : 0;
    const modulesSum = ESTIMATOR_MODULES.filter((m) => modules.includes(m.id)).reduce(
      (acc, m) => acc + additionalServices[m.pricingKey],
      0
    );

    const roundStep = Math.max(10, roiDefaults.stepMaintenance * 2);
    const rawLow = baseByType[siteType] + extraPages + threeDAddon + modulesSum;
    const lowAmount = Math.round(rawLow / roundStep) * roundStep;
    const highAmount = Math.round((lowAmount * 1.25) / roundStep) * roundStep;

    const launchThreshold = packages.businessAccelerator * 0.85;
    const accelThreshold = packages.digitalTransformation * 0.88;

    const recommendedPackage =
      lowAmount < launchThreshold
        ? `Business Launch (${formatMoney(packages.businessLaunch, { includeCode: true })})`
        : lowAmount < accelThreshold
          ? `Business Accelerator (${formatMoney(packages.businessAccelerator, { includeCode: true })})`
          : `Digital Transformation (${formatMoney(packages.digitalTransformation, { includeCode: true })}+)`;

    const weeks =
      lowAmount < launchThreshold
        ? "2 – 3 weeks"
        : lowAmount < accelThreshold
          ? "3 – 5 weeks"
          : "5 – 8 weeks";

    return { lowAmount, highAmount, recommendedPackage, weeks };
  }, [siteType, pages, threeDTier, modules, pricing, formatMoney]);

  function toggleModule(id: string) {
    setModules((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  const formattedLow = formatMoney(estimate.lowAmount);
  const formattedHigh = formatMoney(estimate.highAmount, { includeCode: true });
  const scopeSummary = `${pricing.countryName} (${pricing.currencyCode}) · ${siteType.toUpperCase()} · ${pages} pages · 3D: ${threeDTier} · Est. ${formattedLow}–${formattedHigh} (${estimate.recommendedPackage})`;

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-7">
        {/* Project Type */}
        <div>
          <label className="block font-mono text-[11px] font-semibold tracking-[0.16em] text-[#FFD36A] uppercase">
            1. Project Type
          </label>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
            {(
              [
                { id: "business", label: "Business Website" },
                { id: "redesign", label: "Website Redesign" },
                { id: "3d", label: "Cinematic 3D Site" },
                { id: "ecommerce", label: "E-Commerce Store" },
                { id: "saas", label: "Custom Web App / SaaS" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSiteType(opt.id)}
                className={cn(
                  "rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-all",
                  siteType === opt.id
                    ? "border-[#FFD36A] bg-[#D4AF37]/20 text-[#FFF1C6]"
                    : "border-[#F5F7FF]/12 bg-[#060A18] text-[#C5CEE0] hover:border-[#FFD36A]/45"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Page Count Slider */}
        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="est-pages"
              className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#FFD36A] uppercase"
            >
              2. Estimated Custom Templates / Pages
            </label>
            <span className="rounded-lg border border-[#00D9FF]/35 bg-[#00D9FF]/12 px-2.5 py-0.5 font-mono text-xs font-bold text-[#00D9FF]">
              {pages} Pages
            </span>
          </div>
          <input
            id="est-pages"
            type="range"
            min={3}
            max={25}
            value={pages}
            onChange={(e) => setPages(Number(e.target.value))}
            className="mt-3 w-full accent-[#FFD36A]"
          />
          <div className="mt-1 flex justify-between font-mono text-[10px] text-[#A4AEC4]">
            <span>3 pages (Launch)</span>
            <span>10 pages (Accelerator)</span>
            <span>25 pages (Scale)</span>
          </div>
        </div>

        {/* 3D Interactive Depth */}
        <div>
          <span className="block font-mono text-[11px] font-semibold tracking-[0.16em] text-[#FFD36A] uppercase">
            3. Interactive 3D &amp; Motion Level
          </span>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
            {(
              [
                { id: "none", label: "Clean UI & Motion", sub: "Fast editorial layout" },
                { id: "hero", label: "Interactive 3D Hero", sub: "1–2 WebGL stages" },
                { id: "full", label: "Flagship 3D World", sub: "Custom shaders & scenes" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setThreeDTier(opt.id)}
                className={cn(
                  "rounded-xl border p-3 text-left transition-all",
                  threeDTier === opt.id
                    ? "border-[#00D9FF] bg-[#00D9FF]/14 text-white"
                    : "border-[#F5F7FF]/12 bg-[#060A18] text-[#C5CEE0] hover:border-[#00D9FF]/45"
                )}
              >
                <div className="text-xs font-semibold">{opt.label}</div>
                <div className="mt-0.5 text-[10px] text-[#A4AEC4]">{opt.sub}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Functional Modules */}
        <div>
          <span className="block font-mono text-[11px] font-semibold tracking-[0.16em] text-[#FFD36A] uppercase">
            4. Conversion, SEO &amp; Automation Modules
          </span>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
            {ESTIMATOR_MODULES.map((mod) => {
              const active = modules.includes(mod.id);
              return (
                <button
                  key={mod.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleModule(mod.id)}
                  className={cn(
                    "flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition-all",
                    active
                      ? "border-[#FFD36A]/70 bg-[#D4AF37]/16 text-white"
                      : "border-[#F5F7FF]/12 bg-[#060A18] text-[#C5CEE0] hover:border-[#FFD36A]/40"
                  )}
                >
                  <span className="font-medium">{mod.label}</span>
                  <span className="font-mono text-[10px] text-[#00D9FF]">
                    +{formatMoney(pricing.additionalServices[mod.pricingKey])}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Transparent Estimate Output */}
      <div className="lg:col-span-5">
        <div className="gold-hero-panel sticky top-28 rounded-3xl p-6">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#FFD36A] uppercase">
              <Calculator className="h-3.5 w-3.5" />
              {pricing.shortName} Scope Estimate
            </span>
            <span className="rounded-lg border border-[#D4AF37]/35 bg-[#050814] px-2.5 py-1 font-mono text-[10px] text-[#FFF1C6]">
              {pricing.flag} {pricing.currencyCode}
            </span>
          </div>

          <div className="mt-5 font-display text-3xl font-bold text-white sm:text-4xl">
            {formattedLow} – {formatMoney(estimate.highAmount)}{" "}
            <span className="text-lg font-medium text-[#00D9FF]">
              {pricing.currencyCode}
            </span>
          </div>

          <div className="mt-1.5 font-mono text-[11px] text-[#FFD36A]">
            {pricing.taxDisplay.shortLabel}
          </div>

          <div className="mt-5 space-y-2.5 border-y border-[#D4AF37]/20 py-4 text-xs">
            <div className="flex justify-between">
              <span className="text-[#A4AEC4]">Aligned Package</span>
              <span className="font-semibold text-white">
                {estimate.recommendedPackage}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#A4AEC4]">Indicative Delivery</span>
              <span className="font-semibold text-[#00D9FF]">{estimate.weeks}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#A4AEC4]">Source Code Ownership</span>
              <span className="font-semibold text-emerald-400">100% Client Owned</span>
            </div>
          </div>

          <p className="mt-4 text-[11px] leading-relaxed text-[#A4AEC4]">
            No email gate required to calculate. Ready for an exact fixed written
            quote? Pass this configuration straight to our engineering desk.
          </p>

          <Link
            href={`/contact?intent=free-homepage-demo&package=${encodeURIComponent(
              scopeSummary
            )}&country=${encodeURIComponent(pricing.countryName)}`}
            onClick={() =>
              trackAnalyticsEvent("tool_completed", {
                tool_slug: "website-cost-estimator",
                estimate_low_amount: estimate.lowAmount,
                currency: pricing.currencyCode,
                country: pricing.isoCode,
              })
            }
            className="btn-teranova-gradient mt-5 flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-semibold sm:text-sm"
          >
            Get Your Free Personalised Homepage Demo
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

function AiAutomationRoiWidget() {
  const [weeklyHours, setWeeklyHours] = useState(14);
  const [hourlyCostUsd, setHourlyCostUsd] = useState(45);
  const [capturePct, setCapturePct] = useState(65);
  const [buildInvestmentUsd, setBuildInvestmentUsd] = useState(3500);

  const metrics = useMemo(() => {
    const annualHoursReclaimed = Math.round(weeklyHours * 52 * (capturePct / 100));
    const annualValueUsd = Math.round(annualHoursReclaimed * hourlyCostUsd);
    const monthlyValueUsd = Math.round(annualValueUsd / 12);
    const paybackMonths =
      monthlyValueUsd > 0
        ? Number((buildInvestmentUsd / monthlyValueUsd).toFixed(1))
        : 0;
    return { annualHoursReclaimed, annualValueUsd, monthlyValueUsd, paybackMonths };
  }, [weeklyHours, hourlyCostUsd, capturePct, buildInvestmentUsd]);

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-7">
        <div>
          <div className="flex justify-between text-xs">
            <label htmlFor="roi-hours" className="font-medium text-[#FFF1C6]">
              Weekly team hours spent on manual lead intake, CRM entry &amp; follow-up
            </label>
            <span className="font-mono font-bold text-[#00D9FF]">{weeklyHours} hrs/wk</span>
          </div>
          <input
            id="roi-hours"
            type="range"
            min={2}
            max={60}
            value={weeklyHours}
            onChange={(e) => setWeeklyHours(Number(e.target.value))}
            className="mt-2 w-full accent-[#00D9FF]"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs">
            <label htmlFor="roi-rate" className="font-medium text-[#FFF1C6]">
              Loaded team hourly cost (USD)
            </label>
            <span className="font-mono font-bold text-[#FFD36A]">${hourlyCostUsd}/hr</span>
          </div>
          <input
            id="roi-rate"
            type="range"
            min={15}
            max={150}
            step={5}
            value={hourlyCostUsd}
            onChange={(e) => setHourlyCostUsd(Number(e.target.value))}
            className="mt-2 w-full accent-[#FFD36A]"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs">
            <label htmlFor="roi-capture" className="font-medium text-[#FFF1C6]">
              Conservative share automated (%)
            </label>
            <span className="font-mono font-bold text-[#00D9FF]">{capturePct}%</span>
          </div>
          <input
            id="roi-capture"
            type="range"
            min={20}
            max={85}
            step={5}
            value={capturePct}
            onChange={(e) => setCapturePct(Number(e.target.value))}
            className="mt-2 w-full accent-[#00D9FF]"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs">
            <label htmlFor="roi-invest" className="font-medium text-[#FFF1C6]">
              Estimated one-time workflow build investment (USD)
            </label>
            <span className="font-mono font-bold text-[#FFD36A]">
              ${buildInvestmentUsd.toLocaleString()}
            </span>
          </div>
          <input
            id="roi-invest"
            type="range"
            min={1500}
            max={15000}
            step={500}
            value={buildInvestmentUsd}
            onChange={(e) => setBuildInvestmentUsd(Number(e.target.value))}
            className="mt-2 w-full accent-[#FFD36A]"
          />
        </div>
      </div>

      <div className="lg:col-span-5">
        <div className="gold-hero-panel rounded-3xl p-6">
          <div className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#00D9FF] uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            Modeled Operational Impact
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[#F5F7FF]/12 bg-[#050814]/85 p-4">
              <div className="text-[11px] text-[#A4AEC4]">Annual Hours Saved</div>
              <div className="mt-1 font-display text-2xl font-bold text-white">
                {metrics.annualHoursReclaimed.toLocaleString()} hrs
              </div>
            </div>
            <div className="rounded-2xl border border-[#F5F7FF]/12 bg-[#050814]/85 p-4">
              <div className="text-[11px] text-[#A4AEC4]">Est. Payback Window</div>
              <div className="mt-1 font-display text-2xl font-bold text-[#FFD36A]">
                {metrics.paybackMonths} mos
              </div>
            </div>
          </div>

          <div className="mt-3 rounded-2xl border border-[#00D9FF]/30 bg-[#00D9FF]/10 p-4">
            <div className="text-[11px] text-[#C5CEE0]">
              Modeled Annual Capacity Reclaimed
            </div>
            <div className="mt-1 font-display text-3xl font-bold text-white">
              ${metrics.annualValueUsd.toLocaleString()} USD{" "}
              <span className="text-sm font-normal text-[#00D9FF]">
                (${metrics.monthlyValueUsd.toLocaleString()}/mo)
              </span>
            </div>
          </div>

          <Link
            href={`/contact?service=${encodeURIComponent("Artificial Intelligence Solutions")}&package=${encodeURIComponent(
              `AI Automation Scope (${metrics.annualHoursReclaimed} hrs/yr modeled)`
            )}`}
            onClick={() =>
              trackAnalyticsEvent("tool_completed", {
                tool_slug: "ai-automation-roi-calculator",
                annual_hours_saved: metrics.annualHoursReclaimed,
              })
            }
            className="btn-teranova-gradient mt-5 flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-semibold sm:text-sm"
          >
            Scope Your Automation Workflow
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}

const CHECKLIST_GROUPS = [
  {
    group: "01 · Crawlability, Canonicals & Indexing",
    items: [
      "Unique, intent-matched <title> and meta description on every indexable page",
      "Single clear primary H1 per page with logical H2/H3 heading outline",
      "Self-referencing HTTPS canonical URL on every indexable route",
      "XML sitemap lists only HTTP 200 canonical indexable URLs with honest lastmod dates",
      "robots.txt allows essential JS, CSS and image rendering assets",
      "Staging/preview domains protected with noindex to prevent duplicate indexing",
    ],
  },
  {
    group: "02 · International SEO & Structured Data",
    items: [
      "Valid BCP-47 hreflang codes applied strictly to equivalent localized pages",
      "Reciprocal hreflang links and consistent x-default target verified",
      "Organization, WebSite and Service JSON-LD with consistent @id entity references",
      "BreadcrumbList schema on all service, industry, market and insight detail pages",
      "Zero fabricated review ratings, awards or nonexistent foreign office addresses",
      "Remote-first coverage and clear currency/billing terms stated transparently",
    ],
  },
  {
    group: "03 · Core Web Vitals & 3D / Media Hygiene",
    items: [
      "Above-the-fold hero HTML and LCP asset render immediately without waiting for WebGL",
      "AVIF / WebP image formats served with explicit dimensions to prevent CLS",
      "3D scenes use lazy initialization, offscreen pausing and reduced-motion fallbacks",
      "Self-hosted fonts with zero layout-shifting font flashes",
      "Descriptive alt text on informative visuals and empty alt on decorative elements",
      "Mobile tap targets, viewport zoom and horizontal overflow verified on 390px screens",
    ],
  },
  {
    group: "04 · Conversion, Attribution & Privacy",
    items: [
      "Written enquiry forms validate inputs client- and server-side with anti-spam checks",
      "First-touch UTM source, landing page and referrer captured with submissions",
      "Lead confirmation events fire ONLY after confirmed backend HTTP 201 success",
      "Zero PII (names, emails, phones) ever transmitted to third-party analytics platforms",
      "Regional opt-in analytics consent controls implemented (GDPR / PECR / CCPA aware)",
      "Privacy Policy, Terms & direct contact options accessible from every page",
    ],
  },
];

function LaunchReadinessChecklistWidget() {
  const allItems = CHECKLIST_GROUPS.flatMap((g) => g.items);
  const [checked, setChecked] = useState<string[]>([]);

  function toggle(item: string) {
    setChecked((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  }

  const pct = Math.round((checked.length / allItems.length) * 100);

  return (
    <div className="space-y-6">
      <div className="gold-hero-panel flex flex-col items-start justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#FFD36A] uppercase">
            <ClipboardCheck className="h-4 w-4" />
            Manual Launch Readiness Progress
          </div>
          <div className="mt-1 font-display text-2xl font-bold text-white">
            {checked.length} / {allItems.length} Verified ({pct}%)
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setChecked([])}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#F5F7FF]/20 bg-[#050814] px-4 py-2 text-xs text-[#C5CEE0] hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <Link
            href="/audit"
            onClick={() =>
              trackAnalyticsEvent("tool_completed", {
                tool_slug: "website-launch-readiness-checklist",
                checked_count: checked.length,
              })
            }
            className="btn-teranova-gradient inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-semibold"
          >
            Request Written Audit of Your Live Site
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {CHECKLIST_GROUPS.map((section) => (
          <div key={section.group} className="gold-glass-card rounded-2xl p-5">
            <h3 className="font-mono text-xs font-semibold tracking-[0.16em] text-[#00D9FF] uppercase">
              {section.group}
            </h3>
            <div className="mt-4 space-y-2.5">
              {section.items.map((item) => {
                const isDone = checked.includes(item);
                return (
                  <label
                    key={item}
                    className={cn(
                      "flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs leading-relaxed transition-colors",
                      isDone
                        ? "border-emerald-400/45 bg-emerald-500/10 text-white"
                        : "border-[#F5F7FF]/10 bg-[#050814]/80 text-[#D8DEE8]/90 hover:border-[#FFD36A]/40"
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={isDone}
                      onChange={() => toggle(item)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#00D9FF]"
                    />
                    <span className={cn(isDone && "line-through opacity-80")}>
                      {item}
                    </span>
                    {isDone && (
                      <CheckCircle2 className="ml-auto h-4 w-4 shrink-0 text-emerald-400" />
                    )}
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function InteractiveToolSuite({ slug }: { slug: ToolSlug }) {
  if (slug === "ai-automation-roi-calculator") {
    return <AiAutomationRoiWidget />;
  }
  if (slug === "website-launch-readiness-checklist") {
    return <LaunchReadinessChecklistWidget />;
  }
  return <WebsiteCostEstimatorWidget />;
}
