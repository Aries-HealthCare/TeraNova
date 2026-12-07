"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  Calendar,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FolderKanban,
  Globe2,
  Layers,
  Mail,
  MessageSquare,
  Phone,
  Plus,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  DEMO_REQUEST_STATUSES,
  DEMO_STATUS_LABELS,
  type DemoPriority,
  type DemoRequestStatus,
} from "@/lib/demo-types";
import {
  formatShortDate,
  getInitials,
  getPriorityBadgeClass,
  getStatusBadgeClass,
  type AdminDetailResponse,
  type GeneratedBriefPayload,
} from "@/components/admin/admin-crm-types";

type InspectorTab = "overview" | "pipeline" | "brief" | "timeline";

function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

interface AdminDealInspectorDrawerProps {
  detail: AdminDetailResponse | null;
  loading: boolean;
  onClose: () => void;
  briefOut: GeneratedBriefPayload | null;
  nextStatus: DemoRequestStatus;
  setNextStatus: (s: DemoRequestStatus) => void;
  nextPriority: DemoPriority;
  setNextPriority: (p: DemoPriority) => void;
  assignedTo: string;
  setAssignedTo: (v: string) => void;
  followUpAt: string;
  setFollowUpAt: (v: string) => void;
  internalNote: string;
  setInternalNote: (v: string) => void;
  customerMessage: string;
  setCustomerMessage: (v: string) => void;
  mutationBanner: string;
  verTitle: string;
  setVerTitle: (v: string) => void;
  verUrl: string;
  setVerUrl: (v: string) => void;
  verExplain: string;
  setVerExplain: (v: string) => void;
  verHighlights: string;
  setVerHighlights: (v: string) => void;
  verInstructions: string;
  setVerInstructions: (v: string) => void;
  verExpiryDays: number;
  setVerExpiryDays: (v: number) => void;
  createdReviewUrl: string;
  onGenerateBrief: () => Promise<void>;
  onUpdateRequest: () => Promise<void>;
  onAttachVersion: (e: React.FormEvent) => Promise<void>;
  onRevokeVersion: (versionId: string) => Promise<void>;
  onConvertQuote: () => Promise<void>;
}

export function AdminDealInspectorDrawer({
  detail,
  loading,
  onClose,
  briefOut,
  nextStatus,
  setNextStatus,
  nextPriority,
  setNextPriority,
  assignedTo,
  setAssignedTo,
  followUpAt,
  setFollowUpAt,
  internalNote,
  setInternalNote,
  customerMessage,
  setCustomerMessage,
  mutationBanner,
  verTitle,
  setVerTitle,
  verUrl,
  setVerUrl,
  verExplain,
  setVerExplain,
  verHighlights,
  setVerHighlights,
  verInstructions,
  setVerInstructions,
  verExpiryDays,
  setVerExpiryDays,
  createdReviewUrl,
  onGenerateBrief,
  onUpdateRequest,
  onAttachVersion,
  onRevokeVersion,
  onConvertQuote,
}: AdminDealInspectorDrawerProps) {
  const [tab, setTab] = useState<InspectorTab>("overview");
  const [copiedId, setCopiedId] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedReview, setCopiedReview] = useState(false);

  useEffect(() => {
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  if (!detail && !loading) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        aria-label="CRM Deal Inspector"
        className="relative z-10 flex h-full w-full max-w-3xl flex-col border-l border-white/12 bg-[#080E1E] shadow-[-24px_0_80px_rgba(0,0,0,0.85)]"
      >
        {loading || !detail ? (
          <div className="flex h-full items-center justify-center p-8 text-sm text-slate-400">
            Loading deal record...
          </div>
        ) : (
          <>
            {/* Drawer Header */}
            <div className="border-b border-white/10 bg-[#0B1226] px-5 py-4 sm:px-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/15 font-display text-sm font-bold text-[#FFD36A]">
                    {getInitials(detail.brief.company.companyName || detail.brief.contact.fullName)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard.writeText(detail.requestId);
                          setCopiedId(true);
                          setTimeout(() => setCopiedId(false), 1600);
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#FFD36A] hover:border-[#D4AF37]/40"
                      >
                        {detail.requestId}
                        <Copy className="h-2.5 w-2.5" />
                        {copiedId && <span className="text-[10px] text-emerald-300">Copied</span>}
                      </button>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getStatusBadgeClass(
                          detail.status
                        )}`}
                      >
                        {DEMO_STATUS_LABELS[detail.status] || detail.status}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${getPriorityBadgeClass(
                          detail.priority
                        )}`}
                      >
                        {detail.priority}
                      </span>
                    </div>
                    <h2 className="mt-1.5 truncate font-display text-xl font-bold text-white">
                      {detail.brief.company.companyName}
                    </h2>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300">
                      <span>{detail.brief.contact.fullName}</span>
                      <a
                        href={`mailto:${detail.brief.contact.businessEmail}`}
                        className="inline-flex items-center gap-1 text-cyan-300 hover:underline"
                      >
                        <Mail className="h-3 w-3" />
                        {detail.brief.contact.businessEmail}
                      </a>
                      {detail.brief.contact.phoneNumber && (
                        <span className="inline-flex items-center gap-1 text-slate-400">
                          <Phone className="h-3 w-3" />
                          {detail.brief.contact.phoneDialCode} {detail.brief.contact.phoneNumber}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close deal drawer"
                  className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-400 hover:border-white/25 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Quick Deal Value & Primary Actions Strip */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-white/10 bg-[#060B18] px-3.5 py-2.5">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                  <div>
                    <span className="text-slate-400">Package: </span>
                    <strong className="text-white">
                      {detail.pricingSnapshot?.packageName || detail.brief.selectedPackageId}
                    </strong>
                  </div>
                  <div>
                    <span className="text-slate-400">Region Value: </span>
                    <strong className="text-[#FFD36A]">
                      {detail.pricingSnapshot?.countryCode || detail.brief.countryCode} ·{" "}
                      {detail.pricingSnapshot?.formattedStartingPrice || "Custom"}
                    </strong>
                  </div>
                  {detail.linkedQuoteId && (
                    <div>
                      <span className="text-slate-400">Quote: </span>
                      <strong className="font-mono text-emerald-300">{detail.linkedQuoteId}</strong>
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      setTab("brief");
                      await onGenerateBrief();
                    }}
                    className="btn-teranova-gradient inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold"
                  >
                    <Sparkles className="h-3.5 w-3.5" /> Generate AI Brief
                  </button>
                  <button
                    type="button"
                    onClick={() => void onConvertQuote()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Create Quote
                  </button>
                </div>
              </div>

              {mutationBanner && (
                <div className="mt-3 rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/12 px-3.5 py-2 text-xs text-[#FFD36A]">
                  {mutationBanner}
                </div>
              )}

              {/* CRM Sub-Navigation Tabs */}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {(
                  [
                    ["overview", "Overview & Scope", Layers],
                    ["pipeline", "CRM & Demo Versions", FolderKanban],
                    ["brief", "AI Dev Brief", FileCode2],
                    ["timeline", "Activity & Emails", Activity],
                  ] as const
                ).map(([id, label, Icon]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTab(id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      tab === id
                        ? "border border-[#D4AF37]/45 bg-[#D4AF37]/18 text-[#FFD36A]"
                        : "border border-transparent text-slate-400 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Scrollable Tab Content */}
            <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
              {tab === "overview" && (
                <>
                  {/* Contact & Company Summary Grid */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-white/10 bg-[#0B1226]/70 p-4 text-xs space-y-2">
                      <div className="font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                        Account & Contact Profile
                      </div>
                      <div className="space-y-1 text-slate-300">
                        <div>
                          <span className="text-slate-400">Industry:</span>{" "}
                          <span className="text-white">{detail.brief.company.industry}</span>
                        </div>
                        <div>
                          <span className="text-slate-400">Market:</span>{" "}
                          <span className="text-white">
                            {detail.pricingSnapshot?.countryName || detail.brief.countryCode}
                          </span>
                        </div>
                        {detail.brief.company.existingWebsiteUrl && (
                          <div className="flex items-center gap-1">
                            <Globe2 className="h-3 w-3 text-cyan-300" />
                            <a
                              href={detail.brief.company.existingWebsiteUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="truncate text-cyan-300 underline"
                            >
                              {detail.brief.company.existingWebsiteUrl}
                            </a>
                          </div>
                        )}
                        <div>
                          <span className="text-slate-400">Primary Objective:</span>{" "}
                          <span className="text-white">
                            {detail.brief.audience.primaryObjective || "—"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#0B1226]/70 p-4 text-xs space-y-2">
                      <div className="font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                        Design & Visual Direction
                      </div>
                      <div className="space-y-1 text-slate-300">
                        <div>
                          <span className="text-slate-400">Styles:</span>{" "}
                          <span className="text-white">
                            {detail.brief.design.preferredStyles.join(", ") || "Let TeraNova Recommend"}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400">Animation Tier:</span>{" "}
                          <span className="text-white">
                            {detail.brief.design.animationPreference || "Standard"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 pt-1">
                          <span className="text-slate-400">Colors:</span>
                          {[
                            detail.brief.branding.primaryColor,
                            detail.brief.branding.secondaryColor,
                            detail.brief.branding.accentColor,
                          ].map((hex, i) => (
                            <span
                              key={`${hex}-${i}`}
                              className="inline-flex items-center gap-1 rounded border border-white/15 bg-black/40 px-1.5 py-0.5 font-mono text-[10px]"
                            >
                              <span
                                className="h-2.5 w-2.5 rounded-full border border-white/30"
                                style={{ backgroundColor: hex }}
                              />
                              {hex}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Business Description & Expectations */}
                  <div className="rounded-xl border border-white/10 bg-[#0B1226]/70 p-4 text-xs space-y-2">
                    <div className="font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                      Company Overview & Expectations
                    </div>
                    <p className="leading-relaxed text-slate-200">
                      {detail.brief.company.description || "No description provided."}
                    </p>
                    {detail.brief.design.lookAndFeelDescription && (
                      <div className="rounded-lg border border-white/10 bg-black/30 p-2.5 text-slate-300">
                        <strong className="text-[#FFD36A]">Design Notes:</strong>{" "}
                        {detail.brief.design.lookAndFeelDescription}
                      </div>
                    )}
                  </div>

                  {/* Commercial Scope Separation */}
                  <div className="grid gap-3 sm:grid-cols-2 text-xs">
                    <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/8 p-3.5 space-y-1.5">
                      <div className="font-semibold text-emerald-300">
                        Included Pages ({detail.brief.packageRequirements?.includedPages?.length ?? 0})
                      </div>
                      <ul className="space-y-0.5 text-slate-200">
                        {(detail.brief.packageRequirements?.includedPages || []).map((p, idx) => (
                          <li key={`${p.pageId}-${idx}`}>
                            • {p.customName ? `${p.label}: ${p.customName}` : p.label}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-amber-400/25 bg-amber-500/8 p-3.5 space-y-1.5">
                      <div className="font-semibold text-amber-200">
                        Additional / Upsell Pages (
                        {detail.brief.packageRequirements?.additionalPages?.length ?? 0})
                      </div>
                      {(detail.brief.packageRequirements?.additionalPages || []).length === 0 ? (
                        <p className="text-slate-400">Within included package page allowance.</p>
                      ) : (
                        <ul className="space-y-1 text-amber-100">
                          {(detail.brief.packageRequirements?.additionalPages || []).map((p, idx) => (
                            <li key={`${p.pageId}-${idx}`}>
                              • {p.customName ? `${p.label}: ${p.customName}` : p.label}{" "}
                              <span className="font-mono text-[10px] text-amber-300 uppercase">
                                [{p.classification}]
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/8 p-3.5 space-y-1.5">
                      <div className="font-semibold text-emerald-300">Included Functionality</div>
                      <ul className="space-y-0.5 text-slate-200">
                        {(detail.brief.packageRequirements?.includedFunctionality || []).map((fid) => (
                          <li key={fid}>• {fid}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-amber-400/25 bg-amber-500/8 p-3.5 space-y-1.5">
                      <div className="font-semibold text-amber-200">
                        Out-of-Package / Custom Requests
                      </div>
                      {detail.brief.packageRequirements?.additionalFunctionalityRequest && (
                        <p className="text-amber-100">
                          {detail.brief.packageRequirements.additionalFunctionalityRequest}
                        </p>
                      )}
                      {(detail.brief.packageRequirements?.additionalRequestedFeatures || []).map(
                        (af) => (
                          <div key={af.featureId} className="text-amber-100">
                            • {af.label} ({af.classification})
                          </div>
                        )
                      )}
                      {detail.brief.packageRequirements?.customSoftwareAndIntegrations && (
                        <p className="text-cyan-300">
                          Custom Software: {detail.brief.packageRequirements.customSoftwareAndIntegrations}
                        </p>
                      )}
                      {!detail.brief.packageRequirements?.additionalFunctionalityRequest &&
                        (detail.brief.packageRequirements?.additionalRequestedFeatures || []).length ===
                          0 &&
                        !detail.brief.packageRequirements?.customSoftwareAndIntegrations && (
                          <p className="text-slate-400">None beyond package scope.</p>
                        )}
                    </div>
                  </div>

                  {/* Uploaded Brand Assets */}
                  {detail.assets.length > 0 && (
                    <div className="rounded-xl border border-white/10 bg-[#0B1226]/70 p-4 space-y-2.5">
                      <div className="font-mono text-[10px] font-semibold tracking-wider text-[#FFD36A] uppercase">
                        Private Brand Assets ({detail.assets.length})
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {detail.assets.map((a) => (
                          <a
                            key={a.assetId}
                            href={`/api/admin/demo-requests/${encodeURIComponent(
                              detail.requestId
                            )}/assets/${encodeURIComponent(a.assetId)}`}
                            className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#060B18] px-3 py-2 text-xs text-slate-200 hover:border-[#D4AF37]/45"
                          >
                            <div className="min-w-0">
                              <div className="truncate font-medium">{a.originalFilename}</div>
                              <div className="text-[10px] text-slate-400">
                                {a.category} · {(a.sizeBytes / 1024).toFixed(1)} KB · {a.scanStatus}
                              </div>
                            </div>
                            <Download className="h-3.5 w-3.5 shrink-0 text-[#FFD36A]" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {tab === "pipeline" && (
                <>
                  {/* Lifecycle Status & Assignment Form */}
                  <div className="rounded-xl border border-white/10 bg-[#0B1226]/80 p-4 space-y-3 text-xs">
                    <div className="font-mono text-[10px] font-semibold tracking-wider text-[#FFD36A] uppercase">
                      Deal Lifecycle, Owner & Follow-Up
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                          Pipeline Stage
                        </label>
                        <select
                          value={nextStatus}
                          onChange={(e) => setNextStatus(e.target.value as DemoRequestStatus)}
                          className="w-full rounded-lg border border-white/15 bg-[#060B18] px-3 py-2 text-xs text-white"
                        >
                          {DEMO_REQUEST_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {DEMO_STATUS_LABELS[s]}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                          Priority
                        </label>
                        <select
                          value={nextPriority}
                          onChange={(e) => setNextPriority(e.target.value as DemoPriority)}
                          className="w-full rounded-lg border border-white/15 bg-[#060B18] px-3 py-2 text-xs text-white"
                        >
                          <option value="low">Low</option>
                          <option value="normal">Normal</option>
                          <option value="high">High</option>
                          <option value="urgent">Urgent</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                          Assigned Owner
                        </label>
                        <input
                          type="text"
                          value={assignedTo}
                          onChange={(e) => setAssignedTo(e.target.value)}
                          placeholder="founder@teranovainfotech.com"
                          className="w-full rounded-lg border border-white/15 bg-[#060B18] px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                          Follow-Up Date
                        </label>
                        <input
                          type="date"
                          value={followUpAt}
                          onChange={(e) => setFollowUpAt(e.target.value)}
                          className="w-full rounded-lg border border-white/15 bg-[#060B18] px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                          Private CRM Note (Internal Only)
                        </label>
                        <textarea
                          rows={2}
                          value={internalNote}
                          onChange={(e) => setInternalNote(e.target.value)}
                          placeholder="Add internal deal qualification notes, pricing margins, or reminders..."
                          className="w-full rounded-lg border border-white/15 bg-[#060B18] px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[11px] font-semibold text-slate-300">
                          Optional Customer Status Email Message
                        </label>
                        <input
                          type="text"
                          value={customerMessage}
                          onChange={(e) => setCustomerMessage(e.target.value)}
                          placeholder="Optional message included if notifying customer of stage change..."
                          className="w-full rounded-lg border border-white/15 bg-[#060B18] px-3 py-2 text-xs text-white"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void onUpdateRequest()}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-4 py-2 text-xs font-semibold text-[#FFD36A] hover:bg-[#D4AF37]/25"
                    >
                      <Send className="h-3.5 w-3.5" /> Save Deal Updates
                    </button>
                  </div>

                  {/* Attach & Share Preview URL */}
                  <form
                    onSubmit={onAttachVersion}
                    className="rounded-xl border border-[#D4AF37]/30 bg-[#0B1226]/80 p-4 space-y-3 text-xs"
                  >
                    <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold text-[#FFD36A] uppercase">
                      <Plus className="h-3.5 w-3.5" /> Attach & Share Isolated Preview URL
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        value={verTitle}
                        onChange={(e) => setVerTitle(e.target.value)}
                        placeholder="Concept Title (e.g. Aurelia Homepage v1)"
                        className="rounded-lg border border-white/15 bg-[#060B18] px-3 py-2 text-xs text-white"
                      />
                      <input
                        type="url"
                        required
                        value={verUrl}
                        onChange={(e) => setVerUrl(e.target.value)}
                        placeholder="https://client-preview.vercel.app"
                        className="rounded-lg border border-white/15 bg-[#060B18] px-3 py-2 text-xs text-white"
                      />
                      <textarea
                        rows={2}
                        required
                        value={verExplain}
                        onChange={(e) => setVerExplain(e.target.value)}
                        placeholder="Short design rationale for the customer..."
                        className="sm:col-span-2 rounded-lg border border-white/15 bg-[#060B18] px-3 py-2 text-xs text-white"
                      />
                      <textarea
                        rows={2}
                        value={verHighlights}
                        onChange={(e) => setVerHighlights(e.target.value)}
                        placeholder="Key highlights (one per line)"
                        className="rounded-lg border border-white/15 bg-[#060B18] px-3 py-2 text-xs text-white"
                      />
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={verInstructions}
                          onChange={(e) => setVerInstructions(e.target.value)}
                          placeholder="Review instructions (optional)"
                          className="w-full rounded-lg border border-white/15 bg-[#060B18] px-3 py-2 text-xs text-white"
                        />
                        <div className="flex items-center gap-2">
                          <span className="shrink-0 text-slate-400">Expires (days):</span>
                          <input
                            type="number"
                            min={1}
                            max={60}
                            value={verExpiryDays}
                            onChange={(e) => setVerExpiryDays(Number(e.target.value || 14))}
                            className="w-full rounded-lg border border-white/15 bg-[#060B18] px-3 py-2 text-xs text-white"
                          />
                        </div>
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="btn-teranova-gradient rounded-lg px-4 py-2 text-xs font-bold"
                    >
                      Attach & Generate Private Review Link
                    </button>

                    {createdReviewUrl && (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-400/35 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                        <a
                          href={createdReviewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="truncate underline"
                        >
                          {createdReviewUrl}
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            void navigator.clipboard.writeText(createdReviewUrl);
                            setCopiedReview(true);
                            setTimeout(() => setCopiedReview(false), 1800);
                          }}
                          className="inline-flex items-center gap-1 rounded border border-emerald-400/40 px-2 py-1 text-[11px] font-semibold"
                        >
                          <Copy className="h-3 w-3" />
                          {copiedReview ? "Copied" : "Copy Link"}
                        </button>
                      </div>
                    )}
                  </form>

                  {/* Attached Versions List */}
                  {detail.versions.length > 0 && (
                    <div className="space-y-2">
                      <div className="font-mono text-[10px] font-semibold text-slate-400 uppercase">
                        Preview Versions ({detail.versions.length})
                      </div>
                      {detail.versions.map((v) => (
                        <div
                          key={v.versionId}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0B1226]/70 p-3 text-xs"
                        >
                          <div>
                            <div className="font-semibold text-white">
                              v{v.versionNumber} — {v.title}
                              {v.approvedAt && (
                                <span className="ml-2 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] text-emerald-300">
                                  APPROVED
                                </span>
                              )}
                              {v.revokedAt && (
                                <span className="ml-2 rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] text-rose-300">
                                  REVOKED
                                </span>
                              )}
                            </div>
                            <div className="mt-0.5 text-[11px] text-slate-400">
                              Views: {v.viewCount} · Expires {formatShortDate(v.expiresAt)} ·{" "}
                              <a
                                href={v.previewUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-0.5 text-[#FFD36A] underline"
                              >
                                Preview <ExternalLink className="h-3 w-3" />
                              </a>
                            </div>
                          </div>
                          {!v.revokedAt && (
                            <button
                              type="button"
                              onClick={() => void onRevokeVersion(v.versionId)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-400/35 px-2.5 py-1 text-[11px] text-rose-300 hover:bg-rose-500/15"
                            >
                              <Trash2 className="h-3 w-3" /> Revoke
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {tab === "brief" && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0B1226]/80 p-4">
                    <div className="text-xs text-slate-300">
                      Generates a package-restricted Antigravity prompt, Markdown spec, and JSON brief.
                    </div>
                    <button
                      type="button"
                      onClick={() => void onGenerateBrief()}
                      className="btn-teranova-gradient inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {briefOut ? "Regenerate Brief" : "Generate Brief"}
                    </button>
                  </div>

                  {briefOut && (
                    <div className="rounded-xl border border-[#D4AF37]/40 bg-[#05070D] p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-[#FFD36A]">
                          Antigravity Website Development Prompt
                        </span>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              void navigator.clipboard.writeText(briefOut.antigravityPrompt);
                              setCopiedPrompt(true);
                              setTimeout(() => setCopiedPrompt(false), 1800);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#D4AF37]/50 px-2.5 py-1 text-[11px] font-semibold text-[#FFD36A]"
                          >
                            <Copy className="h-3 w-3" />
                            {copiedPrompt ? "Copied!" : "Copy Prompt"}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              downloadTextFile(
                                `${briefOut.requestId}-brief.md`,
                                briefOut.markdownBrief,
                                "text/markdown"
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-slate-200"
                          >
                            <Download className="h-3 w-3" /> .md
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              downloadTextFile(
                                `${briefOut.requestId}-brief.json`,
                                JSON.stringify(briefOut.structuredJson, null, 2),
                                "application/json"
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-slate-200"
                          >
                            <Download className="h-3 w-3" /> .json
                          </button>
                        </div>
                      </div>
                      <pre className="max-h-[460px] overflow-auto rounded-lg border border-white/10 bg-black/70 p-3 font-mono text-[11px] leading-relaxed text-slate-200 whitespace-pre-wrap">
                        {briefOut.antigravityPrompt}
                      </pre>
                    </div>
                  )}
                </div>
              )}

              {tab === "timeline" && (
                <div className="space-y-4 text-xs">
                  {/* Internal Notes */}
                  <div className="rounded-xl border border-white/10 bg-[#0B1226]/70 p-4 space-y-2.5">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold text-[#FFD36A] uppercase">
                      <MessageSquare className="h-3.5 w-3.5" /> Internal Notes ({detail.internalNotes.length})
                    </div>
                    {detail.internalNotes.length === 0 ? (
                      <p className="text-slate-400">No internal notes recorded yet.</p>
                    ) : (
                      detail.internalNotes.map((n) => (
                        <div key={n.noteId} className="rounded-lg border border-white/10 bg-[#060B18] p-2.5">
                          <div className="flex items-center justify-between text-[11px] text-slate-400">
                            <span>{n.authorEmail}</span>
                            <span>{formatShortDate(n.createdAt)}</span>
                          </div>
                          <p className="mt-1 text-slate-200">{n.note}</p>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Customer Feedback */}
                  {detail.feedback.length > 0 && (
                    <div className="rounded-xl border border-white/10 bg-[#0B1226]/70 p-4 space-y-2.5">
                      <div className="font-mono text-[10px] font-semibold text-cyan-300 uppercase">
                        Customer Review Feedback ({detail.feedback.length})
                      </div>
                      {detail.feedback.map((f) => (
                        <div key={f.feedbackId} className="rounded-lg border border-white/10 bg-[#060B18] p-2.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-semibold text-white">{f.actionType}</span>
                            <span className="text-slate-400">{formatShortDate(f.createdAt)}</span>
                          </div>
                          <pre className="mt-1 overflow-x-auto text-[11px] text-slate-300 whitespace-pre-wrap">
                            {JSON.stringify(f.payload, null, 2)}
                          </pre>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Status History */}
                  <div className="rounded-xl border border-white/10 bg-[#0B1226]/70 p-4 space-y-2.5">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold text-slate-400 uppercase">
                      <Calendar className="h-3.5 w-3.5" /> Pipeline Timeline ({detail.statusHistory.length})
                    </div>
                    {detail.statusHistory.map((h) => (
                      <div
                        key={h.historyId}
                        className="flex items-start justify-between gap-3 border-l-2 border-[#D4AF37]/40 pl-3 py-1"
                      >
                        <div>
                          <div className="font-semibold text-slate-100">
                            {DEMO_STATUS_LABELS[h.newStatus as DemoRequestStatus] || h.newStatus}
                          </div>
                          {h.note && <div className="text-[11px] text-slate-400">{h.note}</div>}
                          <div className="text-[10px] text-slate-500">
                            {h.actorId} ({h.actorRole})
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-[10px] text-slate-500">
                          {formatShortDate(h.createdAt)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Email Notifications */}
                  <div className="rounded-xl border border-white/10 bg-[#0B1226]/70 p-4 space-y-2">
                    <div className="font-mono text-[10px] font-semibold text-slate-400 uppercase">
                      Email Notifications ({detail.notifications.length})
                    </div>
                    {detail.notifications.length === 0 ? (
                      <p className="text-slate-400">No email notifications recorded yet.</p>
                    ) : (
                      detail.notifications.map((n) => (
                        <div
                          key={n.notificationId}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#060B18] px-3 py-2 text-[11px]"
                        >
                          <div className="min-w-0">
                            <span
                              className={`mr-2 inline-block rounded border px-1.5 py-0.5 font-mono text-[10px] ${getStatusBadgeClass(
                                n.status
                              )}`}
                            >
                              {n.status}
                            </span>
                            <span className="text-slate-200">{n.eventType}</span> →{" "}
                            <span className="text-slate-400">{n.recipientEmail}</span>
                            {n.lastError && (
                              <div className="mt-1 text-rose-300">Error: {n.lastError}</div>
                            )}
                          </div>
                          <span className="text-slate-500">{formatShortDate(n.createdAt)}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
