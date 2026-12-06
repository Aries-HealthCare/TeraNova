"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  ChevronDown,
  Globe2,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import {
  getAllSelectableCountries,
  type CountryPricingRecord,
  type MarketRegion,
} from "@/config/pricing-engine";
import { usePricing } from "@/components/pricing/PricingProvider";
import { cn } from "@/lib/utils";

const REGION_ORDER: MarketRegion[] = [
  "North America",
  "Europe",
  "Middle East",
  "Asia-Pacific",
  "Africa",
  "Latin America",
  "International",
];

export function CountrySelector({
  variant = "navbar",
  className,
}: {
  variant?: "navbar" | "banner" | "mobile";
  className?: string;
}) {
  const {
    pricing,
    detectedPricing,
    detectedRawIso,
    isManualOverride,
    isRestricted,
    setCountryIso,
    resetToDetected,
  } = usePricing();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const allCountries = useMemo(() => getAllSelectableCountries(), []);

  const groupedCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? allCountries.filter(
          (c) =>
            c.countryName.toLowerCase().includes(q) ||
            c.shortName.toLowerCase().includes(q) ||
            c.isoCode.toLowerCase().includes(q) ||
            c.currencyCode.toLowerCase().includes(q) ||
            c.region.toLowerCase().includes(q)
        )
      : allCountries;

    return REGION_ORDER.map((region) => ({
      region,
      items: filtered.filter((c) => c.region === region),
    })).filter((g) => g.items.length > 0);
  }, [allCountries, query]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, [open]);

  function handleSelect(record: CountryPricingRecord) {
    setCountryIso(record.isoCode);
    setOpen(false);
    setQuery("");
  }

  const dropdownPanel = (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-label="Select country and regional currency"
          initial={{ opacity: 0, y: 10, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 6, scale: 0.985 }}
          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            "gold-hero-panel z-[80] overflow-hidden rounded-2xl border border-[#D4AF37]/45 bg-[#060A18]/98 shadow-[0_28px_80px_rgba(0,0,0,0.92)] backdrop-blur-2xl",
            variant === "navbar"
              ? "absolute right-0 top-full mt-2.5 w-[350px] max-w-[calc(100vw-1.5rem)]"
              : variant === "mobile"
                ? "mt-2 w-full"
                : "absolute right-0 top-full mt-2.5 w-[380px] max-w-[calc(100vw-2rem)]"
          )}
        >
          {/* Header & Search */}
          <div className="border-b border-[#D4AF37]/20 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#FFD36A] uppercase">
                <Globe2 className="h-3.5 w-3.5" />
                Regional Pricing Market
              </div>
              <button
                type="button"
                aria-label="Close country selector"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1 text-[#A4AEC4] hover:bg-white/5 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="relative mt-2.5">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#FFD36A]"
              />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search country, ISO or currency (e.g. UK, EUR, AED)..."
                aria-label="Search country or currency"
                className="w-full rounded-xl border border-[#D4AF37]/30 bg-[#05070D] py-2 pl-8 pr-3 text-xs text-white placeholder-[#A4AEC4]/60 focus:border-[#00D9FF] focus:outline-none"
              />
            </div>

            {/* Auto-Detected Status & Reset */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#F5F7FF]/10 bg-[#081326]/75 px-2.5 py-1.5 text-[11px]">
              <span className="text-[#C5CEE0]">
                Detected:{" "}
                <strong className="text-white">
                  {detectedPricing.flag} {detectedPricing.shortName} (
                  {detectedPricing.currencyCode})
                </strong>
                {detectedRawIso && detectedPricing.isoCode === "INTL" && (
                  <span className="ml-1 text-[#A4AEC4]">[{detectedRawIso}]</span>
                )}
              </span>

              {isManualOverride && (
                <button
                  type="button"
                  onClick={() => {
                    resetToDetected();
                    setOpen(false);
                  }}
                  className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-[#00D9FF] hover:underline"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Grouped Scrollable Country List */}
          <div className="max-h-[320px] overflow-y-auto p-2">
            {groupedCountries.length === 0 ? (
              <div className="px-3 py-6 text-center text-xs text-[#A4AEC4]">
                No matching market found for &ldquo;{query}&rdquo;. Select{" "}
                <button
                  type="button"
                  onClick={() => {
                    setCountryIso("INTL");
                    setOpen(false);
                    setQuery("");
                  }}
                  className="font-semibold text-[#FFD36A] underline"
                >
                  International (USD)
                </button>{" "}
                for a custom quotation.
              </div>
            ) : (
              groupedCountries.map((group) => (
                <div key={group.region} className="mb-2 last:mb-0">
                  <div className="px-2.5 py-1 font-mono text-[9.5px] font-semibold tracking-[0.18em] text-[#FFD36A]/85 uppercase">
                    {group.region}
                  </div>
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const active = item.isoCode === pricing.isoCode;
                      const isDetected = item.isoCode === detectedPricing.isoCode;
                      return (
                        <button
                          key={item.isoCode}
                          type="button"
                          onClick={() => handleSelect(item)}
                          data-country-iso={item.isoCode}
                          className={cn(
                            "flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-colors",
                            active
                              ? "border border-[#FFD36A]/55 bg-[#D4AF37]/18 text-white"
                              : "border border-transparent text-[#D8DEE8] hover:bg-[#D4AF37]/10 hover:text-white"
                          )}
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span aria-hidden="true" className="text-base leading-none">
                              {item.flag}
                            </span>
                            <div className="min-w-0">
                              <div className="truncate font-medium">
                                {item.countryName}
                                {isDetected && (
                                  <span className="ml-1.5 rounded bg-[#00D9FF]/15 px-1.5 py-0.5 font-mono text-[9px] text-[#00D9FF]">
                                    Detected
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-1.5">
                            <span className="font-mono text-[10.5px] font-semibold text-[#FFD36A]">
                              {item.currencyCode}
                            </span>
                            {active && (
                              <Check className="h-3.5 w-3.5 text-[#00D9FF]" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="border-t border-[#D4AF37]/20 bg-[#050814]/90 px-3.5 py-2.5 text-[10.5px] leading-relaxed text-[#A4AEC4]">
            Browsing preference is saved automatically. Final business region is
            verified during written quotation approval.
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (variant === "navbar") {
    return (
      <div ref={containerRef} className={cn("relative", className)}>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-label={`Regional pricing selector: ${pricing.countryName} (${pricing.currencyCode})`}
          data-testid="navbar-country-selector"
          className={cn(
            "inline-flex h-8 items-center gap-1 rounded-full border px-2 text-xs font-medium transition-all min-[360px]:h-9 min-[360px]:gap-1.5 min-[360px]:px-2.5 sm:px-3",
            open
              ? "border-[#FFD36A] bg-[#D4AF37]/20 text-white"
              : "border-[#D4AF37]/45 bg-[#081326]/90 text-[#FFF1C6] hover:border-[#FFD36A] hover:text-white"
          )}
        >
          <span aria-hidden="true" className="text-xs leading-none sm:text-sm">
            {pricing.flag}
          </span>
          <span className="hidden font-mono text-[11px] font-semibold sm:inline">
            {pricing.isoCode}
          </span>
          <span className="font-mono text-[10px] text-[#FFD36A] min-[360px]:text-[11px]">
            {pricing.currencyCode}
          </span>
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "h-3 w-3 text-[#FFD36A] transition-transform",
              open && "rotate-180"
            )}
          />
        </button>
        {dropdownPanel}
      </div>
    );
  }

  if (variant === "mobile") {
    return (
      <div ref={containerRef} className={cn("relative", className)}>
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="flex w-full items-center justify-between rounded-xl border border-[#D4AF37]/35 bg-[#081326]/90 px-3.5 py-2.5 text-sm text-[#FFF1C6]"
        >
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="text-base">
              {pricing.flag}
            </span>
            <span className="font-medium text-white">{pricing.countryName}</span>
            <span className="font-mono text-xs text-[#FFD36A]">
              ({pricing.currencyCode})
            </span>
          </span>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-[#FFD36A] transition-transform",
              open && "rotate-180"
            )}
          />
        </button>
        {dropdownPanel}
      </div>
    );
  }

  // Executive Banner variant for Pricing Page & Pricing Section
  return (
    <div
      ref={containerRef}
      data-testid="pricing-country-banner"
      className={cn(
        "relative mx-auto max-w-5xl rounded-2xl border border-[#D4AF37]/35 bg-[#081326]/85 px-4 py-3.5 shadow-[0_16px_45px_-24px_rgba(212,175,55,0.4)] backdrop-blur-md sm:px-6",
        className
      )}
    >
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="gold-icon-tile flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl">
            <span aria-hidden="true">{pricing.flag}</span>
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display text-sm font-bold text-white sm:text-base">
                Showing {pricing.countryName} Pricing ({pricing.currencyCode})
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#00D9FF]/35 bg-[#00D9FF]/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#00D9FF]">
                <Sparkles className="h-2.5 w-2.5" />
                {isManualOverride
                  ? "Manual Selection"
                  : pricing.verificationStatus === "international_fallback"
                    ? "International Benchmark"
                    : "Auto-Detected Market"}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#C5CEE0]">
              {pricing.taxDisplay.shortLabel}
              {pricing.verificationStatus === "international_fallback" && (
                <span className="ml-1.5 text-[#FFD36A]">
                  — Select your country or request a localised written quotation.
                </span>
              )}
            </p>
            {isRestricted && (
              <p className="mt-1 text-[11px] text-amber-300">
                Note: Service availability for this territory requires export &amp;
                payment compliance review prior to quotation approval.
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
          {isManualOverride && (
            <button
              type="button"
              onClick={resetToDetected}
              className="inline-flex items-center gap-1 rounded-full border border-[#F5F7FF]/15 bg-[#050814] px-3 py-2 text-[11px] font-medium text-[#A4AEC4] hover:border-[#00D9FF]/50 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" />
              Use Detected ({detectedPricing.shortName})
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-haspopup="dialog"
            data-testid="banner-country-selector-button"
            className="btn-gold-glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-[#FFF1C6]"
          >
            <Globe2 className="h-3.5 w-3.5 text-[#FFD36A]" />
            Change Country
            <ChevronDown
              className={cn(
                "h-3.5 w-3.5 text-[#FFD36A] transition-transform",
                open && "rotate-180"
              )}
            />
          </button>
        </div>
      </div>

      <div className="mt-2.5 flex items-center gap-1.5 border-t border-[#F5F7FF]/8 pt-2 text-[11px] text-[#A4AEC4]">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#FFD36A]" />
        <span>
          Market-researched regional pricing · Applicable business region is
          verified during written quotation approval without altering accepted
          quotes.
        </span>
      </div>

      {dropdownPanel}
    </div>
  );
}
