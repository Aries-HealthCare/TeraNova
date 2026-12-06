import { cookies, headers } from "next/headers";
import {
  COUNTRY_PRICING_COOKIE_NAME,
  getCountryPricingByIso,
  isRestrictedTerritory,
  isSupportedCountryIso,
  type CountryPricingRecord,
} from "@/config/pricing-engine";

export type PricingDetectionSource =
  | "manual"
  | "geo_header"
  | "geo_fallback"
  | "default_fallback";

export interface ServerPricingContext {
  activeIso: string;
  detectedIso: string;
  detectedRawIso: string | null;
  source: PricingDetectionSource;
  isManualOverride: boolean;
  isRestricted: boolean;
  pricing: CountryPricingRecord;
  enabledRazorpayCurrencies: string[];
}

/**
 * Returns the exact set of Razorpay settlement currencies verified & enabled
 * on the active merchant account.
 *
 * Defaults strictly to ["USD", "INR"] (verified codebase baseline) so the system
 * NEVER silently attempts to charge an unverified currency or silently substitutes currencies.
 * Additional currencies (e.g. GBP, EUR, CAD, AUD, AED, SGD) can be enabled via
 * `RAZORPAY_ENABLED_CURRENCIES="USD,INR,GBP,EUR,..."` once verified on the Razorpay merchant account.
 */
export function getEnabledRazorpayCurrencies(): string[] {
  const raw = process.env.RAZORPAY_ENABLED_CURRENCIES?.trim();
  if (!raw) return ["USD", "INR"];
  const list = raw
    .split(",")
    .map((c) => c.trim().toUpperCase())
    .filter((c) => /^[A-Z]{3}$/.test(c));
  return list.length > 0 ? Array.from(new Set(list)) : ["USD", "INR"];
}

function normalizeIso(value?: string | null): string | null {
  if (!value) return null;
  const clean = value.trim().toUpperCase();
  if (clean === "INTL") return "INTL";
  if (clean === "UK") return "GB";
  if (/^[A-Z]{2}$/.test(clean) && clean !== "XX" && clean !== "T1") {
    return clean;
  }
  return null;
}

/**
 * Resolves the visitor's country pricing purely on the server before initial SSR render.
 * Guarantees zero flash of wrong USD pricing on initial HTML response.
 */
export async function resolveServerPricingContext(): Promise<ServerPricingContext> {
  const [hdrs, cookieStore] = await Promise.all([headers(), cookies()]);

  const rawGeoIso = normalizeIso(
    hdrs.get("x-tn-detected-raw-iso") ||
      hdrs.get("x-vercel-ip-country") ||
      hdrs.get("cf-ipcountry") ||
      hdrs.get("x-country-code") ||
      hdrs.get("x-geo-country")
  );

  const isRestricted =
    hdrs.get("x-tn-restricted-territory") === "1" ||
    isRestrictedTerritory(rawGeoIso);

  const detectedIso =
    rawGeoIso && isSupportedCountryIso(rawGeoIso) ? rawGeoIso : "INTL";

  const cookieIso = normalizeIso(
    cookieStore.get(COUNTRY_PRICING_COOKIE_NAME)?.value
  );
  const hasManualCookie = Boolean(
    cookieIso && (cookieIso === "INTL" || isSupportedCountryIso(cookieIso))
  );

  const headerActiveIso = normalizeIso(hdrs.get("x-tn-active-country"));

  const activeIso = hasManualCookie && cookieIso
    ? cookieIso
    : headerActiveIso && (headerActiveIso === "INTL" || isSupportedCountryIso(headerActiveIso))
      ? headerActiveIso
      : detectedIso;

  const isManualOverride = hasManualCookie;
  const source: PricingDetectionSource = isManualOverride
    ? "manual"
    : rawGeoIso
      ? isSupportedCountryIso(rawGeoIso)
        ? "geo_header"
        : "geo_fallback"
      : "default_fallback";

  const pricing = getCountryPricingByIso(activeIso);

  return {
    activeIso: pricing.isoCode,
    detectedIso,
    detectedRawIso: rawGeoIso,
    source,
    isManualOverride,
    isRestricted,
    pricing,
    enabledRazorpayCurrencies: getEnabledRazorpayCurrencies(),
  };
}
