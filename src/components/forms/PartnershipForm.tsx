"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  Mail,
  MessageCircle,
} from "lucide-react";
import { partnershipFormSchema } from "@/lib/validation";
import { getWhatsAppUrl, siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const PARTNER_COUNTRIES = [
  "United Kingdom",
  "United States",
  "Canada",
  "Australia",
  "United Arab Emirates",
  "Singapore",
  "India",
  "Other International",
];

const CAPABILITIES = [
  "Custom Marketing Websites (Next.js / React)",
  "3D & Interactive WebGL Experiences",
  "E-commerce Storefronts",
  "Full-Stack Web Applications",
  "AI Assistants & Business Automation",
  "UI/UX Design & Design Systems",
  "Ongoing Maintenance & Technical SEO",
];

const VOLUMES = [
  "1 project per quarter (Ad-hoc fixed scope)",
  "1 – 2 client builds per month",
  "3+ builds per month / Dedicated white-label capacity",
  "Evaluating partner for an upcoming RFP",
];

type FieldErrors = Partial<Record<string, string>>;

export function PartnershipForm() {
  const renderedAtRef = useRef<number>(0);
  useEffect(() => {
    renderedAtRef.current = Date.now();
  }, []);
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    agencyName: "",
    country: "United Kingdom",
    agencyWebsite: "",
    typicalMonthlyVolume: VOLUMES[1],
    capabilitiesNeeded: [CAPABILITIES[0]],
    preferredCommunication: "Email",
    notes: "",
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

  function toggleCap(cap: string) {
    setFormState((prev) => ({
      ...prev,
      capabilitiesNeeded: prev.capabilitiesNeeded.includes(cap)
        ? prev.capabilitiesNeeded.filter((item) => item !== cap)
        : [...prev.capabilitiesNeeded, cap],
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);
    setUnconfiguredBackend(false);
    setFieldErrors({});

    const parsed = partnershipFormSchema.safeParse({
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
      const response = await fetch("/api/partnership", {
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
            "We could not submit your partnership request right now."
        );
        return;
      }

      setSuccessInfo({
        leadId: data.leadId ?? "RECEIVED",
        message:
          data.message ||
          "Your agency partnership enquiry has been logged. We will follow up confidentially in writing.",
      });
    } catch {
      setServerError("Network error occurred while submitting. Please retry.");
    } finally {
      setSubmitting(false);
    }
  }

  if (successInfo) {
    return (
      <div role="status" className="glass-panel-elevated rounded-3xl p-8">
        <CheckCircle2 className="h-10 w-10 text-[#00D9FF]" />
        <h3 className="mt-4 font-display text-2xl font-semibold text-[#F5F7FF]">
          Partner Application Received
        </h3>
        <p className="mt-2 text-sm text-[#A4AEC4]">{successInfo.message}</p>
        <div className="mt-4 inline-block rounded-xl border border-[#F5F7FF]/12 bg-[#05070D] px-4 py-2 font-mono text-xs text-[#00D9FF]">
          Reference ID: {successInfo.leadId}
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="glass-panel-elevated space-y-5 rounded-3xl p-6 sm:p-8"
    >
      <div className="hidden" aria-hidden="true">
        <label htmlFor="partner-hp">Leave empty</label>
        <input
          id="partner-hp"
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
            htmlFor="partner-name"
            className="block text-xs font-medium text-[#F5F7FF]"
          >
            Your Name *
          </label>
          <input
            id="partner-name"
            type="text"
            required
            placeholder="Samira Patel"
            value={formState.name}
            onChange={(e) =>
              setFormState((s) => ({ ...s, name: e.target.value }))
            }
            className="mt-2 w-full rounded-xl border border-[#F5F7FF]/14 bg-[#05070D] px-4 py-3 text-sm text-[#F5F7FF] focus:border-[#00D9FF] focus:outline-none"
          />
          {fieldErrors.name && (
            <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.name}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="partner-email"
            className="block text-xs font-medium text-[#F5F7FF]"
          >
            Agency Email *
          </label>
          <input
            id="partner-email"
            type="email"
            required
            placeholder="samira@youragency.co.uk"
            value={formState.email}
            onChange={(e) =>
              setFormState((s) => ({ ...s, email: e.target.value }))
            }
            className="mt-2 w-full rounded-xl border border-[#F5F7FF]/14 bg-[#05070D] px-4 py-3 text-sm text-[#F5F7FF] focus:border-[#00D9FF] focus:outline-none"
          />
          {fieldErrors.email && (
            <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.email}</p>
          )}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label
            htmlFor="partner-agency"
            className="block text-xs font-medium text-[#F5F7FF]"
          >
            Agency / Consultancy Name *
          </label>
          <input
            id="partner-agency"
            type="text"
            required
            placeholder="Meridian Brand Co."
            value={formState.agencyName}
            onChange={(e) =>
              setFormState((s) => ({ ...s, agencyName: e.target.value }))
            }
            className="mt-2 w-full rounded-xl border border-[#F5F7FF]/14 bg-[#05070D] px-4 py-3 text-sm text-[#F5F7FF] focus:border-[#00D9FF] focus:outline-none"
          />
          {fieldErrors.agencyName && (
            <p className="mt-1.5 text-xs text-rose-400">
              {fieldErrors.agencyName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="partner-country"
            className="block text-xs font-medium text-[#F5F7FF]"
          >
            Country *
          </label>
          <select
            id="partner-country"
            required
            value={formState.country}
            onChange={(e) =>
              setFormState((s) => ({ ...s, country: e.target.value }))
            }
            className="mt-2 w-full rounded-xl border border-[#F5F7FF]/14 bg-[#05070D] px-3.5 py-3 text-sm text-[#F5F7FF] focus:border-[#00D9FF] focus:outline-none"
          >
            {PARTNER_COUNTRIES.map((country) => (
              <option key={country} value={country} className="bg-[#0B1224]">
                {country}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="partner-website"
            className="block text-xs font-medium text-[#F5F7FF]"
          >
            Agency Website{" "}
            <span className="font-normal text-[#A4AEC4]">(Optional)</span>
          </label>
          <input
            id="partner-website"
            type="url"
            placeholder="https://youragency.com"
            value={formState.agencyWebsite}
            onChange={(e) =>
              setFormState((s) => ({ ...s, agencyWebsite: e.target.value }))
            }
            className="mt-2 w-full rounded-xl border border-[#F5F7FF]/14 bg-[#05070D] px-4 py-3 text-sm text-[#F5F7FF] focus:border-[#00D9FF] focus:outline-none"
          />
          {fieldErrors.agencyWebsite && (
            <p className="mt-1.5 text-xs text-rose-400">
              {fieldErrors.agencyWebsite}
            </p>
          )}
        </div>
      </div>

      <div>
        <span className="block text-xs font-medium text-[#F5F7FF]">
          White-Label Capabilities Needed *
        </span>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {CAPABILITIES.map((cap) => {
            const selected = formState.capabilitiesNeeded.includes(cap);
            return (
              <button
                key={cap}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleCap(cap)}
                className={cn(
                  "rounded-xl border px-3 py-2 text-xs font-medium transition-all",
                  selected
                    ? "border-[#7957FF]/60 bg-[#7957FF]/20 text-[#F5F7FF]"
                    : "border-[#F5F7FF]/12 bg-[#05070D] text-[#A4AEC4] hover:border-[#F5F7FF]/30"
                )}
              >
                {cap}
              </button>
            );
          })}
        </div>
        {fieldErrors.capabilitiesNeeded && (
          <p className="mt-1.5 text-xs text-rose-400">
            {fieldErrors.capabilitiesNeeded}
          </p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="partner-volume"
            className="block text-xs font-medium text-[#F5F7FF]"
          >
            Expected Collaboration Volume *
          </label>
          <select
            id="partner-volume"
            value={formState.typicalMonthlyVolume}
            onChange={(e) =>
              setFormState((s) => ({
                ...s,
                typicalMonthlyVolume: e.target.value,
              }))
            }
            className="mt-2 w-full rounded-xl border border-[#F5F7FF]/14 bg-[#05070D] px-3.5 py-3 text-sm text-[#F5F7FF] focus:border-[#00D9FF] focus:outline-none"
          >
            {VOLUMES.map((v) => (
              <option key={v} value={v} className="bg-[#0B1224]">
                {v}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="partner-channel"
            className="block text-xs font-medium text-[#F5F7FF]"
          >
            Preferred Written Channel *
          </label>
          <select
            id="partner-channel"
            value={formState.preferredCommunication}
            onChange={(e) =>
              setFormState((s) => ({
                ...s,
                preferredCommunication: e.target.value,
              }))
            }
            className="mt-2 w-full rounded-xl border border-[#F5F7FF]/14 bg-[#05070D] px-3.5 py-3 text-sm text-[#F5F7FF] focus:border-[#00D9FF] focus:outline-none"
          >
            <option value="WhatsApp (+91-9372681410)" className="bg-[#0B1224]">
              WhatsApp (+91-9372681410)
            </option>
            <option value="Email" className="bg-[#0B1224]">
              Email (Teranova.infotech@gmail.com)
            </option>
            <option value="Slack (Written)" className="bg-[#0B1224]">
              Slack (Written)
            </option>
            <option value="Linear / Jira + Email" className="bg-[#0B1224]">
              Linear / Jira + Email
            </option>
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="partner-notes"
          className="block text-xs font-medium text-[#F5F7FF]"
        >
          Agency Workflow &amp; Upcoming Client Needs *
        </label>
        <textarea
          id="partner-notes"
          rows={4}
          required
          placeholder="Tell us about your typical client stack, design handoff format (e.g. Figma) and whether you need NDA execution first..."
          value={formState.notes}
          onChange={(e) =>
            setFormState((s) => ({ ...s, notes: e.target.value }))
          }
          className="mt-2 w-full rounded-xl border border-[#F5F7FF]/14 bg-[#05070D] px-4 py-3 text-sm text-[#F5F7FF] placeholder-[#A4AEC4]/45 focus:border-[#00D9FF] focus:outline-none"
        />
        {fieldErrors.notes && (
          <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.notes}</p>
        )}
      </div>

      <div>
        <label className="flex items-start gap-3 text-xs leading-relaxed text-[#A4AEC4]">
          <input
            type="checkbox"
            checked={formState.consent}
            onChange={(e) =>
              setFormState((s) => ({ ...s, consent: e.target.checked }))
            }
            className="mt-0.5 h-4 w-4 rounded border-[#F5F7FF]/25 bg-[#05070D] accent-[#7957FF]"
          />
          <span>
            I agree to confidential written correspondence in line with the{" "}
            <Link href="/privacy-policy" className="text-[#00D9FF] underline">
              Privacy Policy
            </Link>
            .
          </span>
        </label>
        {fieldErrors.consent && (
          <p className="mt-1.5 text-xs text-rose-400">{fieldErrors.consent}</p>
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
                  `Hi TeraNova Infotech, I am enquiring about a White-Label Agency Partnership from ${formState.country} (${formState.agencyName || "Agency"}).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#25D366]/50 bg-[#25D366]/20 px-3 py-1 text-xs font-medium text-[#86EFAC] hover:bg-[#25D366]/30"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp ({siteConfig.whatsappNumber})
              </a>
              <a
                href={`mailto:${siteConfig.contactEmail}?subject=White-Label%20Partnership%20Enquiry`}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#00D9FF]/45 bg-[#00D9FF]/15 px-3 py-1 text-xs font-medium text-[#00D9FF] hover:bg-[#00D9FF]/25"
              >
                <Mail className="h-3.5 w-3.5" />
                {siteConfig.contactEmail}
              </a>
              {unconfiguredBackend && (
                <span className="text-[11px] text-[#C5CEE0]">
                  Instant partner channel available.
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#3478F6] via-[#5E65FA] to-[#7957FF] px-6 py-3.5 text-sm font-semibold text-[#F5F7FF] transition-all hover:brightness-110 disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting Partner Application...
          </>
        ) : (
          <>
            Submit Partnership Enquiry
            <ArrowUpRight className="h-4 w-4" />
          </>
        )}
      </button>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A4AEC4]">
        <span>Direct Agency Partner Desk ({formState.country}):</span>
        <div className="flex flex-wrap gap-3">
          <a
            href={getWhatsAppUrl(
              `Hi TeraNova Infotech, I'd like to discuss white-label agency partnership from ${formState.country}.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[#86EFAC] hover:underline"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            WhatsApp {siteConfig.whatsappNumber}
          </a>
          <a
            href={`mailto:${siteConfig.contactEmail}?subject=White-Label%20Partnership%20Enquiry`}
            className="inline-flex items-center gap-1 text-[#00D9FF] hover:underline"
          >
            <Mail className="h-3.5 w-3.5" />
            {siteConfig.contactEmail}
          </a>
        </div>
      </div>
    </form>
  );
}
