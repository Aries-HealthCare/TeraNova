"use client";

import { CheckCircle2, Globe2, ShieldCheck, Sparkles } from "lucide-react";
import { usePricing } from "@/components/pricing/PricingProvider";
import { CountrySelector } from "@/components/pricing/CountrySelector";
import { getAuthoritativeDemoPackageSnapshot } from "@/lib/demo-validation";
import type { DemoPackageChoiceId } from "@/lib/demo-types";

const PACKAGE_OPTIONS: { id: DemoPackageChoiceId; label: string; shortTag: string }[] = [
  { id: "business-launch", label: "Business Launch", shortTag: "Starter Flagship" },
  { id: "business-accelerator", label: "Business Accelerator", shortTag: "Most Popular" },
  { id: "digital-transformation", label: "Digital Transformation", shortTag: "Enterprise / 3D" },
  { id: "not-sure", label: "Not Sure — Help Me Choose", shortTag: "Guided Advice" },
];

interface DemoPackageSummaryCardProps {
  selectedPackageId: DemoPackageChoiceId;
  onSelectPackage: (pkgId: DemoPackageChoiceId) => void;
  turnaroundNotice: string;
}

export function DemoPackageSummaryCard({
  selectedPackageId,
  onSelectPackage,
  turnaroundNotice,
}: DemoPackageSummaryCardProps) {
  const { pricing: activePricing } = usePricing();
  const snapshot = getAuthoritativeDemoPackageSnapshot(
    activePricing.isoCode,
    selectedPackageId
  );

  return (
    <aside
      data-testid="demo-package-summary"
      data-selected-package={selectedPackageId}
      data-active-country={activePricing.isoCode}
      data-active-currency={activePricing.currencyCode}
      className="rounded-3xl border border-[#D4AF37]/38 bg-[#080E1E]/90 p-5 shadow-[0_24px_70px_-24px_rgba(212,175,55,0.32)] backdrop-blur-xl sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/12 px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#FFD36A] uppercase">
          <Sparkles className="h-3 w-3" />
          Selected Package Summary
        </span>
        <CountrySelector variant="navbar" />
      </div>

      {/* Package Switcher — preserves entered form data */}
      <div className="mt-4 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Choose package">
        {PACKAGE_OPTIONS.map((opt) => {
          const active = opt.id === selectedPackageId;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onSelectPackage(opt.id)}
              className={`rounded-2xl border px-3 py-2.5 text-left transition-all ${
                active
                  ? "border-[#FFD36A] bg-[#D4AF37]/18 text-[#F5F7FF] shadow-[0_0_24px_-8px_rgba(212,175,55,0.65)]"
                  : "border-white/10 bg-white/[0.03] text-[#C8D1E3] hover:border-[#D4AF37]/40 hover:text-white"
              }`}
            >
              <div className="text-xs font-semibold leading-tight">{opt.label}</div>
              <div className="mt-0.5 text-[10px] text-[#FFD36A]/85">{opt.shortTag}</div>
            </button>
          );
        })}
      </div>

      {/* Free Demo vs Eventual Paid Package Distinction */}
      <div className="mt-5 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold tracking-wide text-emerald-300 uppercase">
            Today&apos;s Homepage Demo
          </span>
          <span className="rounded-full bg-emerald-400/20 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-200">
            100% FREE
          </span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-emerald-100/85">
          Zero upfront payment, no credit card required, and zero obligation to purchase.
        </p>
      </div>

      <div className="mt-4 rounded-2xl border border-[#D4AF37]/25 bg-[#05070D]/80 p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-[#9FAAC0]">
          <span className="inline-flex items-center gap-1.5">
            <Globe2 className="h-3.5 w-3.5 text-[#FFD36A]" />
            {snapshot.countryName} ({snapshot.currencyCode})
          </span>
          <span className="font-mono text-[10px] text-[#FFD36A]/90 uppercase">
            Full Build Reference
          </span>
        </div>
        <div className="mt-2 font-display text-xl font-bold text-[#F5F7FF]">
          {snapshot.packageName}
        </div>
        <div
          data-testid="demo-regional-starting-price"
          className="mt-1 font-mono text-2xl font-bold text-[#FFD36A]"
        >
          {snapshot.formattedStartingPrice}
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-[#9FAAC0]">
          {snapshot.taxDisclosure}
        </p>

        <ul className="mt-3 space-y-2 border-t border-white/10 pt-3">
          {snapshot.inclusions.map((inc) => (
            <li key={inc} className="flex items-start gap-2 text-xs text-[#D8DEE8]">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFD36A]" />
              <span>{inc}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 space-y-2 rounded-2xl border border-white/10 bg-white/[0.02] p-3.5 text-[11px] leading-relaxed text-[#A4AEC4]">
        <div className="flex items-center gap-1.5 font-semibold text-[#F5D58A]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#FFD36A]" />
          Free Demo Commercial Scope
        </div>
        <p>
          One personalised homepage concept for design evaluation. Source code, full multi-page
          development, domain transfer, and live payment obligations begin only after you approve
          the demo and explicitly accept a written regional quotation.
        </p>
        <p className="text-[#8D9BB5]">{turnaroundNotice}</p>
      </div>
    </aside>
  );
}
