"use client";

import { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  ExternalLink,
  Heart,
  Lock,
  MessageSquare,
  Monitor,
  PauseCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tablet,
  Upload,
} from "lucide-react";
import type { DemoFeedbackPayload, DemoRequestStatus } from "@/lib/demo-types";

interface VerifiedDemoReview {
  requestId: string;
  companyName: string;
  status: DemoRequestStatus;
  packageName: string;
  countryName: string;
  formattedStartingPrice: string;
  version: {
    versionId: string;
    versionNumber: number;
    title: string;
    previewUrl: string;
    designExplanation: string;
    highlights: string[];
    reviewInstructions: string | null;
    expiresAt: string;
    approvedAt: string | null;
  };
  revisionPolicy: {
    maxFreeRevisions: number;
    revisionsUsed: number;
    freeRevisionsRemaining: number;
  };
}

const EMPTY_FEEDBACK: DemoFeedbackPayload = {
  overallFeedback: "",
  colorChanges: "",
  typographyChanges: "",
  layoutChanges: "",
  homepageSectionChanges: "",
  imageChanges: "",
  contentChanges: "",
  animationChanges: "",
  functionalityChanges: "",
  mobileExperienceChanges: "",
  additionalComments: "",
  attachmentAssetIds: [],
};

export function DemoReviewPortalClient({ reviewToken }: { reviewToken: string }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [review, setReview] = useState<VerifiedDemoReview | null>(null);
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [activePanel, setActivePanel] = useState<
    null | "changes" | "discussion" | "not_ready"
  >(null);
  const [feedback, setFeedback] = useState<DemoFeedbackPayload>(EMPTY_FEEDBACK);
  const [discussionNote, setDiscussionNote] = useState("");
  const [actionBusy, setActionBusy] = useState(false);
  const [actionResult, setActionResult] = useState<{ ok: boolean; message: string } | null>(
    null
  );
  const [uploadingScreenshot, setUploadingScreenshot] = useState(false);

  async function handleVerifyEmail(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`/api/demo/review/${encodeURIComponent(reviewToken)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify", email: email.trim() }),
      });
      const json = (await res.json()) as VerifiedDemoReview & {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setError(json.error || "Unable to verify access to this private demo.");
      } else {
        setReview(json);
      }
    } catch {
      setError("Network error while verifying demo access.");
    } finally {
      setLoading(false);
    }
  }

  async function handleUploadFeedbackScreenshot(file: File) {
    setUploadingScreenshot(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("category", "feedback_screenshot");
      fd.append("reviewToken", reviewToken);
      fd.append("ownershipConfirmed", "true");
      const res = await fetch("/api/demo-requests/assets", { method: "POST", body: fd });
      const data = (await res.json()) as {
        ok?: boolean;
        asset?: { assetId: string };
        error?: string;
      };
      if (res.ok && data.ok && data.asset) {
        setFeedback((prev) => ({
          ...prev,
          attachmentAssetIds: [...(prev.attachmentAssetIds || []), data.asset!.assetId],
        }));
      }
    } finally {
      setUploadingScreenshot(false);
    }
  }

  async function handleDecision(
    action: "approve" | "changes_requested" | "discussion_requested" | "not_ready"
  ) {
    setActionBusy(true);
    setActionResult(null);
    try {
      const res = await fetch(`/api/demo/review/${encodeURIComponent(reviewToken)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          email: email.trim(),
          feedback: action === "changes_requested" ? feedback : undefined,
          discussionNote:
            action === "discussion_requested" || action === "not_ready"
              ? discussionNote
              : undefined,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
        status?: DemoRequestStatus;
      };
      if (!res.ok || !json.ok) {
        setActionResult({
          ok: false,
          message: json.error || "Could not record your response.",
        });
      } else {
        setActionResult({
          ok: true,
          message: json.message || "Your response has been recorded.",
        });
        setActivePanel(null);
        if (json.status && review) {
          setReview({
            ...review,
            status: json.status,
            version:
              action === "approve"
                ? { ...review.version, approvedAt: new Date().toISOString() }
                : review.version,
          });
        }
      }
    } catch {
      setActionResult({ ok: false, message: "Network error while submitting decision." });
    } finally {
      setActionBusy(false);
    }
  }

  // Gate 1: Email Verification
  if (!review) {
    return (
      <section className="mx-auto max-w-xl px-4 pt-32 pb-24 sm:px-6">
        <div className="rounded-3xl border border-[#D4AF37]/42 bg-[#080F21]/95 p-7 shadow-2xl backdrop-blur-xl sm:p-9">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/12 px-3 py-1 font-mono text-[11px] font-semibold text-[#FFD36A] uppercase">
            <Lock className="h-3.5 w-3.5" /> Private Demo Verification
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold text-[#F5F7FF]">
            Your Vision. Brought to Life.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#B8C2D8]">
            This private homepage preview is reserved exclusively for your business. Enter the
            business email used on your discovery brief to unlock your interactive demo.
          </p>

          <form onSubmit={handleVerifyEmail} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="rev-email"
                className="mb-1.5 block text-xs font-semibold text-[#E5EBF7]"
              >
                Authorised Business Email
              </label>
              <input
                id="rev-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@yourcompany.com"
                className="w-full rounded-xl border border-white/15 bg-[#05070D] px-4 py-3 text-sm text-white focus:border-[#FFD36A] focus:outline-none"
              />
            </div>
            {error && (
              <div className="rounded-xl border border-rose-500/35 bg-rose-500/12 p-3 text-xs text-rose-200">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="btn-teranova-gradient w-full rounded-full py-3 text-sm font-bold disabled:opacity-50"
            >
              {loading ? "Verifying Access..." : "Unlock My Personalised Homepage Demo"}
            </button>
          </form>
        </div>
      </section>
    );
  }

  const frameWidthClass =
    viewport === "mobile"
      ? "max-w-[min(100%,390px)]"
      : viewport === "tablet"
        ? "max-w-[min(100%,768px)]"
        : "max-w-full";

  return (
    <section className="mx-auto max-w-7xl px-4 pt-28 pb-24 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="rounded-3xl border border-[#D4AF37]/40 bg-[#080F21]/92 p-6 backdrop-blur-xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/15 px-3.5 py-1 font-mono text-[11px] font-semibold text-[#FFD36A] uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            {review.companyName} · Demo Version v{review.version.versionNumber}
          </span>
          <span className="font-mono text-xs text-[#94A3B8]">
            Ref: {review.requestId} · Expires {review.version.expiresAt.slice(0, 10)}
          </span>
        </div>

        <h1 className="mt-4 font-display text-3xl font-bold text-[#F5F7FF] sm:text-5xl">
          Your Vision. Brought to Life.
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#C8D1E3] sm:text-base">
          {review.version.designExplanation}
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#05070D]/80 p-4 md:col-span-2">
            <div className="text-xs font-semibold tracking-wide text-[#FFD36A] uppercase">
              Key Design Highlights
            </div>
            <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {review.version.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2 text-xs text-[#E5EBF7]">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFD36A]" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
            {review.version.reviewInstructions && (
              <p className="mt-3 border-t border-white/10 pt-2.5 text-xs text-[#9FAAC0]">
                <strong>Review Notes:</strong> {review.version.reviewInstructions}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-[#D4AF37]/25 bg-[#05070D]/80 p-4 text-xs">
            <div className="font-mono text-[10px] text-[#FFD36A] uppercase">
              Selected Full-Build Reference
            </div>
            <div className="mt-1 font-display text-lg font-bold text-[#F5F7FF]">
              {review.packageName}
            </div>
            <div className="mt-0.5 font-mono text-base font-bold text-[#FFD36A]">
              {review.formattedStartingPrice}
            </div>
            <div className="mt-1 text-[#94A3B8]">{review.countryName}</div>
            <div className="mt-3 flex items-start gap-1.5 text-[11px] text-[#A4AEC4]">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
              Approving this demo does NOT create a binding contract or charge your card.
            </div>
          </div>
        </div>
      </div>

      {/* Preview Controls + Sandboxed Isolated Preview */}
      <div className="mt-6 rounded-3xl border border-white/12 bg-[#070D1D]/90 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <div className="inline-flex max-w-full flex-wrap rounded-full border border-white/15 bg-[#05070D] p-1">
            {(
              [
                ["desktop", "Desktop", Monitor],
                ["tablet", "Tablet", Tablet],
                ["mobile", "Mobile", Smartphone],
              ] as const
            ).map(([mode, label, Icon]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewport(mode)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold sm:px-3.5 ${
                  viewport === mode
                    ? "bg-[#D4AF37] text-[#05070D]"
                    : "text-[#C8D1E3] hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {label}
              </button>
            ))}
          </div>

          <a
            href={review.version.previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            Open Interactive Demo in New Tab
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="flex justify-center overflow-hidden rounded-2xl border border-[#D4AF37]/25 bg-black">
          <iframe
            title={review.version.title}
            src={review.version.previewUrl}
            sandbox="allow-scripts allow-forms allow-popups allow-same-origin"
            referrerPolicy="no-referrer"
            className={`h-[clamp(360px,68svh,640px)] w-full transition-all duration-300 ${frameWidthClass}`}
          />
        </div>
      </div>

      {/* Customer Decision Action Bar (Section 12) */}
      <div className="mt-6 rounded-3xl border border-[#D4AF37]/38 bg-[#080F21]/95 p-6">
        <div className="text-xs font-mono font-semibold tracking-[0.16em] text-[#FFD36A] uppercase">
          Your Next Step
        </div>
        <h2 className="mt-1 font-display text-2xl font-bold text-[#F5F7FF]">
          How does this personalised homepage feel?
        </h2>

        {actionResult && (
          <div
            className={`mt-4 rounded-2xl border p-4 text-sm ${
              actionResult.ok
                ? "border-emerald-400/40 bg-emerald-500/12 text-emerald-100"
                : "border-rose-400/40 bg-rose-500/12 text-rose-100"
            }`}
          >
            {actionResult.message}
          </div>
        )}

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            disabled={actionBusy}
            onClick={() => void handleDecision("approve")}
            className="btn-teranova-gradient flex items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-xs font-bold"
          >
            <Heart className="h-4 w-4" />
            I Love It — Let&apos;s Build My Website
          </button>

          <button
            type="button"
            onClick={() => setActivePanel(activePanel === "changes" ? null : "changes")}
            className="flex items-center justify-center gap-2 rounded-2xl border border-[#D4AF37]/45 bg-[#D4AF37]/12 px-4 py-3.5 text-xs font-semibold text-[#FFD36A] hover:bg-[#D4AF37]/20"
          >
            <MessageSquare className="h-4 w-4" />
            Request Design Changes ({review.revisionPolicy.freeRevisionsRemaining} free left)
          </button>

          <button
            type="button"
            onClick={() =>
              setActivePanel(activePanel === "discussion" ? null : "discussion")
            }
            className="flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-3.5 text-xs font-semibold text-[#F5F7FF] hover:border-[#D4AF37]/40"
          >
            <Calendar className="h-4 w-4 text-[#FFD36A]" />
            Schedule a Discussion
          </button>

          <button
            type="button"
            onClick={() =>
              setActivePanel(activePanel === "not_ready" ? null : "not_ready")
            }
            className="flex items-center justify-center gap-2 rounded-2xl border border-white/12 bg-white/[0.02] px-4 py-3.5 text-xs font-medium text-[#B8C2D8] hover:text-white"
          >
            <PauseCircle className="h-4 w-4" />
            Not Ready Yet
          </button>
        </div>

        {/* Structured 11-Field Design Feedback Form (Section 13) */}
        {activePanel === "changes" && (
          <div className="mt-6 space-y-4 rounded-2xl border border-[#D4AF37]/30 bg-[#05070D]/90 p-5">
            <div className="text-sm font-semibold text-[#FFD36A]">
              Structured Design Feedback — Recorded Against Demo v{review.version.versionNumber}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  ["overallFeedback", "Overall design feedback"],
                  ["colorChanges", "Colour changes"],
                  ["typographyChanges", "Typography changes"],
                  ["layoutChanges", "Layout changes"],
                  ["homepageSectionChanges", "Homepage section changes"],
                  ["imageChanges", "Image changes"],
                  ["contentChanges", "Content changes"],
                  ["animationChanges", "Animation changes"],
                  ["functionalityChanges", "Functionality changes"],
                  ["mobileExperienceChanges", "Mobile experience changes"],
                ] as const
              ).map(([field, label]) => (
                <div key={field}>
                  <label className="mb-1 block text-xs font-medium text-[#D8DEE8]">
                    {label}
                  </label>
                  <textarea
                    rows={2}
                    value={feedback[field]}
                    onChange={(e) =>
                      setFeedback((prev) => ({ ...prev, [field]: e.target.value }))
                    }
                    className="w-full rounded-xl border border-white/15 bg-[#080F21] px-3 py-2 text-xs text-white"
                  />
                </div>
              ))}
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-[#D8DEE8]">
                  Additional comments
                </label>
                <textarea
                  rows={2}
                  value={feedback.additionalComments}
                  onChange={(e) =>
                    setFeedback((prev) => ({
                      ...prev,
                      additionalComments: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-white/15 bg-[#080F21] px-3 py-2 text-xs text-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/15 px-3.5 py-2 text-xs text-[#E5EBF7]">
                <Upload className="h-3.5 w-3.5 text-[#FFD36A]" />
                {uploadingScreenshot
                  ? "Uploading screenshot..."
                  : `Attach Annotated Screenshot (${feedback.attachmentAssetIds?.length || 0} attached)`}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleUploadFeedbackScreenshot(f);
                  }}
                />
              </label>

              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void handleDecision("changes_requested")}
                className="btn-teranova-gradient rounded-full px-6 py-2.5 text-xs font-bold disabled:opacity-50"
              >
                Submit Design Revision Request
              </button>
            </div>
          </div>
        )}

        {/* Schedule Discussion / Not Ready Panels */}
        {(activePanel === "discussion" || activePanel === "not_ready") && (
          <div className="mt-6 space-y-3 rounded-2xl border border-white/15 bg-[#05070D]/90 p-5">
            <div className="text-sm font-semibold text-[#F5F7FF]">
              {activePanel === "discussion"
                ? "Schedule a Strategy & Scope Discussion"
                : "Optional Feedback (Zero Pressure)"}
            </div>
            <textarea
              rows={3}
              value={discussionNote}
              onChange={(e) => setDiscussionNote(e.target.value)}
              placeholder={
                activePanel === "discussion"
                  ? "Share preferred dates/times or questions you want to walk through with our director..."
                  : "Optionally let us know if timing, budget, or direction wasn't quite right..."
              }
              className="w-full rounded-xl border border-white/15 bg-[#080F21] px-3.5 py-2.5 text-xs text-white"
            />
            <button
              type="button"
              disabled={actionBusy}
              onClick={() =>
                void handleDecision(
                  activePanel === "discussion" ? "discussion_requested" : "not_ready"
                )
              }
              className="btn-teranova-gradient rounded-full px-6 py-2.5 text-xs font-bold"
            >
              {activePanel === "discussion"
                ? "Request Consultation Call"
                : "Submit Feedback"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
