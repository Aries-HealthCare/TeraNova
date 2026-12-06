"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Info,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/MotionPrimitives";
import { Interactive3DCard } from "@/components/ui/Interactive3DCard";
import { CountrySelector } from "@/components/pricing/CountrySelector";
import { usePricing } from "@/components/pricing/PricingProvider";
import {
  FREE_DEMO_JOURNEY_STEPS,
  PACKAGE_COMPARISON_ROWS,
} from "@/lib/quotation";
import { cn } from "@/lib/utils";

const JOURNEY_PHASES = [
  {
    phase: "Discovery & Free Concept" as const,
    badge: "Steps 01–05 · Zero Upfront Payment",
    accent: "text-[#00D9FF] border-[#00D9FF]/35 bg-[#00D9FF]/10",
  },
  {
    phase: "Quotation & Approval" as const,
    badge: "Steps 06–09 · Written Scope First",
    accent: "text-[#FFD36A] border-[#FFD36A]/40 bg-[#D4AF37]/12",
  },
  {
    phase: "Build & Handover" as const,
    badge: "Steps 10–13 · 100% Ownership",
    accent: "text-emerald-300 border-emerald-400/35 bg-emerald-500/10",
  },
];

export function PricingSection() {
  const { pricing, packages, maintenancePlans } = usePricing();
  const [showMaintenance, setShowMaintenance] = useState(true);
  const [showComparison, setShowComparison] = useState(true);
  const [showFullJourney, setShowFullJourney] = useState(true);

  return (
    <section
      id="pricing"
      data-testid="pricing-section"
      data-active-country={pricing.isoCode}
      data-active-currency={pricing.currencyCode}
      className="relative overflow-hidden border-t border-[#D4AF37]/20 bg-[#05070D] py-24 sm:py-28 lg:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_45%_at_50%_0%,rgba(212,175,55,0.12),transparent_68%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Regional Transparent Pricing"
            title={
              <>
                Market-Calibrated Tiers for{" "}
                <span className="text-gradient-signature">
                  {pricing.shortName} Businesses.
                </span>
              </>
            }
            description="Every project begins with a complimentary personalised homepage concept — zero upfront payment required. Approve the design direction and written scope before any kickoff deposit."
            align="center"
          />
        </Reveal>

        {/* Automatic Detection + Searchable Manual Country Selector */}
        <div className="mt-10">
          <CountrySelector variant="banner" />
        </div>

        {/* Three Core Project Packages */}
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {packages.map((tier, idx) => (
            <Reveal key={tier.id} delay={idx * 0.08}>
              <Interactive3DCard maxTilt={5} className="h-full rounded-3xl">
                <div
                  data-testid={`pricing-card-${tier.id}`}
                  className={cn(
                    "relative flex h-full flex-col justify-between rounded-3xl p-7 sm:p-8",
                    tier.highlighted
                      ? "gold-hero-panel gold-star-flare shadow-[0_24px_80px_-24px_rgba(212,175,55,0.35)]"
                      : "gold-glass-card"
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold tracking-[0.2em] text-[#FFD36A] uppercase">
                        Package 0{idx + 1} · {tier.timeline}
                      </span>
                      {tier.badge && (
                        <span className="rounded-full border border-[#FFD36A]/50 bg-[#D4AF37]/16 px-3 py-1 font-mono text-[10px] font-semibold text-[#FFF1C6]">
                          {tier.badge}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-4 font-display text-2xl font-semibold text-[#F5F7FF]">
                      {tier.name}
                    </h3>

                    <div
                      data-testid={`pricing-amount-${tier.id}`}
                      className="mt-3 font-display text-3xl font-bold tracking-tight text-gradient-signature sm:text-[2.15rem]"
                    >
                      {tier.formattedPrice}
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-[#A4AEC4]">
                      <span>
                        50% kickoff after approval:{" "}
                        <strong className="text-[#FFF1C6]">
                          {tier.formattedDeposit50}
                        </strong>
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[#D8DEE8]/86">
                      {tier.tagline}
                    </p>

                    <div className="mt-3 rounded-xl border border-[#F5F7FF]/10 bg-[#050814]/75 px-3 py-2 text-[11px] text-[#C5CEE0]">
                      <span className="font-semibold text-[#FFD36A]">Best for:</span>{" "}
                      {tier.idealFor}
                    </div>

                    <div className="my-6 h-px bg-[#D4AF37]/20" />

                    <ul className="space-y-3">
                      {tier.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-start gap-2.5 text-sm text-[#F5F7FF]/92"
                        >
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#00D9FF]" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Free Personalised Homepage Demo CTA (Zero Upfront Payment) */}
                  <div className="mt-8 space-y-2.5 pt-2">
                    <Link
                      href={`/contact?intent=free-homepage-demo&package=${encodeURIComponent(
                        `${tier.name} (${tier.formattedPrice})`
                      )}&country=${encodeURIComponent(pricing.countryName)}`}
                      data-testid={`pricing-demo-cta-${tier.id}`}
                      className={cn(
                        "flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-center text-sm font-semibold transition-all duration-200",
                        tier.highlighted
                          ? "btn-teranova-gradient gold-light-sweep"
                          : "btn-gold-glass"
                      )}
                    >
                      {tier.ctaLabel}
                      <ArrowUpRight className="h-4 w-4 shrink-0" />
                    </Link>

                    <p className="text-center text-[11px] text-[#A4AEC4]">
                      No upfront payment · Concept review before written quotation
                    </p>
                  </div>
                </div>
              </Interactive3DCard>
            </Reveal>
          ))}
        </div>

        {/* Commercial Scope, Concept Clarification & Tax Disclaimer */}
        <div className="mx-auto mt-8 grid max-w-5xl gap-4 md:grid-cols-2">
          <div className="flex items-start gap-3 rounded-2xl border border-[#D4AF37]/25 bg-[#081326]/70 px-5 py-4 text-xs leading-relaxed text-[#D8DEE8]/88">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD36A]" />
            <p>
              <strong className="text-white">
                Complimentary Homepage Concept Clarification:
              </strong>{" "}
              Your free personalised homepage demonstration is a bespoke visual
              design concept created for qualified businesses — not a complete
              production website. No payment is collected until you approve the
              concept and accept your written fixed-scope quotation.
            </p>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-[#00D9FF]/25 bg-[#081326]/70 px-5 py-4 text-xs leading-relaxed text-[#D8DEE8]/88">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#00D9FF]" />
            <p>
              <strong className="text-white">
                {pricing.countryName} Indicative Tax &amp; Billing Policy:
              </strong>{" "}
              {pricing.taxDisplay.detailNote} Applicable taxes, business tax IDs
              (GSTIN / VAT / EIN), and final scope are explicitly verified and
              stated on your written quotation — never assumed solely from IP
              detection.
            </p>
          </div>
        </div>

        {/* 13-Step Zero-Upfront Customer Journey */}
        <div className="gold-glass-card mt-14 rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="gold-icon-tile inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#00D9FF]">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-xl font-semibold text-[#F5F7FF]">
                  How Our Zero-Risk 13-Step Engagement Works
                </h3>
                <p className="mt-1 text-sm text-[#D8DEE8]/80">
                  From personalised homepage concept to written quotation, exact
                  50% kickoff advance, and 100% ownership handover.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowFullJourney((prev) => !prev)}
              aria-expanded={showFullJourney}
              className="btn-gold-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium"
            >
              {showFullJourney ? "Hide Process Steps" : "Show All 13 Steps"}
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform",
                  showFullJourney && "rotate-180"
                )}
              />
            </button>
          </div>

          {showFullJourney && (
            <div className="mt-7 grid gap-5 lg:grid-cols-3">
              {JOURNEY_PHASES.map((group) => {
                const steps = FREE_DEMO_JOURNEY_STEPS.filter(
                  (s) => s.phase === group.phase
                );
                return (
                  <div
                    key={group.phase}
                    className="rounded-2xl border border-[#D4AF37]/20 bg-[#05070D]/82 p-5"
                  >
                    <span
                      className={cn(
                        "inline-block rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase",
                        group.accent
                      )}
                    >
                      {group.badge}
                    </span>
                    <h4 className="mt-3 font-display text-base font-semibold text-white">
                      {group.phase}
                    </h4>
                    <ol className="mt-4 space-y-3">
                      {steps.map((item) => (
                        <li key={item.step} className="flex items-start gap-2.5">
                          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/12 font-mono text-[10px] font-bold text-[#FFD36A]">
                            {item.step}
                          </span>
                          <div>
                            <div className="text-xs font-semibold text-[#F5F7FF]">
                              {item.title}
                            </div>
                            <p className="mt-0.5 text-[11px] leading-relaxed text-[#A4AEC4]">
                              {item.detail}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Package Comparison Matrix */}
        <div className="gold-glass-card mt-10 rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-display text-xl font-semibold text-[#F5F7FF]">
                Package Comparison Table ({pricing.currencyCode})
              </h3>
              <p className="mt-1 text-sm text-[#D8DEE8]/80">
                Side-by-side deliverables and commercial structure for{" "}
                {pricing.countryName}.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowComparison((prev) => !prev)}
              aria-expanded={showComparison}
              className="btn-gold-glass rounded-full px-4 py-2 text-xs font-medium"
            >
              {showComparison ? "Hide Comparison" : "Show Comparison"}
            </button>
          </div>

          {showComparison && (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#D4AF37]/25 text-[#FFF1C6]">
                    <th className="py-3 pr-4 font-mono text-[10.5px] uppercase">
                      Capability
                    </th>
                    {packages.map((pkg) => (
                      <th key={pkg.id} className="px-3 py-3">
                        <div className="font-display text-sm font-semibold text-white">
                          {pkg.name}
                        </div>
                        <div className="mt-0.5 font-mono text-xs font-bold text-[#FFD36A]">
                          {pkg.formattedPrice}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5F7FF]/8 text-[#D8DEE8]">
                  {PACKAGE_COMPARISON_ROWS.map((row) => (
                    <tr key={row.feature} className="hover:bg-white/[0.02]">
                      <td className="py-3 pr-4 font-medium text-white">
                        {row.feature}
                      </td>
                      <td className="px-3 py-3 text-[#C5CEE0]">{row.launch}</td>
                      <td className="px-3 py-3 text-[#FFF1C6]">
                        {row.accelerator}
                      </td>
                      <td className="px-3 py-3 text-[#00D9FF]">
                        {row.transformation}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Optional Monthly Maintenance Plans */}
        <div className="gold-glass-card mt-10 rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="gold-icon-tile inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#FFD36A]">
                <Wrench className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-xl font-semibold text-[#F5F7FF]">
                  Optional Monthly Website Maintenance Plans ({pricing.currencyCode})
                </h3>
                <p className="mt-1 text-sm text-[#D8DEE8]/80">
                  Entirely optional post-launch technical care, security updates,
                  and iterative conversion improvements.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowMaintenance((prev) => !prev)}
              aria-expanded={showMaintenance}
              className="btn-gold-glass rounded-full px-4 py-2 text-xs font-medium"
            >
              {showMaintenance ? "Hide Maintenance Plans" : "View Maintenance Plans"}
            </button>
          </div>

          {showMaintenance && (
            <div className="mt-7 grid gap-5 md:grid-cols-3">
              {maintenancePlans.map((plan) => (
                <div
                  key={plan.id}
                  data-testid={`maintenance-plan-${plan.id}`}
                  className="flex flex-col justify-between rounded-2xl border border-[#D4AF37]/22 bg-[#05070D]/80 p-5"
                >
                  <div>
                    <div className="font-display text-lg font-semibold text-[#F5F7FF]">
                      {plan.name}
                    </div>
                    <div className="mt-1 font-mono text-sm font-semibold text-[#FFD36A]">
                      {plan.formattedMonthlyPrice}
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#D8DEE8]/80">
                      {plan.summary}
                    </p>
                    <ul className="mt-4 space-y-2">
                      {plan.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2 text-xs text-[#F5F7FF]/88"
                        >
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00D9FF]" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={`/contact?package=${encodeURIComponent(
                        `Maintenance: ${plan.name} (${plan.formattedMonthlyPrice})`
                      )}&country=${encodeURIComponent(pricing.countryName)}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFD36A] hover:text-[#00D9FF]"
                    >
                      Include in Written Quote
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Existing Approved Client Link (Quiet & Non-Intrusive) */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-center text-xs text-[#A4AEC4]">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#FFD36A]" />
          <span>
            Already received and accepted a written quotation from TeraNova?
          </span>
          <Link
            href="/pay"
            className="font-semibold text-[#00D9FF] underline hover:text-white"
          >
            Open Client Payment Portal →
          </Link>
        </div>
      </div>
    </section>
  );
}
