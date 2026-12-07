"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { ShieldCheck, X } from "lucide-react";
import {
  captureAttributionIfMissing,
  readConsentState,
  trackAnalyticsEvent,
  writeConsentState,
  type ConsentState,
} from "@/lib/analytics";

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || "";
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID?.trim() || "";
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID?.trim() || "";

function subscribeConsent(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("teranova:consent-change", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("teranova:consent-change", callback);
    window.removeEventListener("storage", callback);
  };
}

function getServerConsentSnapshot(): ConsentState {
  return "unset";
}

const STRICT_OPT_IN_COUNTRIES = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR",
  "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL",
  "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO",
  "GB", "CH",
]);

/**
 * Privacy-first consent & analytics provider (Google Consent Mode v2 + Microsoft Clarity):
 * - Captures non-PII first-touch attribution in sessionStorage.
 * - Strict opt-in default (`denied`) in GDPR / UK GDPR / Swiss jurisdictions (EEA, GB, CH).
 * - Privacy-safe cookieless-friendly measurement (`anonymize_ip: true`, ads/signals disabled)
 *   active outside opt-in jurisdictions unless the visitor declines via the banner.
 */
export function AnalyticsConsentManager({
  detectedCountryIso,
}: {
  detectedCountryIso?: string | null;
}) {
  const pathname = usePathname();
  const consent = useSyncExternalStore(
    subscribeConsent,
    readConsentState,
    getServerConsentSnapshot
  );

  const normalizedIso = detectedCountryIso?.trim().toUpperCase() || "";
  const requiresExplicitOptIn = STRICT_OPT_IN_COUNTRIES.has(normalizedIso);
  const effectiveGranted =
    consent === "granted" || (consent === "unset" && !requiresExplicitOptIn);
  const defaultAnalyticsMode = requiresExplicitOptIn ? "denied" : "granted";

  const hasGoogleTag = Boolean(GTM_ID || GA_MEASUREMENT_ID);
  const hasAnalyticsConfigured = Boolean(hasGoogleTag || CLARITY_ID);
  const bannerVisible = hasAnalyticsConfigured && consent === "unset";

  useEffect(() => {
    captureAttributionIfMissing();
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.dataset.tnAnalyticsConsent = effectiveGranted
      ? "granted"
      : "denied";
  }, [effectiveGranted]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (typeof window.gtag === "function") {
      window.gtag("consent", "update", {
        analytics_storage: effectiveGranted ? "granted" : "denied",
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
    }
    if (!effectiveGranted && typeof window.clarity === "function") {
      window.clarity("consent", false);
    }
  }, [effectiveGranted]);

  useEffect(() => {
    if (!pathname) return;
    if (pathname.startsWith("/services/")) {
      trackAnalyticsEvent("service_page_view", {
        service_slug: pathname.replace("/services/", ""),
      });
    } else if (pathname.startsWith("/markets/")) {
      trackAnalyticsEvent("market_page_view", {
        market_slug: pathname.replace("/markets/", ""),
      });
    }
  }, [pathname]);

  function handleConsent(choice: "granted" | "denied") {
    writeConsentState(choice);
  }

  return (
    <>
      {hasGoogleTag && (
        <>
          <Script id="teranova-consent-default" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('consent', 'default', {
                analytics_storage: '${defaultAnalyticsMode}',
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied',
                wait_for_update: 500
              });
              gtag('js', new Date());
            `}
          </Script>

          {GTM_ID && (
            <Script
              id="teranova-gtm-loader"
              src={`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID)}`}
              strategy="afterInteractive"
            />
          )}

          {GA_MEASUREMENT_ID && (
            <>
              <Script
                id="teranova-ga4-loader"
                src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`}
                strategy="afterInteractive"
              />
              <Script id="teranova-ga4-config" strategy="afterInteractive">
                {`
                  window.gtag && window.gtag('config', '${GA_MEASUREMENT_ID}', {
                    anonymize_ip: true,
                    allow_google_signals: false,
                    allow_ad_personalization_signals: false
                  });
                `}
              </Script>
            </>
          )}
        </>
      )}

      {effectiveGranted && CLARITY_ID && (
        <Script id="teranova-clarity-init" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "${CLARITY_ID}");
          `}
        </Script>
      )}

      {bannerVisible && !pathname?.endsWith("/live") && !pathname?.startsWith("/admin") && (
        <aside
          aria-label="Privacy and analytics preferences"
          className="fixed bottom-4 left-4 z-50 max-w-md rounded-2xl border border-[#D4AF37]/40 bg-[#070B19]/96 p-4 shadow-[0_24px_60px_rgba(0,0,0,0.9)] backdrop-blur-xl"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#FFD36A] uppercase">
              <ShieldCheck className="h-3.5 w-3.5" />
              Privacy &amp; Analytics Consent
            </div>
            <button
              type="button"
              aria-label="Decline analytics and dismiss banner"
              onClick={() => handleConsent("denied")}
              className="text-[#A4AEC4] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#D8DEE8]/88">
            We use privacy-first analytics (Consent Mode v2 — no personal form data
            is ever sent to analytics platforms) to improve international guides. See
            our{" "}
            <Link href="/privacy-policy" className="text-[#00D9FF] underline">
              Privacy Policy
            </Link>
            .
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleConsent("granted")}
              className="btn-teranova-gradient rounded-full px-4 py-1.5 text-xs font-semibold"
            >
              Accept Analytics
            </button>
            <button
              type="button"
              onClick={() => handleConsent("denied")}
              className="rounded-full border border-[#F5F7FF]/20 bg-[#05070D] px-4 py-1.5 text-xs font-medium text-[#D8DEE8] hover:border-[#FFD36A]/50 hover:text-white"
            >
              Essential Only
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
