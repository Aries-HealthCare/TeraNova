"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, CreditCard, Info, Wrench } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/MotionPrimitives";
import { Interactive3DCard } from "@/components/ui/Interactive3DCard";
import { maintenancePlans, pricingTiers } from "@/data/site-content";
import { cn } from "@/lib/utils";

export function PricingSection() {
  const [showMaintenance, setShowMaintenance] = useState(true);

  return (
    <section
      id="pricing"
      className="relative overflow-hidden border-t border-[#D4AF37]/20 bg-[#05070D] py-24 sm:py-28 lg:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_45%_at_50%_0%,rgba(212,175,55,0.12),transparent_68%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Transparent Pricing"
            title={
              <>
                Clear Starting Tiers Built for{" "}
                <span className="text-gradient-signature">
                  Defined Commercial Scope.
                </span>
              </>
            }
            description="Every engagement begins with a written specification and fixed project quotation. Select a tier to pre-fill your project enquiry."
            align="center"
          />
        </Reveal>

        {/* Three Core Project Packages */}
        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {pricingTiers.map((tier, idx) => (
            <Reveal key={tier.id} delay={idx * 0.08}>
              <Interactive3DCard maxTilt={5} className="h-full rounded-3xl">
                <div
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
                        Package 0{idx + 1}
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

                    <div className="mt-3 font-display text-3xl font-bold tracking-tight text-gradient-signature">
                      {tier.priceLabel}
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[#D8DEE8]/84">
                      {tier.tagline}
                    </p>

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

                  <div className="mt-8 space-y-2.5 pt-2">
                    <Link
                      href={`/contact?package=${encodeURIComponent(
                        `${tier.name} (${tier.priceLabel})`
                      )}`}
                      className={cn(
                        "flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold transition-all duration-200",
                        tier.highlighted
                          ? "btn-teranova-gradient gold-light-sweep"
                          : "btn-gold-glass"
                      )}
                    >
                      {tier.ctaLabel}
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>

                    <Link
                      href={`/pay?plan=${encodeURIComponent(`${tier.id}-deposit`)}`}
                      className="flex w-full items-center justify-center gap-1.5 rounded-full border border-[#D4AF37]/30 bg-[#050814]/85 px-4 py-2.5 text-xs font-medium text-[#FFF1C6] transition-colors hover:border-[#00D9FF]/60 hover:text-white"
                    >
                      <CreditCard className="h-3.5 w-3.5 text-[#FFD36A]" />
                      Pay 50% Kickoff Deposit via Razorpay
                    </Link>
                  </div>
                </div>
              </Interactive3DCard>
            </Reveal>
          ))}
        </div>

        {/* Quotation Scope Disclaimer */}
        <div className="mx-auto mt-8 flex max-w-3xl items-start gap-3 rounded-2xl border border-[#D4AF37]/25 bg-[#081326]/70 px-5 py-4 text-xs leading-relaxed text-[#D8DEE8]/85">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD36A]" />
          <p>
            All starting prices are in USD. Final written quotations depend on
            exact page count, functional scope, custom 3D/software complexity,
            content readiness and any third-party hosting, domain, API or
            licensing costs.
          </p>
        </div>

        {/* Optional Monthly Maintenance Plans */}
        <div className="gold-glass-card mt-16 rounded-3xl p-6 sm:p-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="gold-icon-tile inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#FFD36A]">
                <Wrench className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-xl font-semibold text-[#F5F7FF]">
                  Optional Monthly Website Maintenance Plans
                </h3>
                <p className="mt-1 text-sm text-[#D8DEE8]/80">
                  Entirely optional post-launch technical care, updates and
                  iterative improvements.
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
                  className="flex flex-col justify-between rounded-2xl border border-[#D4AF37]/22 bg-[#05070D]/80 p-5"
                >
                  <div>
                    <div className="font-display text-lg font-semibold text-[#F5F7FF]">
                      {plan.name}
                    </div>
                    <div className="mt-1 font-mono text-sm font-semibold text-[#FFD36A]">
                      {plan.price}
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
                        `Maintenance: ${plan.name} (${plan.price})`
                      )}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFD36A] hover:text-[#00D9FF]"
                    >
                      Add to Enquiry
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    {(plan.id === "essential-care" || plan.id === "growth-care") && (
                      <Link
                        href={`/pay?plan=${encodeURIComponent(plan.id)}`}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-[#00D9FF] hover:underline"
                      >
                        <CreditCard className="h-3 w-3" />
                        Pay via Razorpay
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
