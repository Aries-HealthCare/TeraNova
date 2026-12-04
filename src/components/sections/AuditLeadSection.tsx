"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  Lock,
  Mail,
  MessageCircle,
  Phone,
  Sparkles,
} from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/MotionPrimitives";
import { auditFormSchema } from "@/lib/validation";
import { industriesData } from "@/data/industries";
import { getWhatsAppUrl, siteConfig } from "@/config/site";

const COUNTRY_OPTIONS = [
  "United Kingdom",
  "United States",
  "Canada",
  "Australia",
  "United Arab Emirates",
  "Singapore",
  "India",
  "Other International",
];

const OBJECTIVE_OPTIONS = [
  "Generate more qualified website enquiries",
  "Elevate brand credibility for premium positioning",
  "Improve mobile usability and loading performance",
  "Launch a custom 3D / interactive showcase",
  "Integrate booking, CRM or AI automation workflows",
  "Rebuild an outdated website with clean technical SEO",
];

type FieldErrors = Partial<Record<string, string>>;

export function AuditLeadSection() {
  const renderedAtRef = useRef<number>(0);
  useEffect(() => {
    renderedAtRef.current = Date.now();
  }, []);
  const [formState, setFormState] = useState({
    name: "",
    businessName: "",
    country: "United Kingdom",
    email: "",
    websiteUrl: "",
    industry: industriesData[0].name,
    primaryObjective: OBJECTIVE_OPTIONS[0],
    phone: "",
    consent: false,
    honeypot: "",
  });

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [unconfiguredBackend, setUnconfiguredBackend] = useState(false);
  const [successInfo, setSuccessInfo] = useState<{
    leadId: string;
    message: string;
  } | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);
    setUnconfiguredBackend(false);
    setFieldErrors({});

    const parsed = auditFormSchema.safeParse({
      ...formState,
      formRenderedAt: renderedAtRef.current,
    });

    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formState,
          formRenderedAt: renderedAtRef.current,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        leadId?: string;
        message?: string;
        error?: string;
        code?: string;
        fieldErrors?: FieldErrors;
      };

      if (!response.ok || !data.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        if (response.status === 503 || data.code === "BACKEND_NOT_CONFIGURED") {
          setUnconfiguredBackend(true);
        }
        setServerError(
          data.error ||
            "We could not process your audit request right now. Please check your entries or try again."
        );
        return;
      }

      setSuccessInfo({
        leadId: data.leadId ?? "RECEIVED",
        message:
          data.message ||
          "Your Free Website Audit request has been recorded. We will review your website and send a clear written diagnostic report.",
      });
    } catch {
      setServerError(
        "A network error occurred while submitting your request. Please check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="website-audit"
      className="relative overflow-hidden border-t border-[#F5F7FF]/8 bg-[#080E1E] py-24 sm:py-28 lg:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_50%_at_25%_30%,rgba(0,217,255,0.11),transparent_65%),radial-gradient(ellipse_55%_45%_at_80%_75%,rgba(52,120,246,0.14),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          {/* Left Copy & Audit Breakdown */}
          <div className="lg:col-span-5">
            <Reveal>
              <SectionHeading
                eyebrow="Free Website Audit"
                title={
                  <>
                    Discover What Your Website{" "}
                    <span className="text-gradient-brand">Could Do Better.</span>
                  </>
                }
                description="Receive a practical, written diagnostic covering visual hierarchy, mobile responsiveness, technical SEO structure, Core Web Vitals bottlenecks and enquiry conversion friction — delivered cleanly in writing with zero mandatory sales calls."
              />
            </Reveal>

            <Reveal delay={0.1}>
              <div className="glass-panel mt-8 space-y-4 rounded-2xl p-6">
                <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-[#00D9FF] uppercase">
                  <Sparkles className="h-4 w-4" />
                  What Your Written Audit Covers
                </div>
                <ul className="space-y-3 text-sm text-[#A4AEC4]">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D9FF]" />
                    First-impression positioning, visual hierarchy &amp; CTA clarity
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D9FF]" />
                    Mobile responsiveness, navigation flow &amp; form friction
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D9FF]" />
                    Technical SEO structure, metadata &amp; speed opportunities
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D9FF]" />
                    Prioritized, actionable written recommendations
                  </li>
                </ul>
              </div>
            </Reveal>

            <Reveal delay={0.15}>
              <div className="mt-6 flex items-center gap-2.5 text-xs text-[#A4AEC4]">
                <Lock className="h-4 w-4 text-[#7957FF]" />
                <span>
                  Your details are never sold or shared with third-party brokers.
                  No phone call required.
                </span>
              </div>
            </Reveal>
          </div>

          {/* Right Audit Form */}
          <div className="lg:col-span-7">
            <div className="glass-panel-elevated rounded-3xl p-6 sm:p-8 lg:p-9">
              {successInfo ? (
                <div
                  role="status"
                  className="flex flex-col items-start rounded-2xl border border-[#00D9FF]/35 bg-[#05070D]/80 p-6 sm:p-8"
                >
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#00D9FF]/15 text-[#00D9FF]">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-semibold text-[#F5F7FF]">
                    Website Audit Request Received
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#A4AEC4]">
                    {successInfo.message}
                  </p>
                  <div className="mt-5 rounded-xl border border-[#F5F7FF]/12 bg-[#0B1224] px-4 py-2.5 font-mono text-xs text-[#00D9FF]">
                    Reference ID: {successInfo.leadId}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSuccessInfo(null);
                      setFormState({
                        name: "",
                        businessName: "",
                        country: "United Kingdom",
                        email: "",
                        websiteUrl: "",
                        industry: industriesData[0].name,
                        primaryObjective: OBJECTIVE_OPTIONS[0],
                        phone: "",
                        consent: false,
                        honeypot: "",
                      });
                      renderedAtRef.current = Date.now();
                    }}
                    className="mt-6 rounded-xl border border-[#F5F7FF]/15 px-4 py-2 text-xs font-medium text-[#F5F7FF] hover:border-[#00D9FF]/45"
                  >
                    Submit Another Website
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {/* Honeypot field — hidden from users */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="audit-company-ext">Leave this blank</label>
                    <input
                      id="audit-company-ext"
                      name="honeypot"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formState.honeypot}
                      onChange={(e) =>
                        setFormState((s) => ({ ...s, honeypot: e.target.value }))
                      }
                    />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="audit-name"
                        className="block text-xs font-medium tracking-wide text-[#F5F7FF]"
                      >
                        Your Name *
                      </label>
                      <input
                        id="audit-name"
                        name="name"
                        type="text"
                        required
                        autoComplete="name"
                        placeholder="Alex Morgan"
                        value={formState.name}
                        onChange={(e) =>
                          setFormState((s) => ({ ...s, name: e.target.value }))
                        }
                        aria-invalid={Boolean(fieldErrors.name)}
                        className="mt-2 w-full rounded-xl border border-[#F5F7FF]/14 bg-[#05070D]/90 px-4 py-3 text-sm text-[#F5F7FF] placeholder-[#A4AEC4]/45 focus:border-[#00D9FF] focus:outline-none"
                      />
                      {fieldErrors.name && (
                        <p className="mt-1.5 text-xs text-rose-400">
                          {fieldErrors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="audit-business"
                        className="block text-xs font-medium tracking-wide text-[#F5F7FF]"
                      >
                        Business Name *
                      </label>
                      <input
                        id="audit-business"
                        name="businessName"
                        type="text"
                        required
                        autoComplete="organization"
                        placeholder="Northstar Advisory Ltd."
                        value={formState.businessName}
                        onChange={(e) =>
                          setFormState((s) => ({
                            ...s,
                            businessName: e.target.value,
                          }))
                        }
                        aria-invalid={Boolean(fieldErrors.businessName)}
                        className="mt-2 w-full rounded-xl border border-[#F5F7FF]/14 bg-[#05070D]/90 px-4 py-3 text-sm text-[#F5F7FF] placeholder-[#A4AEC4]/45 focus:border-[#00D9FF] focus:outline-none"
                      />
                      {fieldErrors.businessName && (
                        <p className="mt-1.5 text-xs text-rose-400">
                          {fieldErrors.businessName}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="audit-email"
                        className="block text-xs font-medium tracking-wide text-[#F5F7FF]"
                      >
                        Business Email *
                      </label>
                      <input
                        id="audit-email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="alex@company.com"
                        value={formState.email}
                        onChange={(e) =>
                          setFormState((s) => ({ ...s, email: e.target.value }))
                        }
                        aria-invalid={Boolean(fieldErrors.email)}
                        className="mt-2 w-full rounded-xl border border-[#F5F7FF]/14 bg-[#05070D]/90 px-4 py-3 text-sm text-[#F5F7FF] placeholder-[#A4AEC4]/45 focus:border-[#00D9FF] focus:outline-none"
                      />
                      {fieldErrors.email && (
                        <p className="mt-1.5 text-xs text-rose-400">
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="audit-country"
                        className="block text-xs font-medium tracking-wide text-[#F5F7FF]"
                      >
                        Country *
                      </label>
                      <select
                        id="audit-country"
                        name="country"
                        value={formState.country}
                        onChange={(e) =>
                          setFormState((s) => ({
                            ...s,
                            country: e.target.value,
                          }))
                        }
                        className="mt-2 w-full rounded-xl border border-[#F5F7FF]/14 bg-[#05070D]/90 px-4 py-3 text-sm text-[#F5F7FF] focus:border-[#00D9FF] focus:outline-none"
                      >
                        {COUNTRY_OPTIONS.map((c) => (
                          <option key={c} value={c} className="bg-[#0B1224]">
                            {c}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.country && (
                        <p className="mt-1.5 text-xs text-rose-400">
                          {fieldErrors.country}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="audit-url"
                        className="block text-xs font-medium tracking-wide text-[#F5F7FF]"
                      >
                        Existing Website URL *
                      </label>
                      <input
                        id="audit-url"
                        name="websiteUrl"
                        type="url"
                        required
                        placeholder="https://yourbusiness.com"
                        value={formState.websiteUrl}
                        onChange={(e) =>
                          setFormState((s) => ({
                            ...s,
                            websiteUrl: e.target.value,
                          }))
                        }
                        aria-invalid={Boolean(fieldErrors.websiteUrl)}
                        className="mt-2 w-full rounded-xl border border-[#F5F7FF]/14 bg-[#05070D]/90 px-4 py-3 text-sm text-[#F5F7FF] placeholder-[#A4AEC4]/45 focus:border-[#00D9FF] focus:outline-none"
                      />
                      {fieldErrors.websiteUrl && (
                        <p className="mt-1.5 text-xs text-rose-400">
                          {fieldErrors.websiteUrl}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="audit-industry"
                        className="block text-xs font-medium tracking-wide text-[#F5F7FF]"
                      >
                        Industry *
                      </label>
                      <select
                        id="audit-industry"
                        name="industry"
                        value={formState.industry}
                        onChange={(e) =>
                          setFormState((s) => ({
                            ...s,
                            industry: e.target.value,
                          }))
                        }
                        className="mt-2 w-full rounded-xl border border-[#F5F7FF]/14 bg-[#05070D]/90 px-4 py-3 text-sm text-[#F5F7FF] focus:border-[#00D9FF] focus:outline-none"
                      >
                        {industriesData.map((ind) => (
                          <option
                            key={ind.slug}
                            value={ind.name}
                            className="bg-[#0B1224]"
                          >
                            {ind.name}
                          </option>
                        ))}
                        <option value="Other" className="bg-[#0B1224]">
                          Other Industry
                        </option>
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="audit-objective"
                        className="block text-xs font-medium tracking-wide text-[#F5F7FF]"
                      >
                        Primary Website Objective *
                      </label>
                      <select
                        id="audit-objective"
                        name="primaryObjective"
                        value={formState.primaryObjective}
                        onChange={(e) =>
                          setFormState((s) => ({
                            ...s,
                            primaryObjective: e.target.value,
                          }))
                        }
                        className="mt-2 w-full rounded-xl border border-[#F5F7FF]/14 bg-[#05070D]/90 px-4 py-3 text-sm text-[#F5F7FF] focus:border-[#00D9FF] focus:outline-none"
                      >
                        {OBJECTIVE_OPTIONS.map((obj) => (
                          <option key={obj} value={obj} className="bg-[#0B1224]">
                            {obj}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="audit-phone"
                        className="block text-xs font-medium tracking-wide text-[#F5F7FF]"
                      >
                        Phone Number{" "}
                        <span className="font-normal text-[#A4AEC4]">
                          (Optional)
                        </span>
                      </label>
                      <input
                        id="audit-phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="+1 / +44 / +61 (optional)"
                        value={formState.phone}
                        onChange={(e) =>
                          setFormState((s) => ({ ...s, phone: e.target.value }))
                        }
                        className="mt-2 w-full rounded-xl border border-[#F5F7FF]/14 bg-[#05070D]/90 px-4 py-3 text-sm text-[#F5F7FF] placeholder-[#A4AEC4]/45 focus:border-[#00D9FF] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Consent & Privacy */}
                  <div>
                    <label className="flex items-start gap-3 text-xs leading-relaxed text-[#A4AEC4]">
                      <input
                        type="checkbox"
                        checked={formState.consent}
                        onChange={(e) =>
                          setFormState((s) => ({
                            ...s,
                            consent: e.target.checked,
                          }))
                        }
                        className="mt-0.5 h-4 w-4 rounded border-[#F5F7FF]/25 bg-[#05070D] accent-[#3478F6]"
                      />
                      <span>
                        I consent to TeraNova Infotech reviewing the submitted
                        website URL and replying in writing regarding my audit
                        request in accordance with the{" "}
                        <Link
                          href="/privacy-policy"
                          className="text-[#00D9FF] underline"
                        >
                          Privacy Policy
                        </Link>
                        .
                      </span>
                    </label>
                    {fieldErrors.consent && (
                      <p className="mt-1.5 text-xs text-rose-400">
                        {fieldErrors.consent}
                      </p>
                    )}
                  </div>

                  {serverError && (
                    <div
                      role="alert"
                      className="flex items-start gap-3 rounded-xl border border-rose-500/35 bg-rose-950/35 p-4 text-xs leading-relaxed text-rose-200"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                      <div>
                        <p>{serverError}</p>
                        <div className="mt-2.5 flex flex-wrap items-center gap-2 text-[#F5F7FF]">
                          <a
                            href={getWhatsAppUrl(
                              `Hi TeraNova Infotech, please send me a Free Website Audit.\n• Country: ${formState.country}\n• Business: ${formState.businessName || "N/A"}\n• Website: ${formState.websiteUrl || "N/A"}\n• Goal: ${formState.primaryObjective}`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#25D366]/50 bg-[#25D366]/20 px-3 py-1 text-xs font-medium text-[#86EFAC] hover:bg-[#25D366]/30"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            WhatsApp ({siteConfig.whatsappNumber})
                          </a>
                          <a
                            href={`mailto:${siteConfig.contactEmail}?subject=${encodeURIComponent(
                              `Free Website Audit Request (${formState.country})`
                            )}&body=${encodeURIComponent(
                              `Website URL: ${formState.websiteUrl}\nBusiness: ${formState.businessName}\nCountry: ${formState.country}\nObjective: ${formState.primaryObjective}`
                            )}`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#00D9FF]/45 bg-[#00D9FF]/15 px-3 py-1 text-xs font-medium text-[#00D9FF] hover:bg-[#00D9FF]/25"
                          >
                            <Mail className="h-3.5 w-3.5" />
                            {siteConfig.contactEmail}
                          </a>
                          {unconfiguredBackend && (
                            <span className="text-[11px] text-[#C5CEE0]">
                              Direct 1-click audit dispatch.
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#3478F6] via-[#5E65FA] to-[#7957FF] px-6 py-3.5 text-sm font-semibold text-[#F5F7FF] shadow-[0_12px_36px_-10px_rgba(52,120,246,0.65)] transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Validating &amp; Sending Request...
                      </>
                    ) : (
                      <>
                        Request Free Written Website Audit
                        <ArrowUpRight className="h-4 w-4" />
                      </>
                    )}
                  </button>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[#A4AEC4]">
                    <span>Need a same-day response in UK, USA or Canada?</span>
                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={getWhatsAppUrl(
                          `Hi TeraNova Infotech, I'd like a Free Website Audit for ${formState.websiteUrl || "my website"} (${formState.country}).`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#86EFAC] hover:underline"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        WhatsApp {siteConfig.whatsappNumber}
                      </a>
                      <a
                        href={siteConfig.contactPhoneHref}
                        className="inline-flex items-center gap-1 text-[#FFD36A] hover:underline"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        Call
                      </a>
                      <a
                        href={`mailto:${siteConfig.contactEmail}?subject=Free%20Website%20Audit%20Request`}
                        className="inline-flex items-center gap-1 text-[#00D9FF] hover:underline"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        Email
                      </a>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
