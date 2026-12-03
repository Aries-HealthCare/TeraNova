"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { contactFormSchema } from "@/lib/validation";
import { servicesData } from "@/data/services";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const BUDGET_RANGES = [
  "$999 – $2,499 USD (Business Launch)",
  "$2,500 – $4,999 USD (Business Accelerator)",
  "$5,000 – $9,999 USD (Digital Transformation)",
  "$10,000+ USD (Custom Software / Enterprise Scope)",
  "Not sure yet — please advise after reviewing scope",
];

const DEADLINE_OPTIONS = [
  "Within 4 weeks",
  "1 – 2 months",
  "2 – 3 months",
  "Flexible / Exploring options",
];

const WRITTEN_CHANNELS = [
  "Email",
  "Slack / Shared Workspace (Written)",
  "WhatsApp Business (Written)",
  "Microsoft Teams (Written)",
];

type FieldErrors = Partial<Record<string, string>>;

export function ContactEnquiryForm({
  initialPackage = "",
  initialService = "",
  compact = false,
}: {
  initialPackage?: string;
  initialService?: string;
  compact?: boolean;
}) {
  const renderedAtRef = useRef<number>(0);
  useEffect(() => {
    renderedAtRef.current = Date.now();
  }, []);
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    company: "",
    country: "United States",
    websiteUrl: "",
    requiredServices: initialService
      ? [initialService]
      : ["Website Development"],
    estimatedBudget: initialPackage.includes("999")
      ? BUDGET_RANGES[0]
      : initialPackage.includes("2,499")
        ? BUDGET_RANGES[1]
        : initialPackage.includes("4,999")
          ? BUDGET_RANGES[2]
          : BUDGET_RANGES[1],
    projectDeadline: DEADLINE_OPTIONS[1],
    requirements: initialPackage
      ? `Interested in: ${initialPackage}.\n\nProject goals & scope:\n`
      : "",
    preferredCommunication: WRITTEN_CHANNELS[0],
    selectedPackage: initialPackage,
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

  function toggleService(title: string) {
    setFormState((prev) => {
      const exists = prev.requiredServices.includes(title);
      return {
        ...prev,
        requiredServices: exists
          ? prev.requiredServices.filter((s) => s !== title)
          : [...prev.requiredServices, title],
      };
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);
    setUnconfiguredBackend(false);
    setFieldErrors({});

    const parsed = contactFormSchema.safeParse({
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
      const firstKey = Object.keys(nextErrors)[0];
      if (firstKey) {
        const fieldIdMap: Record<string, string> = {
          name: "contact-name",
          email: "contact-email",
          company: "contact-company",
          country: "contact-country",
          websiteUrl: "contact-url",
          requirements: "contact-requirements",
        };
        const target = document.getElementById(fieldIdMap[firstKey] ?? "");
        target?.focus();
      }
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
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
            "We could not submit your project enquiry right now. Please review your details and retry."
        );
        return;
      }

      setSuccessInfo({
        leadId: data.leadId ?? "RECEIVED",
        message:
          data.message ||
          "Thank you. Your project enquiry has been logged and our engineering team will follow up via your chosen written channel.",
      });
    } catch {
      setServerError(
        "A network error occurred while submitting your enquiry. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (successInfo) {
    return (
      <div
        role="status"
        className="glass-panel-elevated rounded-3xl p-8 sm:p-10"
      >
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#00D9FF]/15 text-[#00D9FF]">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h2 className="mt-5 font-display text-2xl font-semibold text-[#F5F7FF]">
          Project Enquiry Submitted
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#A4AEC4]">
          {successInfo.message}
        </p>
        <div className="mt-5 inline-block rounded-xl border border-[#F5F7FF]/12 bg-[#05070D] px-4 py-2.5 font-mono text-xs text-[#00D9FF]">
          Reference ID: {successInfo.leadId}
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              setSuccessInfo(null);
              renderedAtRef.current = Date.now();
            }}
            className="rounded-xl border border-[#F5F7FF]/15 px-4 py-2.5 text-xs font-medium text-[#F5F7FF] hover:border-[#00D9FF]/45"
          >
            Submit Another Enquiry
          </button>
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1224] px-4 py-2.5 text-xs font-medium text-[#00D9FF]"
          >
            Explore Concept Portfolio
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={cn(
        compact ? "space-y-3 p-4 sm:p-5" : "space-y-5 p-5 sm:p-8"
      )}
    >
      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-hp">Do not fill</label>
        <input
          id="contact-hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={formState.honeypot}
          onChange={(e) =>
            setFormState((s) => ({ ...s, honeypot: e.target.value }))
          }
        />
      </div>

      {formState.selectedPackage && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#00D9FF]/30 bg-[#00D9FF]/10 px-4 py-2.5 text-xs text-[#F5F7FF]">
          <span>
            Selected Focus:{" "}
            <strong className="text-[#00D9FF]">
              {formState.selectedPackage}
            </strong>
          </span>
          <button
            type="button"
            onClick={() =>
              setFormState((s) => ({ ...s, selectedPackage: "" }))
            }
            className="text-[#A4AEC4] hover:text-[#F5F7FF]"
          >
            Clear
          </button>
        </div>
      )}

      <div className={cn("grid sm:grid-cols-2", compact ? "gap-3" : "gap-5")}>
        <div>
          <label
            htmlFor="contact-name"
            className="block text-xs font-medium text-[#FFF1C6]"
          >
            Full Name *
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            aria-invalid={Boolean(fieldErrors.name) || undefined}
            aria-describedby={fieldErrors.name ? "contact-name-error" : undefined}
            placeholder="Jordan Taylor"
            value={formState.name}
            onChange={(e) =>
              setFormState((s) => ({ ...s, name: e.target.value }))
            }
            className={cn(
              "mt-1.5 w-full rounded-xl border border-[#F5C76B]/30 bg-[#070B1E]/85 px-3.5 text-base sm:text-sm text-[#F5F7FF] placeholder-[#A4AEC4]/55 focus:border-[#00F0FF] focus:outline-none",
              compact ? "py-2" : "py-3"
            )}
          />
          {fieldErrors.name && (
            <p id="contact-name-error" className="mt-1 text-xs text-rose-400">
              {fieldErrors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="block text-xs font-medium text-[#FFF1C6]"
          >
            Work Email *
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={Boolean(fieldErrors.email) || undefined}
            aria-describedby={fieldErrors.email ? "contact-email-error" : undefined}
            placeholder="jordan@company.com"
            value={formState.email}
            onChange={(e) =>
              setFormState((s) => ({ ...s, email: e.target.value }))
            }
            className={cn(
              "mt-1.5 w-full rounded-xl border border-[#F5C76B]/30 bg-[#070B1E]/85 px-3.5 text-base sm:text-sm text-[#F5F7FF] placeholder-[#A4AEC4]/55 focus:border-[#00F0FF] focus:outline-none",
              compact ? "py-2" : "py-3"
            )}
          />
          {fieldErrors.email && (
            <p id="contact-email-error" className="mt-1 text-xs text-rose-400">
              {fieldErrors.email}
            </p>
          )}
        </div>
      </div>

      <div className={cn("grid sm:grid-cols-3", compact ? "gap-3" : "gap-5")}>
        <div>
          <label
            htmlFor="contact-company"
            className="block text-xs font-medium text-[#FFF1C6]"
          >
            Company *
          </label>
          <input
            id="contact-company"
            name="company"
            type="text"
            required
            autoComplete="organization"
            aria-invalid={Boolean(fieldErrors.company) || undefined}
            placeholder="Horizon Group"
            value={formState.company}
            onChange={(e) =>
              setFormState((s) => ({ ...s, company: e.target.value }))
            }
            className={cn(
              "mt-1.5 w-full rounded-xl border border-[#F5C76B]/30 bg-[#070B1E]/85 px-3.5 text-base sm:text-sm text-[#F5F7FF] placeholder-[#A4AEC4]/55 focus:border-[#00F0FF] focus:outline-none",
              compact ? "py-2" : "py-3"
            )}
          />
          {fieldErrors.company && (
            <p className="mt-1 text-xs text-rose-400">{fieldErrors.company}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-country"
            className="block text-xs font-medium text-[#FFF1C6]"
          >
            Country *
          </label>
          <input
            id="contact-country"
            name="country"
            type="text"
            required
            autoComplete="country-name"
            aria-invalid={Boolean(fieldErrors.country) || undefined}
            placeholder="United Kingdom"
            value={formState.country}
            onChange={(e) =>
              setFormState((s) => ({ ...s, country: e.target.value }))
            }
            className={cn(
              "mt-1.5 w-full rounded-xl border border-[#F5C76B]/30 bg-[#070B1E]/85 px-3.5 text-base sm:text-sm text-[#F5F7FF] placeholder-[#A4AEC4]/55 focus:border-[#00F0FF] focus:outline-none",
              compact ? "py-2" : "py-3"
            )}
          />
          {fieldErrors.country && (
            <p className="mt-1 text-xs text-rose-400">{fieldErrors.country}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-url"
            className="block text-xs font-medium text-[#FFF1C6]"
          >
            Website URL
          </label>
          <input
            id="contact-url"
            name="websiteUrl"
            type="url"
            autoComplete="url"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={Boolean(fieldErrors.websiteUrl) || undefined}
            placeholder="https://example.com"
            value={formState.websiteUrl}
            onChange={(e) =>
              setFormState((s) => ({ ...s, websiteUrl: e.target.value }))
            }
            className={cn(
              "mt-1.5 w-full rounded-xl border border-[#F5C76B]/30 bg-[#070B1E]/85 px-3.5 text-base sm:text-sm text-[#F5F7FF] placeholder-[#A4AEC4]/55 focus:border-[#00F0FF] focus:outline-none",
              compact ? "py-2" : "py-3"
            )}
          />
          {fieldErrors.websiteUrl && (
            <p className="mt-1 text-xs text-rose-400">
              {fieldErrors.websiteUrl}
            </p>
          )}
        </div>
      </div>

      {/* Required Services Multi-Select */}
      <div>
        <span className="block text-xs font-medium text-[#FFF1C6]">
          Service Interested In *
        </span>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {servicesData.map((svc) => {
            const active = formState.requiredServices.includes(svc.title);
            return (
              <button
                key={svc.slug}
                type="button"
                aria-pressed={active}
                onClick={() => toggleService(svc.title)}
                className={cn(
                  "rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-all",
                  active
                    ? "border-[#00F0FF]/80 bg-gradient-to-r from-[#7C3AED]/45 to-[#00E5FF]/30 text-white shadow-[0_0_12px_rgba(0,229,255,0.3)]"
                    : "border-[#F5C76B]/25 bg-[#070B1E]/80 text-[#C5CEE0] hover:border-[#F5C76B]/60 hover:text-white"
                )}
              >
                {svc.shortTitle}
              </button>
            );
          })}
        </div>
        {fieldErrors.requiredServices && (
          <p className="mt-1 text-xs text-rose-400">
            {fieldErrors.requiredServices}
          </p>
        )}
      </div>

      <div className={cn("grid sm:grid-cols-3", compact ? "gap-3" : "gap-5")}>
        <div>
          <label
            htmlFor="contact-budget"
            className="block text-xs font-medium text-[#FFF1C6]"
          >
            Budget (USD) *
          </label>
          <select
            id="contact-budget"
            value={formState.estimatedBudget}
            onChange={(e) =>
              setFormState((s) => ({ ...s, estimatedBudget: e.target.value }))
            }
            className={cn(
              "mt-1.5 w-full rounded-xl border border-[#F5C76B]/30 bg-[#070B1E]/85 px-3 text-xs text-[#F5F7FF] focus:border-[#00F0FF] focus:outline-none",
              compact ? "py-2" : "py-3"
            )}
          >
            {BUDGET_RANGES.map((b) => (
              <option key={b} value={b} className="bg-[#0B1224]">
                {b}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="contact-deadline"
            className="block text-xs font-medium text-[#FFF1C6]"
          >
            Timeline *
          </label>
          <select
            id="contact-deadline"
            value={formState.projectDeadline}
            onChange={(e) =>
              setFormState((s) => ({ ...s, projectDeadline: e.target.value }))
            }
            className={cn(
              "mt-1.5 w-full rounded-xl border border-[#F5C76B]/30 bg-[#070B1E]/85 px-3 text-xs text-[#F5F7FF] focus:border-[#00F0FF] focus:outline-none",
              compact ? "py-2" : "py-3"
            )}
          >
            {DEADLINE_OPTIONS.map((d) => (
              <option key={d} value={d} className="bg-[#0B1224]">
                {d}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="contact-channel"
            className="block text-xs font-medium text-[#FFF1C6]"
          >
            Written Channel *
          </label>
          <select
            id="contact-channel"
            value={formState.preferredCommunication}
            onChange={(e) =>
              setFormState((s) => ({
                ...s,
                preferredCommunication: e.target.value,
              }))
            }
            className={cn(
              "mt-1.5 w-full rounded-xl border border-[#F5C76B]/30 bg-[#070B1E]/85 px-3 text-xs text-[#F5F7FF] focus:border-[#00F0FF] focus:outline-none",
              compact ? "py-2" : "py-3"
            )}
          >
            {WRITTEN_CHANNELS.map((ch) => (
              <option key={ch} value={ch} className="bg-[#0B1224]">
                {ch}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-requirements"
          className="block text-xs font-medium text-[#FFF1C6]"
        >
          Project Details / Requirements *
        </label>
        <textarea
          id="contact-requirements"
          rows={compact ? 2 : 5}
          required
          placeholder="Outline your business goals, pages or features needed, integrations (CRM, booking, payments, AI) and any reference examples..."
          value={formState.requirements}
          onChange={(e) =>
            setFormState((s) => ({ ...s, requirements: e.target.value }))
          }
          className="mt-1.5 w-full rounded-xl border border-[#F5C76B]/30 bg-[#070B1E]/85 px-3.5 py-2.5 text-sm text-[#F5F7FF] placeholder-[#A4AEC4]/55 focus:border-[#00F0FF] focus:outline-none"
        />
        {fieldErrors.requirements && (
          <p className="mt-1 text-xs text-rose-400">
            {fieldErrors.requirements}
          </p>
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
            className="mt-0.5 h-4 w-4 rounded border-[#F5F7FF]/25 bg-[#05070D] accent-[#3478F6]"
          />
          <span>
            I acknowledge the{" "}
            <Link href="/privacy-policy" className="text-[#00D9FF] underline">
              Privacy Policy
            </Link>{" "}
            and understand TeraNova Infotech responds in writing without
            requiring a phone call.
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
            {unconfiguredBackend && siteConfig.contactEmail && (
              <p className="mt-2 text-[#F5F7FF]">
                You can also send your brief directly to{" "}
                <a
                  href={`mailto:${siteConfig.contactEmail}?subject=Project%20Enquiry`}
                  className="text-[#00D9FF] underline"
                >
                  {siteConfig.contactEmail}
                </a>
                .
              </p>
            )}
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="btn-teranova-gradient flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting Project Enquiry...
          </>
        ) : (
          <>
            Send Project Enquiry
            <ArrowUpRight className="h-4 w-4" />
          </>
        )}
      </button>
    </form>
  );
}
