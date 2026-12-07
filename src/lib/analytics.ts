"use client";

export type ConsentState = "granted" | "denied" | "unset";

export const CONSENT_STORAGE_KEY = "teranova_analytics_consent_v1";
export const ATTRIBUTION_STORAGE_KEY = "teranova_attribution_v1";

export interface LeadAttribution {
  landingPage: string;
  referrer: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  utmTerm: string;
  capturedAt: string;
}

export type AnalyticsEventName =
  | "service_page_view"
  | "market_page_view"
  | "portfolio_interaction"
  | "pricing_interaction"
  | "audit_form_start"
  | "audit_submitted_confirmed"
  | "contact_form_start"
  | "contact_submitted_confirmed"
  | "partnership_form_start"
  | "partnership_submitted_confirmed"
  | "whatsapp_click"
  | "email_click"
  | "tool_completed"
  | "quote_requested"
  | "free_demo_cta_clicked"
  | "package_selected"
  | "discovery_form_started"
  | "step_completed"
  | "form_abandoned"
  | "draft_resumed"
  | "demo_request_submitted"
  | "demo_viewed"
  | "feedback_submitted"
  | "demo_approved";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

export function readConsentState(): ConsentState {
  if (typeof window === "undefined") return "unset";
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (val === "granted" || val === "denied") return val;
    return "unset";
  } catch {
    return "unset";
  }
}

export function writeConsentState(state: "granted" | "denied"): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, state);
    window.dispatchEvent(new CustomEvent("teranova:consent-change", { detail: state }));
  } catch {
    // Ignore storage restriction errors
  }
}

/**
 * Captures first-touch non-sensitive attribution metadata on landing.
 * Contains zero PII (no names, emails, phones, or message bodies).
 */
export function captureAttributionIfMissing(): LeadAttribution | null {
  if (typeof window === "undefined") return null;
  try {
    const existingRaw = window.sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    const params = new URLSearchParams(window.location.search);
    const hasUtm =
      params.has("utm_source") ||
      params.has("utm_medium") ||
      params.has("utm_campaign") ||
      params.has("utm_content") ||
      params.has("utm_term");

    if (existingRaw && !hasUtm) {
      return JSON.parse(existingRaw) as LeadAttribution;
    }

    const attribution: LeadAttribution = {
      landingPage: window.location.pathname || "/",
      referrer: document.referrer || "direct",
      utmSource: params.get("utm_source") || "",
      utmMedium: params.get("utm_medium") || "",
      utmCampaign: params.get("utm_campaign") || "",
      utmContent: params.get("utm_content") || "",
      utmTerm: params.get("utm_term") || "",
      capturedAt: new Date().toISOString(),
    };

    window.sessionStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(attribution));
    return attribution;
  } catch {
    return null;
  }
}

export function getStoredAttribution(): LeadAttribution {
  if (typeof window === "undefined") {
    return {
      landingPage: "/",
      referrer: "direct",
      utmSource: "",
      utmMedium: "",
      utmCampaign: "",
      utmContent: "",
      utmTerm: "",
      capturedAt: "",
    };
  }
  const existing = captureAttributionIfMissing();
  if (existing) return existing;
  return {
    landingPage: window.location.pathname || "/",
    referrer: document.referrer || "direct",
    utmSource: "",
    utmMedium: "",
    utmCampaign: "",
    utmContent: "",
    utmTerm: "",
    capturedAt: new Date().toISOString(),
  };
}

/**
 * Fires privacy-safe, non-PII analytics events ONLY when:
 * 1) User has explicitly granted analytics consent, AND
 * 2) An approved analytics endpoint (GA4 / Clarity) is configured by the owner.
 *
 * Conversion events (`*_submitted_confirmed`) must only be invoked after HTTP 201 backend confirmation.
 */
export function trackAnalyticsEvent(
  eventName: AnalyticsEventName,
  params: Record<string, string | number | boolean> = {}
): void {
  if (typeof window === "undefined") return;
  const storedConsent = readConsentState();
  const effectiveConsent =
    storedConsent === "unset"
      ? document.documentElement?.dataset?.tnAnalyticsConsent || "denied"
      : storedConsent;
  if (effectiveConsent !== "granted") return;

  // Strip any accidental PII keys defensively
  const safeParams: Record<string, string | number | boolean> = {};
  const forbiddenKeys = new Set(["email", "name", "phone", "requirements", "notes", "message"]);
  for (const [k, v] of Object.entries(params)) {
    if (!forbiddenKeys.has(k.toLowerCase())) {
      safeParams[k] = v;
    }
  }

  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, safeParams);
  }
  if (typeof window.clarity === "function") {
    window.clarity("event", eventName);
  }
}
