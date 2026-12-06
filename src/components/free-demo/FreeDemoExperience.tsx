"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  Copy,
  Info,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { usePricing } from "@/components/pricing/PricingProvider";
import { DemoPackageSummaryCard } from "@/components/free-demo/DemoPackageSummaryCard";
import { DemoThreeStepPanels } from "@/components/free-demo/DemoThreeStepPanels";
import {
  getStoredAttribution,
  trackAnalyticsEvent,
} from "@/lib/analytics";
import {
  createEmptyDemoBrief,
  isHealthcareIndustry,
  isSafeHttpUrl,
  normalizeDemoPackageId,
  normalizeOptionalPublicUrl,
  switchPackageWithPreservation,
} from "@/lib/demo-validation";
import type {
  DemoAssetCategory,
  DemoPackageChoiceId,
  DemoProjectBrief,
  DemoUploadedAssetSummary,
} from "@/lib/demo-types";

const STEP_META = [
  {
    num: 1,
    title: "Your Business",
    subtitle: "Tell us who you are and what your business offers (~45 sec)",
  },
  {
    num: 2,
    title: "Website Requirements",
    subtitle: "Tailored pages, included capabilities & goals for your selected package (~60 sec)",
  },
  {
    num: 3,
    title: "Design & Branding",
    subtitle: "Package-supported visual styles, optional brand assets & launch (~60 sec)",
  },
] as const;

const TRUST_INDICATORS = [
  "100% Free Homepage Concept",
  "Personalised for Your Business",
  "No Credit Card Required",
  "No Obligation to Purchase",
  "2–3 Minute Discovery",
  "Secure Business Data",
];

interface ConfirmationPayload {
  requestId: string;
  companyName: string;
  packageName: string;
  countryName: string;
  formattedStartingPrice: string;
  status: string;
  submittedAt: string;
  trackingUrl: string;
  confirmationEmailStatus: string;
}

interface FreeDemoExperienceProps {
  initialPackageId: DemoPackageChoiceId;
  initialCountryCode: string;
  turnaroundNotice: string;
}

export function FreeDemoExperience({
  initialPackageId,
  initialCountryCode,
  turnaroundNotice,
}: FreeDemoExperienceProps) {
  const { pricing: activePricing } = usePricing();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [brief, setBrief] = useState<DemoProjectBrief>(() =>
    createEmptyDemoBrief(normalizeDemoPackageId(initialPackageId), initialCountryCode)
  );
  const [packageSwitchNotice, setPackageSwitchNotice] = useState<string | null>(null);
  const [uploadedAssets, setUploadedAssets] = useState<DemoUploadedAssetSummary[]>([]);
  const [draftToken, setDraftToken] = useState<string>("");
  const [draftStatusMsg, setDraftStatusMsg] = useState<string>("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [confirmation, setConfirmation] = useState<ConfirmationPayload | null>(null);
  const [copiedTracking, setCopiedTracking] = useState(false);

  const heroRef = useRef<HTMLDivElement | null>(null);
  const formAnchorRef = useRef<HTMLDivElement | null>(null);
  const idempotencyKeyRef = useRef<string>("");
  const sessionKeyRef = useRef<string>("");
  const startedLoggedRef = useRef<boolean>(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setBrief((prev) => {
        if (prev.countryCode === activePricing.isoCode) return prev;
        return {
          ...prev,
          countryCode: activePricing.isoCode,
          contact: {
            ...prev.contact,
            country:
              prev.contact.country ||
              (activePricing.isoCode === "INTL" ? "" : activePricing.countryName),
          },
        };
      });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [activePricing.isoCode, activePricing.countryName]);

  useEffect(() => {
    if (!heroRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.from(".fd-hero-stagger", {
        y: 20,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "opacity,transform",
      });
    }, heroRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    sessionKeyRef.current = `sess_${Math.random().toString(36).slice(2, 12)}`;
    idempotencyKeyRef.current = `idem_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;

    if (!startedLoggedRef.current) {
      startedLoggedRef.current = true;
      const attr = getStoredAttribution();
      trackAnalyticsEvent("discovery_form_started", {
        package_id: initialPackageId,
        country_code: initialCountryCode,
      });
      void fetch("/api/demo-requests/funnel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionKey: sessionKeyRef.current,
          eventName: "discovery_form_started",
          packageId: initialPackageId,
          countryCode: initialCountryCode,
          landingPage: attr.landingPage,
          referrer: attr.referrer,
          utmSource: attr.utmSource,
          utmMedium: attr.utmMedium,
          utmCampaign: attr.utmCampaign,
        }),
      }).catch(() => undefined);
    }
  }, [initialCountryCode, initialPackageId]);

  function fireFunnel(eventName: string, stepNumber?: number) {
    const attr = getStoredAttribution();
    void fetch("/api/demo-requests/funnel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionKey: sessionKeyRef.current || "sess_web",
        eventName,
        stepNumber,
        packageId: brief.selectedPackageId,
        countryCode: brief.countryCode,
        industry: brief.company.industry,
        landingPage: attr.landingPage,
        referrer: attr.referrer,
        utmSource: attr.utmSource,
        utmMedium: attr.utmMedium,
        utmCampaign: attr.utmCampaign,
      }),
    }).catch(() => undefined);
  }

  function handleSelectPackage(pkgId: DemoPackageChoiceId) {
    setFieldErrors({});
    setBrief((prev) => {
      const { nextBrief, notice } = switchPackageWithPreservation(prev, pkgId);
      setPackageSwitchNotice(notice);
      return nextBrief;
    });
    trackAnalyticsEvent("package_selected", {
      package_id: pkgId,
      country_code: brief.countryCode,
    });
    fireFunnel("package_selected");
  }

  function validateStepClient(currentStep: 1 | 2 | 3): boolean {
    const errs: Record<string, string> = {};
    if (currentStep === 1) {
      if (brief.contact.fullName.trim().length < 2) {
        errs["contact.fullName"] = "Please enter your full name.";
      }
      if (brief.company.companyName.trim().length < 2) {
        errs["company.companyName"] = "Please enter your company or brand name.";
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(brief.contact.businessEmail.trim())) {
        errs["contact.businessEmail"] = "Please enter a valid business email address.";
      }
      if (brief.company.description.trim().length < 15) {
        errs["company.description"] =
          "Please share a short business description (at least 15 characters).";
      }
      if (
        brief.company.existingWebsiteUrl.trim() &&
        !isSafeHttpUrl(normalizeOptionalPublicUrl(brief.company.existingWebsiteUrl))
      ) {
        errs["company.existingWebsiteUrl"] =
          "Existing website URL must be a valid public HTTP/HTTPS address.";
      }
    }
    if (currentStep === 3) {
      if (uploadedAssets.length > 0 && !brief.branding.assetOwnershipConfirmed) {
        errs["branding.assetOwnershipConfirmed"] =
          "Please confirm permission to share uploaded files.";
      }
      if (
        isHealthcareIndustry(brief.company.industry) &&
        !brief.branding.healthcareNoPhiConfirmed
      ) {
        errs["branding.healthcareNoPhiConfirmed"] =
          "Healthcare businesses must confirm no patient records or PHI are included.";
      }
      if (!brief.finalNotes.privacyAndDemoTermsAccepted) {
        errs["finalNotes.privacyAndDemoTermsAccepted"] =
          "Please acknowledge the Privacy Policy and Free Demo Terms before submitting.";
      }
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function ensureServerDraft(): Promise<
    { ok: true; draftToken: string } | { ok: false; error: string }
  > {
    if (draftToken) return { ok: true, draftToken };
    try {
      const res = await fetch("/api/demo-requests/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save",
          brief,
          attribution: getStoredAttribution(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        draftToken?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      };
      if (res.ok && data.ok && data.draftToken) {
        setDraftToken(data.draftToken);
        return { ok: true, draftToken: data.draftToken };
      }
      if (data.fieldErrors && Object.keys(data.fieldErrors).length > 0) {
        setFieldErrors((prev) => ({ ...prev, ...data.fieldErrors }));
      }
      return {
        ok: false,
        error:
          data.error ||
          "Could not initialize draft session. Please review your details and try again.",
      };
    } catch {
      return {
        ok: false,
        error: "Network error while initializing draft session. Please try again.",
      };
    }
  }

  async function handleSaveDraft() {
    setIsSavingDraft(true);
    setDraftStatusMsg("");
    try {
      const res = await fetch("/api/demo-requests/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save",
          draftToken: draftToken || undefined,
          brief,
          attribution: getStoredAttribution(),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; draftToken?: string; error?: string };
      if (res.ok && data.ok && data.draftToken) {
        setDraftToken(data.draftToken);
        setDraftStatusMsg("Brief progress saved securely.");
      } else {
        setDraftStatusMsg(data.error || "Could not save draft right now.");
      }
    } catch {
      setDraftStatusMsg("Network error while saving draft.");
    } finally {
      setIsSavingDraft(false);
    }
  }

  async function handleUploadFile(
    file: File,
    category: DemoAssetCategory
  ): Promise<{ ok: true; asset: DemoUploadedAssetSummary } | { ok: false; error: string }> {
    if (!brief.branding.assetOwnershipConfirmed) {
      return {
        ok: false,
        error: "Please confirm the asset ownership permission checkbox first.",
      };
    }

    const draftRes = await ensureServerDraft();
    if (!draftRes.ok) {
      return {
        ok: false,
        error: draftRes.error,
      };
    }
    const token = draftRes.draftToken;

    const fd = new FormData();
    fd.append("file", file);
    fd.append("category", category);
    fd.append("draftToken", token);
    fd.append("ownershipConfirmed", "true");

    try {
      const res = await fetch("/api/demo-requests/assets", { method: "POST", body: fd });
      const data = (await res.json()) as {
        ok?: boolean;
        asset?: DemoUploadedAssetSummary;
        error?: string;
      };
      if (res.ok && data.ok && data.asset) {
        const asset = data.asset;
        setUploadedAssets((prev) => [...prev, asset]);
        setBrief((prev) => ({
          ...prev,
          branding: {
            ...prev.branding,
            uploadedAssetIds: [...prev.branding.uploadedAssetIds, asset.assetId],
          },
        }));
        return { ok: true, asset };
      }
      return { ok: false, error: data.error || "Upload failed." };
    } catch {
      return { ok: false, error: "Network error during upload." };
    }
  }

  function handleNextStep() {
    if (!validateStepClient(step)) return;
    fireFunnel("step_completed", step);
    trackAnalyticsEvent("step_completed", {
      step_number: step,
      package_id: brief.selectedPackageId,
    });
    setStep((s) => (s < 3 ? ((s + 1) as 1 | 2 | 3) : 3));
    formAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleFinalSubmit() {
    setSubmitError("");
    if (!validateStepClient(1)) {
      setStep(1);
      return;
    }
    if (!validateStepClient(3)) {
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/demo-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          draftToken: draftToken || undefined,
          brief,
          attribution: getStoredAttribution(),
          idempotencyKey: idempotencyKeyRef.current,
          website_hp: honeypot,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: Record<string, string>;
        requestId?: string;
        companyName?: string;
        packageName?: string;
        countryName?: string;
        formattedStartingPrice?: string;
        status?: string;
        submittedAt?: string;
        trackingUrl?: string;
        confirmationEmailStatus?: string;
      };

      if (!res.ok || !data.ok || !data.requestId) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setSubmitError(
          data.error ||
            "Your request could not be durably saved right now. Please check highlighted details."
        );
        return;
      }

      trackAnalyticsEvent("demo_request_submitted", {
        package_id: brief.selectedPackageId,
        country_code: brief.countryCode,
        industry: brief.company.industry,
      });

      setConfirmation({
        requestId: data.requestId,
        companyName: data.companyName || brief.company.companyName,
        packageName: data.packageName || brief.selectedPackageId,
        countryName: data.countryName || activePricing.countryName,
        formattedStartingPrice: data.formattedStartingPrice || "",
        status: data.status || "submitted",
        submittedAt: data.submittedAt || new Date().toISOString(),
        trackingUrl: data.trackingUrl || "/demo/track",
        confirmationEmailStatus: data.confirmationEmailStatus || "pending",
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setSubmitError("Network interruption while submitting. Please retry.");
    } finally {
      setIsSubmitting(false);
    }
  }

  // CONFIRMATION EXPERIENCE
  if (confirmation) {
    return (
      <section
        data-testid="demo-confirmation-view"
        className="relative min-h-[80vh] px-4 pt-28 pb-24 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-3xl rounded-3xl border border-[#D4AF37]/45 bg-[#080F21]/92 p-7 shadow-2xl backdrop-blur-2xl sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-200">
            <CheckCircle2 className="h-4 w-4" />
            Package-Specific Brief Durably Recorded
          </div>

          <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-[#F5F7FF] sm:text-5xl">
            Your Website Journey Has Officially Begun.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#C8D1E3]">
            Thank you for sharing your requirements with TeraNova Infotech. Our studio team will
            review your package scope and prepare your personalised homepage concept.
          </p>

          <div className="mt-7 grid gap-3 rounded-2xl border border-[#D4AF37]/25 bg-[#05070D]/85 p-5 sm:grid-cols-2">
            <div>
              <div className="text-[11px] font-mono text-[#94A3B8] uppercase">Request Ref</div>
              <div
                data-testid="demo-confirmation-ref"
                className="mt-1 font-mono text-lg font-bold text-[#FFD36A]"
              >
                {confirmation.requestId}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono text-[#94A3B8] uppercase">Company</div>
              <div className="mt-1 text-base font-semibold text-[#F5F7FF]">
                {confirmation.companyName}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono text-[#94A3B8] uppercase">Selected Package</div>
              <div className="mt-1 text-sm text-[#E5EBF7]">
                {confirmation.packageName} · {confirmation.countryName} (
                {confirmation.formattedStartingPrice})
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono text-[#94A3B8] uppercase">Submitted</div>
              <div className="mt-1 text-sm text-emerald-300">
                {new Date(confirmation.submittedAt).toLocaleDateString()} · Pending Qualification
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-white/12 bg-white/[0.03] p-5">
            <div className="text-xs font-semibold tracking-wide text-[#FFD36A] uppercase">
              Private Request Tracking Link
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <input
                readOnly
                value={confirmation.trackingUrl}
                className="min-w-0 flex-1 rounded-xl border border-white/15 bg-black/50 px-3 py-2 font-mono text-xs text-[#F5F7FF]"
              />
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard.writeText(confirmation.trackingUrl);
                  setCopiedTracking(true);
                  setTimeout(() => setCopiedTracking(false), 2000);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-3.5 py-2 text-xs font-semibold text-[#FFD36A]"
              >
                <Copy className="h-3.5 w-3.5" />
                {copiedTracking ? "Copied" : "Copy Link"}
              </button>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href={confirmation.trackingUrl}
              className="btn-teranova-gradient inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
            >
              Open Tracking Portal <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="btn-gold-glass inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium"
            >
              <Mail className="h-4 w-4" /> Contact Support
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const progressPct = Math.round((step / 3) * 100);
  const activeStepMeta = STEP_META[step - 1];

  return (
    <div className="relative overflow-hidden bg-[#05070D]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.18),rgba(5,7,13,0)_68%)]"
      />

      {/* Hero Section */}
      <section ref={heroRef} className="relative px-4 pt-28 pb-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl text-center">
          <div className="fd-hero-stagger inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/45 bg-[#D4AF37]/12 px-4 py-1.5 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#FFD36A] uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            3-Step Package-Specific Discovery Studio
          </div>

          <h1 className="fd-hero-stagger mx-auto mt-5 max-w-4xl font-display text-4xl font-bold tracking-tight text-[#F5F7FF] sm:text-5xl lg:text-6xl">
            See Your New Website{" "}
            <span className="bg-gradient-to-r from-[#F5D58A] via-[#FFD36A] to-[#C89B2B] bg-clip-text text-transparent">
              Before You Pay.
            </span>
          </h1>

          <p className="fd-hero-stagger mx-auto mt-4 max-w-3xl text-base leading-relaxed text-[#C8D1E3] sm:text-lg">
            Complete our streamlined 3-step brief tailored precisely to your chosen package.
            Our team designs a personalised homepage concept before you ever commit financially.
          </p>

          <div className="fd-hero-stagger mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                formAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
              }
              className="btn-teranova-gradient inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-bold shadow-[0_14px_40px_-10px_rgba(212,175,55,0.65)]"
            >
              Let&apos;s Design My Website
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="fd-hero-stagger mx-auto mt-7 grid max-w-5xl grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {TRUST_INDICATORS.map((label) => (
              <div
                key={label}
                className="flex items-center justify-center gap-1.5 rounded-2xl border border-[#D4AF37]/25 bg-[#080E1E]/80 px-3 py-2 text-[11px] font-medium text-[#E5EBF7] backdrop-blur-md"
              >
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#FFD36A]" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Split Studio Workspace */}
      <section
        ref={formAnchorRef}
        className="relative mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8"
      >
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Left 8 cols: 3-Step Package-Aware Wizard */}
          <div className="min-w-0 lg:col-span-8">
            <div className="rounded-3xl border border-[#D4AF37]/35 bg-[#080F21]/92 p-5 shadow-[0_28px_80px_-24px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-7">
              <div className="border-b border-white/10 pb-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span
                      data-testid="wizard-step-indicator"
                      className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#FFD36A] uppercase"
                    >
                      Step {step} of 3 · {progressPct}% Complete
                    </span>
                    <h2 className="mt-1 font-display text-2xl font-bold text-[#F5F7FF]">
                      {activeStepMeta.title}
                    </h2>
                    <p className="mt-0.5 text-xs text-[#9FAAC0]">{activeStepMeta.subtitle}</p>
                  </div>

                  <button
                    type="button"
                    disabled={isSavingDraft}
                    onClick={() => void handleSaveDraft()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/45 bg-[#D4AF37]/12 px-3.5 py-2 text-xs font-semibold text-[#FFD36A] hover:bg-[#D4AF37]/20 disabled:opacity-50"
                  >
                    <BookmarkCheck className="h-3.5 w-3.5" />
                    {isSavingDraft ? "Saving..." : "Save Draft"}
                  </button>
                </div>

                {/* Progress Bar */}
                <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#C89B2B] via-[#FFD36A] to-[#F5D58A] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                {/* 3 Interactive Step Tabs */}
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {STEP_META.map((s) => {
                    const isCurrent = s.num === step;
                    const isDone = s.num < step;
                    return (
                      <button
                        key={s.num}
                        type="button"
                        data-testid={`step-tab-${s.num}`}
                        onClick={() => setStep(s.num)}
                        className={`rounded-xl border px-3 py-2 text-left text-xs font-medium transition-all ${
                          isCurrent
                            ? "border-[#FFD36A] bg-[#D4AF37]/20 text-[#FFD36A]"
                            : isDone
                              ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-200"
                              : "border-white/10 bg-white/[0.02] text-[#8D9BB5] hover:text-white"
                        }`}
                      >
                        <span className="font-mono text-[10px] uppercase block opacity-80">
                          Step 0{s.num}
                        </span>
                        <span className="font-semibold">{s.title}</span>
                      </button>
                    );
                  })}
                </div>

                {packageSwitchNotice && (
                  <div
                    data-testid="package-switch-notice"
                    className="mt-3 flex items-start gap-2 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/12 px-3.5 py-2.5 text-xs text-[#F5D58A]"
                  >
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFD36A]" />
                    <span>{packageSwitchNotice}</span>
                  </div>
                )}

                {draftStatusMsg && (
                  <div className="mt-3 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                    {draftStatusMsg}
                  </div>
                )}
              </div>

              {/* Hidden anti-spam honeypot */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="website_hp">Leave blank</label>
                <input
                  id="website_hp"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="py-6">
                <DemoThreeStepPanels
                  step={step}
                  brief={brief}
                  fieldErrors={fieldErrors}
                  uploadedAssets={uploadedAssets}
                  onChangeBrief={setBrief}
                  onSelectPackage={handleSelectPackage}
                  onUploadFile={handleUploadFile}
                  onRemoveAsset={(assetId) => {
                    setUploadedAssets((prev) => prev.filter((a) => a.assetId !== assetId));
                    setBrief((prev) => ({
                      ...prev,
                      branding: {
                        ...prev.branding,
                        uploadedAssetIds: prev.branding.uploadedAssetIds.filter(
                          (id) => id !== assetId
                        ),
                      },
                    }));
                  }}
                />
              </div>

              {submitError && (
                <div className="mb-4 rounded-2xl border border-rose-500/40 bg-rose-500/12 p-3.5 text-xs text-rose-200">
                  {submitError}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={() => {
                    setFieldErrors({});
                    setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3) : 1));
                  }}
                  disabled={step === 1}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-5 py-2.5 text-xs font-semibold text-[#E5EBF7] hover:border-[#D4AF37]/45 disabled:opacity-35"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>

                <div className="flex items-center gap-2 text-[11px] text-[#8D9BB5]">
                  <Lock className="h-3.5 w-3.5 text-[#FFD36A]" />
                  Package limits & pricing enforced server-side
                </div>

                {step < 3 ? (
                  <button
                    type="button"
                    data-testid="demo-next-step"
                    onClick={handleNextStep}
                    className="btn-teranova-gradient inline-flex items-center gap-1.5 rounded-full px-6 py-2.5 text-xs font-bold"
                  >
                    Continue to Step {step + 1} <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    data-testid="demo-submit-btn"
                    disabled={isSubmitting}
                    onClick={() => void handleFinalSubmit()}
                    className="btn-teranova-gradient inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-bold shadow-[0_14px_40px_-10px_rgba(212,175,55,0.7)] disabled:opacity-50"
                  >
                    {isSubmitting
                      ? "Saving Project Brief..."
                      : "Create My Free Personalised Homepage Demo"}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right 4 cols: Live Sticky Package Summary */}
          <div className="min-w-0 lg:sticky lg:top-24 lg:col-span-4">
            <DemoPackageSummaryCard
              selectedPackageId={brief.selectedPackageId}
              selectedPagesCount={brief.packageRequirements.includedPages.length}
              additionalPagesCount={brief.packageRequirements.additionalPages.length}
              onSelectPackage={handleSelectPackage}
              turnaroundNotice={turnaroundNotice}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
