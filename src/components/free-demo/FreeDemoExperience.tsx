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
  FolderOpen,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { usePricing } from "@/components/pricing/PricingProvider";
import { DemoPackageSummaryCard } from "@/components/free-demo/DemoPackageSummaryCard";
import { DemoWizardStepsPrimary } from "@/components/free-demo/DemoWizardStepsPrimary";
import { DemoWizardStepsSecondary } from "@/components/free-demo/DemoWizardStepsSecondary";
import {
  getStoredAttribution,
  trackAnalyticsEvent,
} from "@/lib/analytics";
import {
  createEmptyDemoBrief,
  isHealthcareIndustry,
  normalizeDemoPackageId,
} from "@/lib/demo-validation";
import type {
  DemoAssetCategory,
  DemoPackageChoiceId,
  DemoProjectBrief,
  DemoUploadedAssetSummary,
} from "@/lib/demo-types";

const STEP_META = [
  { num: 1, title: "Contact Information", subtitle: "Who should we prepare & share your demo with?" },
  { num: 2, title: "About Your Company", subtitle: "Your brand story, industry & market footprint" },
  { num: 3, title: "Products & Services", subtitle: "Key offerings & revenue priorities" },
  { num: 4, title: "Audience & Goals", subtitle: "Ideal customers & primary conversion action" },
  { num: 5, title: "Brand Identity & Assets", subtitle: "Logo, brand palette & private asset uploads" },
  { num: 6, title: "Design Expectations", subtitle: "Visual styles, motion & atmosphere" },
  { num: 7, title: "References & Competitors", subtitle: "Inspiration & competitive differentiation" },
  { num: 8, title: "Homepage Structure", subtitle: "Ordered sections & copy readiness" },
  { num: 9, title: "Website Functionality", subtitle: "Essential, preferred & future capabilities" },
  { num: 10, title: "Technical Context", subtitle: "Existing assets & migration requirements" },
  { num: 11, title: "Timeline & Qualification", subtitle: "Launch horizon & regional investment range" },
  { num: 12, title: "Review & Launch Brief", subtitle: "Verify every detail & submit your free demo" },
] as const;

const TRUST_INDICATORS = [
  "100% Free Homepage Concept",
  "Personalised for Your Business",
  "No Credit Card Required",
  "No Obligation to Purchase",
  "Professional Design Review",
  "Secure Business Information",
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
  const [step, setStep] = useState(1);
  const [brief, setBrief] = useState<DemoProjectBrief>(() =>
    createEmptyDemoBrief(normalizeDemoPackageId(initialPackageId), initialCountryCode)
  );
  const [uploadedAssets, setUploadedAssets] = useState<DemoUploadedAssetSummary[]>([]);
  const [draftToken, setDraftToken] = useState<string>("");
  const [draftStatusMsg, setDraftStatusMsg] = useState<string>("");
  const [resumeOpen, setResumeOpen] = useState(false);
  const [resumeTokenInput, setResumeTokenInput] = useState("");
  const [resumeEmailInput, setResumeEmailInput] = useState("");
  const [resumeError, setResumeError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [confirmation, setConfirmation] = useState<ConfirmationPayload | null>(null);
  const [copiedTracking, setCopiedTracking] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);

  const heroRef = useRef<HTMLDivElement | null>(null);
  const formAnchorRef = useRef<HTMLDivElement | null>(null);
  const idempotencyKeyRef = useRef<string>("");
  const sessionKeyRef = useRef<string>("");
  const startedLoggedRef = useRef<boolean>(false);

  // Sync country selection from CountryPricingProvider without losing form data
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

  // Subtle GSAP entrance respecting prefers-reduced-motion (never traps elements at opacity 0)
  useEffect(() => {
    if (!heroRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".fd-hero-stagger",
        { y: 12 },
        {
          y: 0,
          duration: 0.55,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "transform",
        }
      );
    }, heroRef);
    return () => ctx.revert();
  }, []);

  // Initialize non-PII funnel session & log discovery_form_started once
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

  function validateStepClient(currentStep: number): boolean {
    const errs: Record<string, string> = {};
    if (currentStep === 1) {
      if (brief.contact.fullName.trim().length < 2) {
        errs["contact.fullName"] = "Please enter your full name.";
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(brief.contact.businessEmail.trim())) {
        errs["contact.businessEmail"] = "Please enter a valid business email address.";
      }
      if (brief.contact.country.trim().length < 2) {
        errs["contact.country"] = "Please select or enter your country.";
      }
    }
    if (currentStep === 2) {
      if (brief.company.companyName.trim().length < 2) {
        errs["company.companyName"] = "Please enter your company or brand name.";
      }
      if (brief.company.description.trim().length < 15) {
        errs["company.description"] =
          "Please share a short business description (at least 15 characters).";
      }
    }
    if (currentStep === 5) {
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
    }
    if (currentStep === 12) {
      if (!brief.finalNotes.privacyAndDemoTermsAccepted) {
        errs["finalNotes.privacyAndDemoTermsAccepted"] =
          "Please acknowledge the Privacy Policy and Free Demo Terms to submit.";
      }
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function ensureServerDraft(): Promise<string | null> {
    if (draftToken) return draftToken;
    const res = await fetch("/api/demo-requests/draft", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save",
        brief,
        attribution: getStoredAttribution(),
      }),
    });
    const data = (await res.json()) as { ok?: boolean; draftToken?: string; error?: string };
    if (res.ok && data.ok && data.draftToken) {
      setDraftToken(data.draftToken);
      return data.draftToken;
    }
    return null;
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
      const data = (await res.json()) as {
        ok?: boolean;
        draftToken?: string;
        savedAt?: string;
        error?: string;
      };
      if (res.ok && data.ok && data.draftToken) {
        setDraftToken(data.draftToken);
        setDraftStatusMsg("Progress saved durably on server. Copy your resume code to continue from any device.");
      } else {
        setDraftStatusMsg(data.error || "Could not save draft right now.");
      }
    } catch {
      setDraftStatusMsg("Network error while saving draft.");
    } finally {
      setIsSavingDraft(false);
    }
  }

  async function handleResumeDraft() {
    setResumeError("");
    if (!resumeTokenInput.trim()) {
      setResumeError("Please paste your saved draft token.");
      return;
    }
    try {
      const res = await fetch("/api/demo-requests/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "resume",
          draftToken: resumeTokenInput.trim(),
          email: resumeEmailInput.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        brief?: DemoProjectBrief;
        assets?: DemoUploadedAssetSummary[];
        error?: string;
      };
      if (res.ok && data.ok && data.brief) {
        setBrief(data.brief);
        setUploadedAssets(data.assets || []);
        setDraftToken(resumeTokenInput.trim());
        setResumeOpen(false);
        setDraftStatusMsg("Saved discovery brief restored.");
        fireFunnel("draft_resumed");
      } else {
        setResumeError(data.error || "Could not resume draft.");
      }
    } catch {
      setResumeError("Network error while resuming draft.");
    }
  }

  async function handleUploadFile(
    file: File,
    category: DemoAssetCategory
  ): Promise<{ ok: true; asset: DemoUploadedAssetSummary } | { ok: false; error: string }> {
    if (!brief.branding.assetOwnershipConfirmed) {
      return {
        ok: false,
        error: "Please tick the asset ownership permission checkbox before uploading.",
      };
    }

    const token = await ensureServerDraft();
    if (!token) {
      return {
        ok: false,
        error: "Could not initialize a secure draft session for uploads.",
      };
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("category", category);
    formData.append("draftToken", token);
    formData.append("ownershipConfirmed", "true");

    try {
      const res = await fetch("/api/demo-requests/assets", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        ok?: boolean;
        asset?: DemoUploadedAssetSummary;
        error?: string;
      };
      if (res.ok && data.ok && data.asset) {
        const uploaded = data.asset;
        setUploadedAssets((prev) => [...prev, uploaded]);
        setBrief((prev) => ({
          ...prev,
          branding: {
            ...prev.branding,
            uploadedAssetIds: [...prev.branding.uploadedAssetIds, uploaded.assetId],
          },
        }));
        return { ok: true, asset: uploaded };
      }
      return { ok: false, error: data.error || "Upload failed." };
    } catch {
      return { ok: false, error: "Network error during upload. Click Retry." };
    }
  }

  function handleNextStep() {
    if (!validateStepClient(step)) return;
    fireFunnel("step_completed", step);
    trackAnalyticsEvent("step_completed", {
      step_number: step,
      package_id: brief.selectedPackageId,
    });
    setStep((s) => Math.min(12, s + 1));
    formAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handlePrevStep() {
    setFieldErrors({});
    setStep((s) => Math.max(1, s - 1));
    formAnchorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleFinalSubmit() {
    setSubmitError("");
    if (!validateStepClient(1)) {
      setStep(1);
      return;
    }
    if (!validateStepClient(2)) {
      setStep(2);
      return;
    }
    if (!validateStepClient(5)) {
      setStep(5);
      return;
    }
    if (!validateStepClient(12)) {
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
            "Your request could not be durably saved right now. Please review your details and retry."
        );
        return;
      }

      // Render confirmation ONLY after backend durable save succeeded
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
      setSubmitError("Network interruption while submitting. Your progress is preserved — please retry.");
    } finally {
      setIsSubmitting(false);
    }
  }

  // PREMIUM SUBMISSION CONFIRMATION PAGE (Section 8)
  if (confirmation) {
    return (
      <section
        data-testid="demo-confirmation-view"
        className="relative min-h-[82vh] px-4 pt-28 pb-24 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-3xl rounded-3xl border border-[#D4AF37]/45 bg-[#080F21]/92 p-7 shadow-[0_32px_90px_-20px_rgba(212,175,55,0.35)] backdrop-blur-2xl sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-200">
            <CheckCircle2 className="h-4 w-4" />
            Project Brief Durably Recorded
          </div>

          <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-[#F5F7FF] sm:text-5xl">
            Your Website Journey Has Officially Begun.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#C8D1E3]">
            Thank you for sharing your vision with TeraNova Infotech. Our team will review your
            requirements and prepare the next steps for your personalised homepage concept.
          </p>

          <div className="mt-7 grid gap-3 rounded-2xl border border-[#D4AF37]/25 bg-[#05070D]/85 p-5 sm:grid-cols-2">
            <div>
              <div className="text-[11px] font-mono text-[#94A3B8] uppercase">
                Demo Request Reference
              </div>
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
              <div className="text-[11px] font-mono text-[#94A3B8] uppercase">
                Selected Package
              </div>
              <div className="mt-1 text-sm font-medium text-[#E5EBF7]">
                {confirmation.packageName} · {confirmation.countryName} (
                {confirmation.formattedStartingPrice})
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono text-[#94A3B8] uppercase">
                Submission Date & Status
              </div>
              <div className="mt-1 text-sm font-medium text-emerald-300">
                {new Date(confirmation.submittedAt).toLocaleDateString()} · Submitted (Pending
                Qualification)
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-white/12 bg-white/[0.03] p-5">
            <div className="text-xs font-semibold tracking-wide text-[#FFD36A] uppercase">
              Your Private Request Tracking Link
            </div>
            <p className="mt-1 text-xs text-[#A4AEC4]">
              Save this link to check studio qualification and demo readiness at any time (email
              verification required).
            </p>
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
            {confirmation.confirmationEmailStatus === "delivered" ? (
              <p className="mt-2.5 text-xs text-emerald-300">
                A confirmation email with your reference and tracking link has been delivered.
              </p>
            ) : (
              <p className="mt-2.5 text-xs text-amber-200/90">
                Your brief is securely saved in our database (email dispatch status:{" "}
                {confirmation.confirmationEmailStatus}). Please bookmark the tracking link above.
              </p>
            )}
          </div>

          <div className="mt-6 space-y-2 rounded-2xl border border-white/10 bg-[#060B18] p-5 text-xs text-[#C8D1E3]">
            <div className="font-semibold text-[#F5F7FF]">What Happens Next</div>
            <ol className="list-decimal space-y-1.5 pl-4">
              <li>Our commercial & design directors review your brief and confirm qualification.</li>
              <li>We design your personalised homepage concept and deploy it to a private preview URL.</li>
              <li>You receive a private review link to explore desktop & mobile layouts, request adjustments, or approve.</li>
              <li>Only if you love the concept and explicitly accept a written regional quotation does full development begin.</li>
            </ol>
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

  const progressPct = Math.round((step / 12) * 100);
  const activeStepMeta = STEP_META[step - 1];

  return (
    <div className="relative overflow-hidden bg-[#05070D]">
      {/* Tasteful Ambient 3D Perspective Lighting & Golden Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.18),rgba(5,7,13,0)_68%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-28 right-[-8%] h-80 w-80 rounded-full border border-[#D4AF37]/20 bg-[#D4AF37]/6 blur-3xl"
      />

      {/* Premium Hero Section (Section 4) */}
      <section ref={heroRef} className="relative px-4 pt-28 pb-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl text-center">
          <div className="fd-hero-stagger inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-[#D4AF37]/45 bg-[#D4AF37]/12 px-3.5 py-1.5 text-center font-mono text-[10px] font-semibold tracking-[0.12em] text-[#FFD36A] uppercase sm:px-4 sm:text-[11px] sm:tracking-[0.18em]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>Bespoke Website Discovery &amp; Concept Studio</span>
          </div>

          <h1 className="fd-hero-stagger mx-auto mt-5 max-w-4xl font-display text-4xl font-bold tracking-tight text-[#F5F7FF] sm:text-5xl lg:text-6xl">
            See Your New Website{" "}
            <span className="bg-gradient-to-r from-[#F5D58A] via-[#FFD36A] to-[#C89B2B] bg-clip-text text-transparent">
              Before You Pay.
            </span>
          </h1>

          <p className="fd-hero-stagger mx-auto mt-5 max-w-3xl text-base leading-relaxed text-[#C8D1E3] sm:text-lg">
            Your business deserves more than a generic template. Tell us about your brand, your
            vision and your goals. Our team will create a personalised homepage concept so you can
            experience the possibilities before committing.
          </p>

          <div className="fd-hero-stagger mt-7 flex flex-wrap items-center justify-center gap-3">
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
            <button
              type="button"
              onClick={() => setResumeOpen((v) => !v)}
              className="btn-gold-glass inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-medium"
            >
              <FolderOpen className="h-4 w-4 text-[#FFD36A]" />
              Resume Saved Brief
            </button>
          </div>

          {/* 6 Trust Indicators */}
          <div className="fd-hero-stagger mx-auto mt-8 grid max-w-5xl grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {TRUST_INDICATORS.map((label) => (
              <div
                key={label}
                className="flex items-center justify-center gap-1.5 rounded-2xl border border-[#D4AF37]/25 bg-[#080E1E]/80 px-3 py-2.5 text-[11px] font-medium text-[#E5EBF7] backdrop-blur-md"
              >
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#FFD36A]" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Resume Draft Panel */}
      {resumeOpen && (
        <div className="mx-auto mb-8 max-w-3xl px-4 sm:px-6">
          <div className="rounded-3xl border border-[#D4AF37]/40 bg-[#091024]/95 p-5 space-y-3">
            <div className="text-sm font-semibold text-[#F5F7FF]">
              Resume a Previously Saved Discovery Brief
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                value={resumeTokenInput}
                onChange={(e) => setResumeTokenInput(e.target.value)}
                placeholder="Paste draft token (tn_draft_...)"
                className="rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 font-mono text-xs text-white"
              />
              <input
                type="email"
                value={resumeEmailInput}
                onChange={(e) => setResumeEmailInput(e.target.value)}
                placeholder="Business email (if entered in draft)"
                className="rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-xs text-white"
              />
            </div>
            {resumeError && <p className="text-xs text-rose-400">{resumeError}</p>}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => void handleResumeDraft()}
                className="btn-teranova-gradient rounded-full px-5 py-2 text-xs font-semibold"
              >
                Restore Brief
              </button>
              <button
                type="button"
                onClick={() => setResumeOpen(false)}
                className="rounded-full border border-white/15 px-4 py-2 text-xs text-[#C8D1E3]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Split Studio Workspace: Left 12-Step Wizard + Right Package Summary */}
      <section
        ref={formAnchorRef}
        className="relative mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8"
      >
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Left 8 cols: 12-Step Interactive Wizard */}
          <div className="min-w-0 lg:col-span-8">
            <div className="rounded-3xl border border-[#D4AF37]/35 bg-[#080F21]/90 p-5 shadow-[0_28px_80px_-24px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-7">
              {/* Top Progress Header */}
              <div className="border-b border-white/10 pb-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#FFD36A] uppercase">
                      Step {step} of 12 · {progressPct}% Complete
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
                    {isSavingDraft ? "Saving..." : "Save & Resume Later"}
                  </button>
                </div>

                {/* Animated Progress Bar */}
                <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#C89B2B] via-[#FFD36A] to-[#F5D58A] transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>

                {/* Compact Step Navigation Pills */}
                <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
                  {STEP_META.map((s) => {
                    const isCurrent = s.num === step;
                    const isDone = s.num < step;
                    return (
                      <button
                        key={s.num}
                        type="button"
                        onClick={() => setStep(s.num)}
                        className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all ${
                          isCurrent
                            ? "border-[#FFD36A] bg-[#D4AF37]/22 text-[#FFD36A]"
                            : isDone
                              ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-200"
                              : "border-white/10 bg-white/[0.02] text-[#8D9BB5] hover:text-white"
                        }`}
                      >
                        {s.num}. {s.title.split(" ")[0]}
                      </button>
                    );
                  })}
                </div>

                {draftStatusMsg && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
                    <span>{draftStatusMsg}</span>
                    {draftToken && (
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard.writeText(draftToken);
                          setCopiedDraft(true);
                          setTimeout(() => setCopiedDraft(false), 2000);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-300/40 px-2.5 py-1 font-mono text-[11px]"
                      >
                        <Copy className="h-3 w-3" />
                        {copiedDraft ? "Copied Token" : `Copy ${draftToken.slice(0, 14)}…`}
                      </button>
                    )}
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

              {/* Active Step Content */}
              <div className="py-6">
                {step <= 6 ? (
                  <DemoWizardStepsPrimary
                    step={step}
                    brief={brief}
                    fieldErrors={fieldErrors}
                    uploadedAssets={uploadedAssets}
                    onChangeBrief={setBrief}
                    onUploadFile={handleUploadFile}
                    onRemoveAsset={(assetId) => {
                      setUploadedAssets((prev) =>
                        prev.filter((a) => a.assetId !== assetId)
                      );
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
                ) : (
                  <DemoWizardStepsSecondary
                    step={step}
                    brief={brief}
                    fieldErrors={fieldErrors}
                    uploadedAssets={uploadedAssets}
                    onChangeBrief={setBrief}
                    onJumpToStep={(target) => setStep(target)}
                  />
                )}
              </div>

              {submitError && (
                <div className="mb-4 rounded-2xl border border-rose-500/40 bg-rose-500/12 p-3.5 text-xs text-rose-200">
                  {submitError}
                </div>
              )}

              {/* Bottom Navigation Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  disabled={step === 1}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-5 py-2.5 text-xs font-semibold text-[#E5EBF7] hover:border-[#D4AF37]/45 disabled:opacity-35"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>

                <div className="flex items-center gap-2 text-[11px] text-[#8D9BB5]">
                  <Lock className="h-3.5 w-3.5 text-[#FFD36A]" />
                  Encrypted submission · No credit card required
                </div>

                {step < 12 ? (
                  <button
                    type="button"
                    data-testid="demo-next-step"
                    onClick={handleNextStep}
                    className="btn-teranova-gradient inline-flex items-center gap-1.5 rounded-full px-6 py-2.5 text-xs font-bold"
                  >
                    Next Step <ArrowRight className="h-3.5 w-3.5" />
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

          {/* Right 4 cols: Sticky Authoritative Selected Package Summary */}
          <div className="min-w-0 lg:sticky lg:top-24 lg:col-span-4">
            <DemoPackageSummaryCard
              selectedPackageId={brief.selectedPackageId}
              onSelectPackage={(pkgId) => {
                setBrief((prev) => ({ ...prev, selectedPackageId: pkgId }));
                trackAnalyticsEvent("package_selected", {
                  package_id: pkgId,
                  country_code: brief.countryCode,
                });
                fireFunnel("package_selected");
              }}
              turnaroundNotice={turnaroundNotice}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
