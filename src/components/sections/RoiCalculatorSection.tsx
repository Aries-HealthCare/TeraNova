"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Calculator, Info, RotateCcw } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/MotionPrimitives";
import { usePricing } from "@/components/pricing/PricingProvider";
import { calculateWebsiteRoi, type RoiInputs } from "@/lib/roi";

export function RoiCalculatorSection() {
  const { pricing, formatMoney } = usePricing();

  // Country-keyed user overrides: switching country automatically refreshes defaults cleanly without useEffect setState.
  const [overrideState, setOverrideState] = useState<{
    iso: string;
    overrides: Partial<RoiInputs>;
  }>({
    iso: pricing.isoCode,
    overrides: {},
  });

  const baseDefaults = useMemo<RoiInputs>(
    () => ({
      websiteInvestment: pricing.packages.businessAccelerator,
      averageCustomerRevenue: pricing.roiDefaults.averageCustomerRevenue,
      contributionMarginPercent: 55,
      estimatedAdditionalCustomersPerMonth: 2,
      monthlyMaintenanceCost: pricing.maintenance.essentialCareMonthly,
    }),
    [pricing]
  );

  const inputs = useMemo<RoiInputs>(() => {
    if (overrideState.iso !== pricing.isoCode) {
      return baseDefaults;
    }
    return {
      ...baseDefaults,
      ...overrideState.overrides,
    };
  }, [baseDefaults, overrideState, pricing.isoCode]);

  const outputs = useMemo(() => calculateWebsiteRoi(inputs), [inputs]);

  const updateField = (field: keyof RoiInputs, value: number) => {
    const safeVal = Number.isFinite(value) ? value : 0;
    setOverrideState((prev) => ({
      iso: pricing.isoCode,
      overrides: {
        ...(prev.iso === pricing.isoCode ? prev.overrides : {}),
        [field]: safeVal,
      },
    }));
  };

  const resetDefaults = () => {
    setOverrideState({ iso: pricing.isoCode, overrides: {} });
  };

  return (
    <section
      id="roi-calculator"
      data-testid="roi-calculator-section"
      data-currency={pricing.currencyCode}
      className="relative overflow-hidden border-t border-[#F5F7FF]/8 bg-[#070B18] py-24 sm:py-28 lg:py-32"
    >
      <div
        aria-hidden="true"
        className="bg-architectural-grid pointer-events-none absolute inset-0 opacity-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 bottom-12 h-80 w-80 rounded-full bg-[#00D9FF]/10 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <Reveal>
            <SectionHeading
              eyebrow={`Website ROI Calculator · ${pricing.shortName} (${pricing.currencyCode})`}
              title={
                <>
                  Model Your Potential Website{" "}
                  <span className="text-gradient-brand">Payback Economics.</span>
                </>
              }
              description={`Adjust your ${pricing.currencyCode} investment tier, average customer value, margin, and conservative monthly new-customer assumptions to estimate break-even volume and payback horizon.`}
            />
          </Reveal>

          <button
            type="button"
            onClick={resetDefaults}
            className="inline-flex items-center gap-2 rounded-xl border border-[#F5F7FF]/12 bg-[#0B1224] px-4 py-2.5 text-xs font-medium text-[#A4AEC4] transition-colors hover:border-[#00D9FF]/45 hover:text-[#F5F7FF]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset {pricing.currencyCode} Defaults
          </button>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          {/* Left: Interactive Inputs */}
          <div className="lg:col-span-7">
            <div className="glass-panel-elevated rounded-3xl p-6 sm:p-8">
              <div className="mb-6 flex items-center justify-between gap-2.5 border-b border-[#F5F7FF]/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <Calculator className="h-4 w-4 text-[#00D9FF]" />
                  <span className="font-mono text-xs tracking-[0.2em] text-[#F5F7FF] uppercase">
                    Scenario Assumptions ({pricing.flag} {pricing.currencyCode})
                  </span>
                </div>
                <span className="font-mono text-[10px] text-[#FFD36A]">
                  {pricing.countryName}
                </span>
              </div>

              <div className="space-y-6">
                {/* 1. Website Investment */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="roi-investment"
                      className="text-sm font-medium text-[#F5F7FF]"
                    >
                      Website Investment ({pricing.currencyCode})
                    </label>
                    <input
                      id="roi-investment"
                      type="number"
                      min={0}
                      max={pricing.roiDefaults.investmentSliderMax * 4}
                      step={pricing.roiDefaults.stepInvestment}
                      value={inputs.websiteInvestment}
                      onChange={(e) =>
                        updateField("websiteInvestment", Number(e.target.value))
                      }
                      className="w-32 rounded-lg border border-[#F5F7FF]/15 bg-[#05070D] px-3 py-1.5 text-right font-mono text-sm text-[#00D9FF]"
                    />
                  </div>
                  <input
                    type="range"
                    aria-label="Website Investment Slider"
                    min={pricing.packages.businessLaunch}
                    max={pricing.roiDefaults.investmentSliderMax}
                    step={pricing.roiDefaults.stepInvestment}
                    value={Math.min(
                      pricing.roiDefaults.investmentSliderMax,
                      Math.max(
                        pricing.packages.businessLaunch,
                        inputs.websiteInvestment
                      )
                    )}
                    onChange={(e) =>
                      updateField("websiteInvestment", Number(e.target.value))
                    }
                    className="teranova-range mt-3 w-full"
                  />
                  <div className="mt-1.5 flex justify-between font-mono text-[10px] text-[#A4AEC4]/75">
                    <span>{formatMoney(pricing.packages.businessLaunch)}</span>
                    <span>
                      {formatMoney(pricing.packages.businessAccelerator)}
                    </span>
                    <span>
                      {formatMoney(pricing.packages.digitalTransformation)}
                    </span>
                    <span>
                      {formatMoney(pricing.roiDefaults.investmentSliderMax)}
                    </span>
                  </div>
                </div>

                {/* 2. Average Customer Revenue */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="roi-avg-revenue"
                      className="text-sm font-medium text-[#F5F7FF]"
                    >
                      Average Customer Revenue ({pricing.currencyCode})
                    </label>
                    <input
                      id="roi-avg-revenue"
                      type="number"
                      min={0}
                      max={pricing.roiDefaults.revenueSliderMax * 10}
                      step={pricing.roiDefaults.stepRevenue}
                      value={inputs.averageCustomerRevenue}
                      onChange={(e) =>
                        updateField(
                          "averageCustomerRevenue",
                          Number(e.target.value)
                        )
                      }
                      className="w-32 rounded-lg border border-[#F5F7FF]/15 bg-[#05070D] px-3 py-1.5 text-right font-mono text-sm text-[#00D9FF]"
                    />
                  </div>
                  <input
                    type="range"
                    aria-label="Average Customer Revenue Slider"
                    min={pricing.roiDefaults.stepRevenue}
                    max={pricing.roiDefaults.revenueSliderMax}
                    step={pricing.roiDefaults.stepRevenue}
                    value={Math.min(
                      pricing.roiDefaults.revenueSliderMax,
                      Math.max(
                        pricing.roiDefaults.stepRevenue,
                        inputs.averageCustomerRevenue
                      )
                    )}
                    onChange={(e) =>
                      updateField(
                        "averageCustomerRevenue",
                        Number(e.target.value)
                      )
                    }
                    className="teranova-range mt-3 w-full"
                  />
                </div>

                {/* 3. Customer Contribution Margin */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="roi-margin"
                      className="text-sm font-medium text-[#F5F7FF]"
                    >
                      Customer Contribution Margin (%)
                    </label>
                    <div className="flex items-center gap-1">
                      <input
                        id="roi-margin"
                        type="number"
                        min={5}
                        max={100}
                        step={1}
                        value={inputs.contributionMarginPercent}
                        onChange={(e) =>
                          updateField(
                            "contributionMarginPercent",
                            Number(e.target.value)
                          )
                        }
                        className="w-20 rounded-lg border border-[#F5F7FF]/15 bg-[#05070D] px-3 py-1.5 text-right font-mono text-sm text-[#00D9FF]"
                      />
                      <span className="font-mono text-xs text-[#A4AEC4]">%</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    aria-label="Customer Contribution Margin Slider"
                    min={5}
                    max={95}
                    step={1}
                    value={Math.min(
                      95,
                      Math.max(5, inputs.contributionMarginPercent)
                    )}
                    onChange={(e) =>
                      updateField(
                        "contributionMarginPercent",
                        Number(e.target.value)
                      )
                    }
                    className="teranova-range mt-3 w-full"
                  />
                </div>

                {/* 4. Estimated Additional Customers per Month */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="roi-customers"
                      className="text-sm font-medium text-[#F5F7FF]"
                    >
                      Estimated Additional Customers / Month
                    </label>
                    <input
                      id="roi-customers"
                      type="number"
                      min={0}
                      max={200}
                      step={0.5}
                      value={inputs.estimatedAdditionalCustomersPerMonth}
                      onChange={(e) =>
                        updateField(
                          "estimatedAdditionalCustomersPerMonth",
                          Number(e.target.value)
                        )
                      }
                      className="w-24 rounded-lg border border-[#F5F7FF]/15 bg-[#05070D] px-3 py-1.5 text-right font-mono text-sm text-[#00D9FF]"
                    />
                  </div>
                  <input
                    type="range"
                    aria-label="Estimated Additional Customers Per Month Slider"
                    min={0.5}
                    max={25}
                    step={0.5}
                    value={Math.min(
                      25,
                      Math.max(0.5, inputs.estimatedAdditionalCustomersPerMonth)
                    )}
                    onChange={(e) =>
                      updateField(
                        "estimatedAdditionalCustomersPerMonth",
                        Number(e.target.value)
                      )
                    }
                    className="teranova-range mt-3 w-full"
                  />
                </div>

                {/* 5. Monthly Website Maintenance Costs */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="roi-maintenance"
                      className="text-sm font-medium text-[#F5F7FF]"
                    >
                      Monthly Website Maintenance Cost ({pricing.currencyCode})
                    </label>
                    <input
                      id="roi-maintenance"
                      type="number"
                      min={0}
                      max={pricing.roiDefaults.maintenanceSliderMax * 5}
                      step={pricing.roiDefaults.stepMaintenance}
                      value={inputs.monthlyMaintenanceCost}
                      onChange={(e) =>
                        updateField(
                          "monthlyMaintenanceCost",
                          Number(e.target.value)
                        )
                      }
                      className="w-32 rounded-lg border border-[#F5F7FF]/15 bg-[#05070D] px-3 py-1.5 text-right font-mono text-sm text-[#00D9FF]"
                    />
                  </div>
                  <input
                    type="range"
                    aria-label="Monthly Website Maintenance Cost Slider"
                    min={0}
                    max={pricing.roiDefaults.maintenanceSliderMax}
                    step={pricing.roiDefaults.stepMaintenance}
                    value={Math.min(
                      pricing.roiDefaults.maintenanceSliderMax,
                      Math.max(0, inputs.monthlyMaintenanceCost)
                    )}
                    onChange={(e) =>
                      updateField(
                        "monthlyMaintenanceCost",
                        Number(e.target.value)
                      )
                    }
                    className="teranova-range mt-3 w-full"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Real-Time Calculated Outputs */}
          <div className="lg:col-span-5">
            <div className="glass-panel flex h-full flex-col justify-between rounded-3xl p-6 sm:p-8">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] tracking-[0.22em] text-[#00D9FF] uppercase">
                    Hypothetical Model Output ({pricing.currencyCode})
                  </span>
                  <span className="rounded-full border border-[#7957FF]/35 bg-[#7957FF]/12 px-2.5 py-0.5 font-mono text-[10px] text-[#C4B5FD]">
                    Estimate Only
                  </span>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                  <div className="rounded-2xl border border-[#F5F7FF]/10 bg-[#05070D]/80 p-4">
                    <div className="text-xs text-[#A4AEC4]">
                      Estimated Monthly Incremental Contribution
                    </div>
                    <div className="mt-1.5 font-display text-2xl font-semibold text-[#F5F7FF]">
                      {formatMoney(outputs.monthlyIncrementalContribution)}
                      <span className="ml-1 text-xs font-normal text-[#A4AEC4]">
                        / month
                      </span>
                    </div>
                    <div className="mt-1 font-mono text-[10px] text-[#A4AEC4]/80">
                      Net after maintenance:{" "}
                      {formatMoney(outputs.monthlyNetContribution)} / mo
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-[#F5F7FF]/10 bg-[#05070D]/80 p-4">
                      <div className="text-xs text-[#A4AEC4]">
                        Est. Break-Even Customers
                      </div>
                      <div className="mt-1.5 font-display text-2xl font-semibold text-[#00D9FF]">
                        {outputs.breakEvenCustomers !== null
                          ? outputs.breakEvenCustomers
                          : "N/A"}
                      </div>
                      <div className="mt-1 font-mono text-[10px] text-[#A4AEC4]/75">
                        One-time build recovery
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[#F5F7FF]/10 bg-[#05070D]/80 p-4">
                      <div className="text-xs text-[#A4AEC4]">
                        Est. Payback Period
                      </div>
                      <div className="mt-1.5 font-display text-2xl font-semibold text-[#7957FF]">
                        {outputs.paybackPeriodMonths !== null
                          ? `${outputs.paybackPeriodMonths} mo`
                          : "Not reached"}
                      </div>
                      <div className="mt-1 font-mono text-[10px] text-[#A4AEC4]/75">
                        Net of maintenance
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#3478F6]/30 bg-gradient-to-br from-[#3478F6]/16 via-[#0B1224] to-[#05070D] p-5">
                    <div className="text-xs text-[#A4AEC4]">
                      Estimated Year-1 Net Contribution After Build &amp;
                      Maintenance Costs
                    </div>
                    <div className="mt-2 font-display text-3xl font-semibold text-[#F5F7FF]">
                      {formatMoney(outputs.annualContributionAfterCosts)}
                    </div>
                    <div className="mt-1 font-mono text-[10px] text-[#A4AEC4]">
                      Contribution per customer:{" "}
                      {formatMoney(outputs.contributionPerCustomer)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <div className="flex items-start gap-2 rounded-xl border border-[#F5F7FF]/10 bg-[#05070D]/70 p-3.5 text-xs leading-relaxed text-[#A4AEC4]">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#00D9FF]" />
                  <span>
                    <strong className="text-[#F5F7FF]">Disclaimer:</strong>{" "}
                    Figures shown are hypothetical arithmetic estimates based
                    solely on your inputs — not promised or guaranteed revenue
                    or lead generation outcomes.
                  </span>
                </div>

                <Link
                  href={`/contact?intent=free-homepage-demo&country=${encodeURIComponent(
                    pricing.countryName
                  )}`}
                  className="btn-teranova-gradient flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-all hover:brightness-110"
                >
                  Get Your Free Personalised Homepage Demo
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
