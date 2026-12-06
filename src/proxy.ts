import { NextResponse, type NextRequest } from "next/server";
import {
  COUNTRY_PRICING_COOKIE_NAME,
  isRestrictedTerritory,
  isSupportedCountryIso,
} from "@/config/pricing-engine";

/**
 * Next.js 16 Proxy — Privacy-conscious server-side country detection.
 *
 * - Reads trusted edge geolocation headers (`x-vercel-ip-country`, `cf-ipcountry`, `x-country-code`).
 * - Never requests GPS, never performs forced geographical redirects, and never blocks crawlers.
 * - Respects persistent manual override cookie (`tn_pricing_country`) with highest priority.
 */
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

export function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);

  // 1. Read trusted country-level geolocation headers (Vercel edge primary)
  const rawGeoIso = normalizeIso(
    request.headers.get("x-vercel-ip-country") ||
      request.headers.get("cf-ipcountry") ||
      request.headers.get("x-country-code") ||
      request.headers.get("x-geo-country")
  );

  // 2. Determine detected pricing ISO (supported country or INTL fallback)
  const restricted = isRestrictedTerritory(rawGeoIso);
  const detectedIso =
    rawGeoIso && isSupportedCountryIso(rawGeoIso) ? rawGeoIso : "INTL";

  // 3. Check persistent manual user preference cookie
  const cookieIso = normalizeIso(
    request.cookies.get(COUNTRY_PRICING_COOKIE_NAME)?.value
  );
  const hasValidManualCookie = Boolean(
    cookieIso && (cookieIso === "INTL" || isSupportedCountryIso(cookieIso))
  );

  const activeIso = hasValidManualCookie && cookieIso ? cookieIso : detectedIso;
  const source = hasValidManualCookie
    ? "manual"
    : rawGeoIso
      ? isSupportedCountryIso(rawGeoIso)
        ? "geo_header"
        : "geo_fallback"
      : "default_fallback";

  requestHeaders.set("x-tn-detected-raw-iso", rawGeoIso ?? "");
  requestHeaders.set("x-tn-detected-country", detectedIso);
  requestHeaders.set("x-tn-active-country", activeIso);
  requestHeaders.set("x-tn-country-source", source);
  requestHeaders.set("x-tn-restricted-territory", restricted ? "1" : "0");

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  // Ensure CDN caches vary properly when geolocation header or manual cookie differs
  response.headers.append("Vary", "x-vercel-ip-country");

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all page & API routes except static assets, images, 3D models, videos,
     * robots.txt, sitemap.xml and BingSiteAuth.xml.
     */
    "/((?!_next/static|_next/image|favicon\\.ico|robots\\.txt|sitemap\\.xml|BingSiteAuth\\.xml|images/|models/|videos/).*)",
  ],
};
