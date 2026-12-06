import { cookies, headers } from "next/headers";
import {
  COUNTRY_PRICING_COOKIE_NAME,
  getCountryPricingByIso,
  isRestrictedTerritory,
  isSupportedCountryIso,
  type CountryPricingRecord,
} from "@/config/pricing-engine";
import { extractTrustedGeoIso } from "@/proxy";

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
 * Resolves display regional pricing purely on the server before initial SSR render.
 * - Trusts ONLY boundary-verified geolocation headers (never untrusted client headers).
 * - Preserves manual display preference cookie for browsing without treating it as billing proof.
 */
export async function resolveServerPricingContext(): Promise<ServerPricingContext> {
  const [hdrs, cookieStore] = await Promise.all([headers(), cookies()]);

  // Prefer proxy-sanitized header if present; otherwise re-extract strictly from trusted boundary header
  const proxyRawGeo = normalizeIso(hdrs.get("x-tn-detected-raw-iso"));
  const rawGeoIso = proxyRawGeo ?? extractTrustedGeoIso(hdrs);

  const isRestricted = isRestrictedTerritory(rawGeoIso);
  const detectedIso =
    rawGeoIso && isSupportedCountryIso(rawGeoIso) ? rawGeoIso : "INTL";

  const cookieIso = normalizeIso(
    cookieStore.get(COUNTRY_PRICING_COOKIE_NAME)?.value
  );
  const hasManualCookie = Boolean(
    cookieIso && (cookieIso === "INTL" || isSupportedCountryIso(cookieIso))
  );

  const activeIso = hasManualCookie && cookieIso ? cookieIso : detectedIso;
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
