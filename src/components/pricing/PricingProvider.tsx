"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  COUNTRY_PRICING_COOKIE_NAME,
  COUNTRY_PRICING_STORAGE_KEY,
  getCountryPricingByIso,
  type CountryPricingRecord,
} from "@/config/pricing-engine";
import {
  formatRegionalMoney,
  getLocalizedBudgetRanges,
  getLocalizedMaintenancePlans,
  getLocalizedPackages,
  type LocalizedMaintenanceOffer,
  type LocalizedPackageOffer,
} from "@/lib/quotation";
import type { PricingDetectionSource } from "@/lib/geo-pricing.server";

export interface InitialClientPricingState {
  activeIso: string;
  detectedIso: string;
  detectedRawIso: string | null;
  source: PricingDetectionSource;
  isManualOverride: boolean;
  isRestricted: boolean;
  enabledRazorpayCurrencies: string[];
}

interface PricingContextValue {
  pricing: CountryPricingRecord;
  detectedPricing: CountryPricingRecord;
  activeIso: string;
  detectedIso: string;
  detectedRawIso: string | null;
  source: PricingDetectionSource;
  isManualOverride: boolean;
  isRestricted: boolean;
  enabledRazorpayCurrencies: string[];
  packages: LocalizedPackageOffer[];
  maintenancePlans: LocalizedMaintenanceOffer[];
  budgetRanges: string[];
  formatMoney: (
    amount: number,
    options?: { showDecimals?: boolean; includeCode?: boolean }
  ) => string;
  setCountryIso: (isoCode: string) => void;
  resetToDetected: () => void;
}

const PricingContext = createContext<PricingContextValue | null>(null);

function writeClientCookie(value: string, maxAgeSeconds: number) {
  if (typeof document === "undefined") return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${COUNTRY_PRICING_COOKIE_NAME}=${encodeURIComponent(
    value
  )}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${secure}`;
}

export function PricingProvider({
  initialState,
  children,
}: {
  initialState: InitialClientPricingState;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [activeIso, setActiveIso] = useState<string>(initialState.activeIso);
  const [isManualOverride, setIsManualOverride] = useState<boolean>(
    initialState.isManualOverride
  );
  const [source, setSource] = useState<PricingDetectionSource>(
    initialState.source
  );

  const pricing = useMemo(() => getCountryPricingByIso(activeIso), [activeIso]);
  const detectedPricing = useMemo(
    () => getCountryPricingByIso(initialState.detectedIso),
    [initialState.detectedIso]
  );

  const packages = useMemo(() => getLocalizedPackages(pricing), [pricing]);
  const maintenancePlans = useMemo(
    () => getLocalizedMaintenancePlans(pricing),
    [pricing]
  );
  const budgetRanges = useMemo(
    () => getLocalizedBudgetRanges(pricing),
    [pricing]
  );

  const formatMoney = useCallback(
    (
      amount: number,
      options?: { showDecimals?: boolean; includeCode?: boolean }
    ) => formatRegionalMoney(amount, pricing, options),
    [pricing]
  );

  const setCountryIso = useCallback(
    (isoCode: string) => {
      const target = getCountryPricingByIso(isoCode);
      setActiveIso(target.isoCode);
      setIsManualOverride(true);
      setSource("manual");

      // Immediate client cookie + localStorage persistence
      writeClientCookie(target.isoCode, 60 * 60 * 24 * 180);
      try {
        window.localStorage.setItem(COUNTRY_PRICING_STORAGE_KEY, target.isoCode);
      } catch {
        // ignore storage quota / privacy mode errors
      }

      // Sync cookie server-side and refresh server components cleanly
      fetch("/api/pricing/preference", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ countryCode: target.isoCode }),
      })
        .then(() => router.refresh())
        .catch(() => undefined);
    },
    [router]
  );

  const resetToDetected = useCallback(() => {
    setActiveIso(initialState.detectedIso);
    setIsManualOverride(false);
    setSource(
      initialState.detectedRawIso
        ? initialState.detectedIso === "INTL"
          ? "geo_fallback"
          : "geo_header"
        : "default_fallback"
    );

    writeClientCookie("", 0);
    try {
      window.localStorage.removeItem(COUNTRY_PRICING_STORAGE_KEY);
    } catch {
      // ignore
    }

    fetch("/api/pricing/preference", { method: "DELETE" })
      .then(() => router.refresh())
      .catch(() => undefined);
  }, [initialState.detectedIso, initialState.detectedRawIso, router]);

  const value = useMemo<PricingContextValue>(
    () => ({
      pricing,
      detectedPricing,
      activeIso: pricing.isoCode,
      detectedIso: initialState.detectedIso,
      detectedRawIso: initialState.detectedRawIso,
      source,
      isManualOverride,
      isRestricted: initialState.isRestricted,
      enabledRazorpayCurrencies: initialState.enabledRazorpayCurrencies,
      packages,
      maintenancePlans,
      budgetRanges,
      formatMoney,
      setCountryIso,
      resetToDetected,
    }),
    [
      pricing,
      detectedPricing,
      initialState.detectedIso,
      initialState.detectedRawIso,
      initialState.isRestricted,
      initialState.enabledRazorpayCurrencies,
      source,
      isManualOverride,
      packages,
      maintenancePlans,
      budgetRanges,
      formatMoney,
      setCountryIso,
      resetToDetected,
    ]
  );

  return (
    <PricingContext.Provider value={value}>{children}</PricingContext.Provider>
  );
}

export function usePricing(): PricingContextValue {
  const ctx = useContext(PricingContext);
  if (!ctx) {
    throw new Error("usePricing must be used within a PricingProvider");
  }
  return ctx;
}
