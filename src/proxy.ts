import { NextResponse, type NextRequest } from "next/server";
import {
  COUNTRY_PRICING_COOKIE_NAME,
  isRestrictedTerritory,
  isSupportedCountryIso,
} from "@/config/pricing-engine";

/**
 * Next.js 16 Proxy — Hardened server-side country detection & cache isolation.
 *
 * Security invariants:
 * 1. Strips any client-forged internal `x-tn-*` headers before setting authoritative values.
 * 2. Trusts ONLY the verified deployment boundary geo header:
 *    - On Vercel (`VERCEL=1`): strictly `x-vercel-ip-country` (edge-overwritten, unforgeable).
 *    - If `TRUSTED_GEO_PROVIDER=cloudflare`: strictly `cf-ipcountry`.
 *    - Local non-Vercel simulation: `x-vercel-ip-country` ONLY when `ALLOW_SIMULATED_GEO_HEADERS=1`
 *      or `NODE_ENV !== "production"`. Untrusted `x-geo-country` / `x-country-code` are IGNORED.
 * 3. Prevents cross-country CDN cache contamination via `Vary: x-vercel-ip-country, Cookie`
 *    and `Cache-Control: private, no-store` whenever a manual preference cookie or sensitive
 *    route (`/pay`, `/api/quotations`, `/api/payments`, `/api/commercial`) is accessed.
 * 4. Never requests GPS, never performs forced geographical redirects, and preserves SEO crawlability.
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

export function extractTrustedGeoIso(headers: Headers): string | null {
  const isVercel = process.env.VERCEL === "1";
  const provider = process.env.TRUSTED_GEO_PROVIDER?.trim().toLowerCase();

  if (isVercel) {
    return normalizeIso(headers.get("x-vercel-ip-country"));
  }

  if (provider === "cloudflare") {
    return normalizeIso(headers.get("cf-ipcountry"));
  }

  // Outside verified edge boundaries, accept simulated `x-vercel-ip-country` ONLY in
  // development/test or when explicitly opted in via ALLOW_SIMULATED_GEO_HEADERS=1.
  if (
    process.env.ALLOW_SIMULATED_GEO_HEADERS === "1" ||
    process.env.NODE_ENV !== "production"
  ) {
    return normalizeIso(headers.get("x-vercel-ip-country"));
  }

  return null;
}

export function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);

  // 1. Strip any spoofed internal x-tn-* headers sent by untrusted clients
  requestHeaders.delete("x-tn-detected-raw-iso");
  requestHeaders.delete("x-tn-detected-country");
  requestHeaders.delete("x-tn-active-country");
  requestHeaders.delete("x-tn-country-source");
  requestHeaders.delete("x-tn-restricted-territory");

  // 2. Read ONLY trusted boundary geolocation header
  const rawGeoIso = extractTrustedGeoIso(request.headers);
  const restricted = isRestrictedTerritory(rawGeoIso);
  const detectedIso =
    rawGeoIso && isSupportedCountryIso(rawGeoIso) ? rawGeoIso : "INTL";

  // 3. Check persistent manual display-preference cookie (never used as proof of billing country)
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

  // Prevent cross-country & cross-session CDN cache contamination.
  // Note: Next.js 16 App Router overwrites `Vary` on SSR HTML responses with RSC vary tokens,
  // so we explicitly enforce `CDN-Cache-Control` / `Vercel-CDN-Cache-Control: private, no-store`
  // alongside `Vary: x-vercel-ip-country, Cookie` (preserved on API routes) and `Cache-Control: private, no-store`.
  response.headers.append("Vary", "x-vercel-ip-country, Cookie");
  response.headers.set("CDN-Cache-Control", "private, no-store");
  response.headers.set("Vercel-CDN-Cache-Control", "private, no-store");

  const pathname = request.nextUrl.pathname;
  const isSensitivePath =
    pathname.startsWith("/pay") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/demo") ||
    pathname.startsWith("/api/quotations") ||
    pathname.startsWith("/api/payments") ||
    pathname.startsWith("/api/commercial") ||
    pathname.startsWith("/api/pricing") ||
    pathname.startsWith("/api/demo-requests") ||
    pathname.startsWith("/api/demo") ||
    pathname.startsWith("/api/admin");

  if (isSensitivePath || hasValidManualCookie) {
    response.headers.set("Cache-Control", "private, no-store, max-age=0");
  }

  if (
    pathname.startsWith("/pay") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/demo") ||
    pathname.startsWith("/api/quotations") ||
    pathname.startsWith("/api/demo") ||
    pathname.startsWith("/api/admin")
  ) {
    response.headers.set("Referrer-Policy", "no-referrer");
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|robots\\.txt|sitemap\\.xml|llms\\.txt|BingSiteAuth\\.xml|tn7c9e2a4b8f1d6c3e9a5b2d8f4a7c1e3\\.txt|images/|models/|videos/).*)",
  ],
};
