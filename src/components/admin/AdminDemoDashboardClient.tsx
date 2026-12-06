"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  Filter,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  DEMO_INDUSTRIES,
  DEMO_REQUEST_STATUSES,
  DEMO_STATUS_LABELS,
  type DemoPriority,
  type DemoProjectBrief,
  type DemoRequestStatus,
} from "@/lib/demo-types";

interface AdminListResponse {
  actor: { email: string; role: string };
  storageStatus: { provider: string; configured: boolean; reason?: string };
  overview: {
    totalDemoRequests: number;
    newRequests: number;
    qualifiedLeads: number;
    awaitingInformation: number;
    demosInDevelopment: number;
    demosReadyForReview: number;
    demosShared: number;
    demosViewed: number;
    changesRequested: number;
    approvedDemos: number;
    quotationsIssued: number;
    depositsReceived: number;
    convertedCustomers: number;
    demoToSaleConversionRate: number;
  };
  analytics: {
    formCompletionRate: number | null;
    stepCompletions: Record<number, number>;
    qualificationRate: number;
    avgDemoPrepHours: number | null;
    demoApprovalRate: number;
    demoToPaidConversionRate: number;
    revenueByCountry: Record<string, { currency: string; totalMajor: number; count: number }>;
    revenueByPackage: Record<string, { count: number; estimatedTotalMajor: number }>;
    avgCostPerCompletedDemoMajor: number | null;
  };
  requests: {
    requestId: string;
    status: DemoRequestStatus;
    packageId: string;
    packageName: string;
    countryCode: string;
    countryName: string;
    currencyCode: string;
    formattedStartingPrice: string;
    customerName: string;
    customerEmail: string;
    companyName: string;
    industry: string;
    priority: DemoPriority;
    assignedTo: string | null;
    linkedQuoteId: string | null;
    followUpAt: string | null;
    submittedAt: string | null;
  }[];
}

interface AdminDetailResponse {
  requestId: string;
  status: DemoRequestStatus;
  priority: DemoPriority;
  assignedTo: string | null;
  followUpAt: string | null;
  linkedQuoteId: string | null;
  approvedDemoVersionId: string | null;
  demoCostEstimateMajor: number;
  pricingSnapshot: {
    packageId?: string;
    packageName?: string;
    countryCode?: string;
    countryName?: string;
    currencyCode?: string;
    formattedStartingPrice?: string;
    maxPagesLabel?: string;
  };
  brief: DemoProjectBrief;
  assets: {
    assetId: string;
    category: string;
    originalFilename: string;
    mimeType: string;
    sizeBytes: number;
    scanStatus: string;
    createdAt: string;
  }[];
  versions: {
    versionId: string;
    versionNumber: number;
    title: string;
    previewUrl: string;
    designExplanation: string;
    highlights: string[];
    expiresAt: string;
    revokedAt: string | null;
    sharedAt: string | null;
    viewCount: number;
    approvedAt: string | null;
  }[];
  feedback: {
    feedbackId: string;
    versionId: string;
    actionType: string;
    payload: Record<string, unknown>;
    submittedByEmail: string;
    createdAt: string;
  }[];
  statusHistory: {
    historyId: string;
    previousStatus: string | null;
    newStatus: string;
    actorId: string;
    actorRole: string;
    note: string | null;
    createdAt: string;
  }[];
  internalNotes: {
    noteId: string;
    authorEmail: string;
    note: string;
    followUpAt: string | null;
    createdAt: string;
  }[];
  notifications: {
    notificationId: string;
    eventType: string;
    recipientEmail: string;
    subject: string;
    status: string;
    lastError: string | null;
    createdAt: string;
  }[];
}

interface GeneratedBriefPayload {
  requestId: string;
  antigravityPrompt: string;
  markdownBrief: string;
  structuredJson: Record<string, unknown>;
}

function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AdminDemoDashboardClient() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [dashboard, setDashboard] = useState<AdminListResponse | null>(null);
  const [listError, setListError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [industryFilter, setIndustryFilter] = useState("");
  const [packageFilter, setPackageFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<AdminDetailResponse | null>(null);
  const [briefOut, setBriefOut] = useState<GeneratedBriefPayload | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // Admin mutation states
  const [nextStatus, setNextStatus] = useState<DemoRequestStatus>("under_review");
  const [nextPriority, setNextPriority] = useState<DemoPriority>("normal");
  const [assignedTo, setAssignedTo] = useState("");
  const [followUpAt, setFollowUpAt] = useState("");
  const [internalNote, setInternalNote] = useState("");
  const [customerMessage, setCustomerMessage] = useState("");
  const [mutationBanner, setMutationBanner] = useState("");

  // Attach demo version states
  const [verTitle, setVerTitle] = useState("");
  const [verUrl, setVerUrl] = useState("");
  const [verExplain, setVerExplain] = useState("");
  const [verHighlights, setVerHighlights] = useState("");
  const [verInstructions, setVerInstructions] = useState("");
  const [verExpiryDays, setVerExpiryDays] = useState(14);
  const [createdReviewUrl, setCreatedReviewUrl] = useState("");

  const fetchList = useCallback(async () => {
    setListError("");
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (statusFilter) params.set("status", statusFilter);
    if (industryFilter) params.set("industry", industryFilter);
    if (packageFilter) params.set("packageId", packageFilter);
    if (priorityFilter) params.set("priority", priorityFilter);

    const res = await fetch(`/api/admin/demo-requests?${params.toString()}`, {
      cache: "no-store",
    });
    if (res.status === 401 || res.status === 403) {
      setAuthenticated(false);
      setAuthChecked(true);
      return;
    }
    const json = (await res.json()) as AdminListResponse & { error?: string };
    setAuthChecked(true);
    if (!res.ok) {
      setListError(json.error || "Could not load demo requests.");
      return;
    }
    setAuthenticated(true);
    setDashboard(json);
  }, [industryFilter, packageFilter, priorityFilter, search, statusFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchList();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [fetchList]);

  async function loadDetail(requestId: string) {
    setSelectedId(requestId);
    setBriefOut(null);
    setCreatedReviewUrl("");
    setMutationBanner("");
    const res = await fetch(`/api/admin/demo-requests/${encodeURIComponent(requestId)}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const json = (await res.json()) as AdminDetailResponse;
      setDetail(json);
      setNextStatus(json.status);
      setNextPriority(json.priority);
      setAssignedTo(json.assignedTo || "");
      setFollowUpAt(json.followUpAt || "");
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/commercial/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: loginEmail.trim(), password: loginPassword }),
    });
    const json = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !json.ok) {
      setLoginError(json.error || "Authentication failed.");
      return;
    }
    setLoginPassword("");
    await fetchList();
  }

  async function handleLogout() {
    await fetch("/api/commercial/auth/session", { method: "DELETE" });
    setAuthenticated(false);
    setDashboard(null);
    setDetail(null);
  }

  async function handleGenerateBrief() {
    if (!selectedId) return;
    const res = await fetch(
      `/api/admin/demo-requests/${encodeURIComponent(selectedId)}/brief`,
      { method: "POST" }
    );
    if (res.ok) {
      setBriefOut((await res.json()) as GeneratedBriefPayload);
    }
  }

  async function handleUpdateRequest() {
    if (!selectedId) return;
    setMutationBanner("");
    const res = await fetch(
      `/api/admin/demo-requests/${encodeURIComponent(selectedId)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nextStatus,
          priority: nextPriority,
          assignedTo: assignedTo || null,
          followUpAt: followUpAt || null,
          internalNote: internalNote || undefined,
          customerMessage: customerMessage || undefined,
        }),
      }
    );
    const json = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !json.ok) {
      setMutationBanner(`Error: ${json.error || "Update failed"}`);
      return;
    }
    setInternalNote("");
    setCustomerMessage("");
    setMutationBanner("Request updated and audited.");
    await Promise.all([fetchList(), loadDetail(selectedId)]);
  }

  async function handleAttachVersion(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId) return;
    setMutationBanner("");
    const res = await fetch(
      `/api/admin/demo-requests/${encodeURIComponent(selectedId)}/versions`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: verTitle,
          previewUrl: verUrl,
          designExplanation: verExplain,
          highlights: verHighlights,
          reviewInstructions: verInstructions,
          expiresInDays: verExpiryDays,
          shareImmediately: true,
        }),
      }
    );
    const json = (await res.json()) as {
      ok?: boolean;
      reviewUrl?: string;
      error?: string;
    };
    if (!res.ok || !json.ok) {
      setMutationBanner(`Preview Error: ${json.error || "Failed to attach preview."}`);
      return;
    }
    setCreatedReviewUrl(json.reviewUrl || "");
    setVerTitle("");
    setVerUrl("");
    setVerExplain("");
    setVerHighlights("");
    setMutationBanner("Private demo preview attached and shared!");
    await Promise.all([fetchList(), loadDetail(selectedId)]);
  }

  async function handleRevokeVersion(versionId: string) {
    if (!selectedId) return;
    const res = await fetch(
      `/api/admin/demo-requests/${encodeURIComponent(selectedId)}/versions`,
      {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ versionId, reason: "Revoked by admin" }),
      }
    );
    if (res.ok) {
      setMutationBanner(`Revoked preview version ${versionId}.`);
      await loadDetail(selectedId);
    }
  }

  async function handleConvertQuote() {
    if (!selectedId) return;
    setMutationBanner("");
    const res = await fetch(
      `/api/admin/demo-requests/${encodeURIComponent(selectedId)}/convert-quote`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      }
    );
    const json = (await res.json()) as {
      ok?: boolean;
      quoteId?: string;
      error?: string;
    };
    if (!res.ok || !json.ok) {
      setMutationBanner(`Quotation Error: ${json.error || "Conversion failed."}`);
      return;
    }
    setMutationBanner(
      `Authorised draft quotation ${json.quoteId} created (requires approval & customer acceptance).`
    );
    await Promise.all([fetchList(), loadDetail(selectedId)]);
  }

  if (!authChecked) {
    return (
      <section className="mx-auto max-w-md px-4 pt-36 pb-24 text-center text-sm text-[#C8D1E3]">
        Verifying commercial RBAC session...
      </section>
    );
  }

  if (!authenticated) {
    return (
      <section className="mx-auto max-w-md px-4 pt-32 pb-24">
        <div className="rounded-3xl border border-[#D4AF37]/42 bg-[#080F21]/95 p-7 shadow-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/12 px-3 py-1 font-mono text-[11px] font-semibold text-[#FFD36A] uppercase">
            <Lock className="h-3.5 w-3.5" /> TeraNova Commercial RBAC
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-[#F5F7FF]">
            Demo Request Administration
          </h1>
          <p className="mt-1.5 text-xs text-[#9FAAC0]">
            Sign in with your authorised TeraNova commercial account (Sales Ops,
            Commercial Manager, or Founder).
          </p>
          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#E5EBF7]">Email</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#05070D] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#E5EBF7]">Password</label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#05070D] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            {loginError && <p className="text-xs text-rose-400">{loginError}</p>}
            <button
              type="submit"
              className="btn-teranova-gradient w-full rounded-full py-2.5 text-xs font-bold"
            >
              Sign In to Admin Dashboard
            </button>
          </form>
        </div>
      </section>
    );
  }

  const ov = dashboard?.overview;

  return (
    <section className="mx-auto max-w-[1440px] px-4 pt-28 pb-24 sm:px-6 lg:px-8 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#D4AF37]/38 bg-[#080F21]/92 p-5">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#FFD36A] uppercase">
            <ShieldCheck className="h-3.5 w-3.5" />
            Internal Demo Conversion Operations · {dashboard?.actor.email} ({dashboard?.actor.role})
          </div>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#F5F7FF] sm:text-3xl">
            Free Personalised Demo Command Center
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void fetchList()}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 text-xs text-[#E5EBF7] hover:border-[#D4AF37]/50"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/35 px-3.5 py-2 text-xs text-rose-200 hover:bg-rose-500/15"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </div>

      {listError && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-500/12 p-4 text-xs text-rose-200">
          {listError}
        </div>
      )}

      {/* 14-Metric Overview KPI Grid (Section 9) */}
      {ov && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {[
            ["Total Requests", ov.totalDemoRequests],
            ["New Requests", ov.newRequests],
            ["Qualified Leads", ov.qualifiedLeads],
            ["Awaiting Info", ov.awaitingInformation],
            ["In Development", ov.demosInDevelopment],
            ["Ready for Review", ov.demosReadyForReview],
            ["Demos Shared", ov.demosShared],
            ["Demos Viewed", ov.demosViewed],
            ["Changes Req.", ov.changesRequested],
            ["Approved Demos", ov.approvedDemos],
            ["Quotes Issued", ov.quotationsIssued],
            ["Deposits Paid", ov.depositsReceived],
            ["Converted", ov.convertedCustomers],
            ["Conversion Rate", `${ov.demoToSaleConversionRate}%`],
          ].map(([label, val]) => (
            <div
              key={String(label)}
              className="rounded-2xl border border-white/10 bg-[#070D1D]/90 p-3.5"
            >
              <div className="text-[10px] font-mono text-[#94A3B8] uppercase">{label}</div>
              <div className="mt-1 font-display text-xl font-bold text-[#FFD36A]">{val}</div>
            </div>
          ))}
        </div>
      )}

      {/* Conversion Funnel & Revenue Intelligence (Section 19) */}
      {dashboard?.analytics && (
        <div className="grid gap-4 rounded-3xl border border-white/10 bg-[#070D1D]/85 p-5 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <div>
            <div className="font-mono text-[10px] text-[#94A3B8] uppercase">Form Completion Rate</div>
            <div className="mt-1 text-lg font-bold text-[#F5F7FF]">
              {dashboard.analytics.formCompletionRate !== null
                ? `${dashboard.analytics.formCompletionRate}%`
                : "No sessions yet"}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] text-[#94A3B8] uppercase">Qualification / Approval</div>
            <div className="mt-1 text-lg font-bold text-[#F5F7FF]">
              {dashboard.analytics.qualificationRate}% / {dashboard.analytics.demoApprovalRate}%
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] text-[#94A3B8] uppercase">Avg Demo Prep Time</div>
            <div className="mt-1 text-lg font-bold text-[#F5F7FF]">
              {dashboard.analytics.avgDemoPrepHours !== null
                ? `${dashboard.analytics.avgDemoPrepHours} hrs`
                : "Pending first build"}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] text-[#94A3B8] uppercase">Private Asset Storage</div>
            <div className="mt-1 text-sm font-semibold text-[#FFD36A]">
              {dashboard.storageStatus.configured
                ? `Active (${dashboard.storageStatus.provider})`
                : "Unconfigured (S3/R2 env needed)"}
            </div>
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-white/10 bg-[#080F21]/80 p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#8D9BB5]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference, company, email, country..."
            className="w-full rounded-xl border border-white/15 bg-[#05070D] py-2 pr-3 pl-9 text-xs text-white"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-white/15 bg-[#05070D] px-3 py-2 text-xs text-white"
        >
          <option value="">All Statuses</option>
          {DEMO_REQUEST_STATUSES.map((s) => (
            <option key={s} value={s}>
              {DEMO_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        <select
          value={industryFilter}
          onChange={(e) => setIndustryFilter(e.target.value)}
          className="rounded-xl border border-white/15 bg-[#05070D] px-3 py-2 text-xs text-white"
        >
          <option value="">All Industries</option>
          {DEMO_INDUSTRIES.map((i) => (
            <option key={i.id} value={i.id}>
              {i.label}
            </option>
          ))}
        </select>
        <select
          value={packageFilter}
          onChange={(e) => setPackageFilter(e.target.value)}
          className="rounded-xl border border-white/15 bg-[#05070D] px-3 py-2 text-xs text-white"
        >
          <option value="">All Packages</option>
          <option value="business-launch">Business Launch</option>
          <option value="business-accelerator">Business Accelerator</option>
          <option value="digital-transformation">Digital Transformation</option>
          <option value="not-sure">Not Sure</option>
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="rounded-xl border border-white/15 bg-[#05070D] px-3 py-2 text-xs text-white"
        >
          <option value="">All Priorities</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="normal">Normal</option>
          <option value="low">Low</option>
        </select>
        <button
          type="button"
          onClick={() => void fetchList()}
          className="inline-flex items-center gap-1 rounded-xl border border-[#D4AF37]/45 bg-[#D4AF37]/15 px-3.5 py-2 text-xs font-semibold text-[#FFD36A]"
        >
          <Filter className="h-3.5 w-3.5" /> Apply
        </button>
      </div>

      {/* Main Split: Requests Table + Detail Workspace */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-2.5">
          {dashboard?.requests.length === 0 && (
            <div className="rounded-2xl border border-white/10 bg-[#070D1D] p-6 text-center text-xs text-[#94A3B8]">
              No submitted demo requests match the active filters.
            </div>
          )}
          {dashboard?.requests.map((req) => (
            <button
              key={req.requestId}
              type="button"
              onClick={() => void loadDetail(req.requestId)}
              className={`w-full rounded-2xl border p-4 text-left transition-all ${
                selectedId === req.requestId
                  ? "border-[#FFD36A] bg-[#D4AF37]/14"
                  : "border-white/10 bg-[#070D1D]/90 hover:border-[#D4AF37]/40"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-[#FFD36A]">{req.requestId}</span>
                <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[10px] font-semibold text-[#E5EBF7]">
                  {DEMO_STATUS_LABELS[req.status] || req.status}
                </span>
              </div>
              <div className="mt-1.5 text-sm font-bold text-[#F5F7FF]">{req.companyName}</div>
              <div className="mt-0.5 text-xs text-[#B8C2D8]">
                {req.customerName} · {req.customerEmail}
              </div>
              <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-[#94A3B8]">
                <span>{req.packageName}</span>
                <span>•</span>
                <span>
                  {req.countryCode} ({req.formattedStartingPrice})
                </span>
                <span>•</span>
                <span className="uppercase">{req.priority}</span>
              </div>
            </button>
          ))}
        </div>

        {/* Right 7 cols: Selected Request Detail + Antigravity Brief + Preview + Conversion */}
        <div className="lg:col-span-7">
          {!detail ? (
            <div className="rounded-3xl border border-white/10 bg-[#070D1D]/80 p-10 text-center text-sm text-[#94A3B8]">
              Select a demo request on the left to inspect the complete 12-step brief, generate an
              Antigravity prompt, attach a private preview URL, or create an authorised quotation.
            </div>
          ) : (
            <div className="space-y-5 rounded-3xl border border-[#D4AF37]/35 bg-[#080F21]/92 p-6">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <div className="font-mono text-xs text-[#FFD36A]">{detail.requestId}</div>
                  <h2 className="mt-0.5 font-display text-2xl font-bold text-[#F5F7FF]">
                    {detail.brief.company.companyName}
                  </h2>
                  <p className="text-xs text-[#B8C2D8]">
                    {detail.brief.contact.fullName} ({detail.brief.contact.businessEmail}) ·{" "}
                    {detail.brief.company.industry} · {detail.brief.countryCode}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void handleGenerateBrief()}
                    className="btn-teranova-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Generate Website Development Brief
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleConvertQuote()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Create Authorised Quotation
                  </button>
                </div>
              </div>

              {mutationBanner && (
                <div className="rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/12 px-4 py-2.5 text-xs text-[#FFD36A]">
                  {mutationBanner}
                </div>
              )}

              {/* Antigravity-Ready Brief Output Panel (Section 10) */}
              {briefOut && (
                <div className="rounded-2xl border border-[#FFD36A]/45 bg-[#05070D] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#FFD36A]">
                      <FileCode2 className="h-4 w-4" /> Antigravity-Ready Website Prompt
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          void navigator.clipboard.writeText(briefOut.antigravityPrompt);
                          setCopiedPrompt(true);
                          setTimeout(() => setCopiedPrompt(false), 2000);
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
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-[#E5EBF7]"
                      >
                        <Download className="h-3 w-3" /> Markdown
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
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-[#E5EBF7]"
                      >
                        <Download className="h-3 w-3" /> JSON
                      </button>
                    </div>
                  </div>
                  <pre className="max-h-72 overflow-auto rounded-xl border border-white/10 bg-black/60 p-3 font-mono text-[11px] leading-relaxed text-[#D8DEE8] whitespace-pre-wrap">
                    {briefOut.antigravityPrompt}
                  </pre>
                </div>
              )}

              {/* Lifecycle Controls */}
              <div className="grid gap-3 rounded-2xl border border-white/10 bg-[#05070D]/80 p-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#C8D1E3]">
                    Lifecycle Status
                  </label>
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value as DemoRequestStatus)}
                    className="w-full rounded-xl border border-white/15 bg-[#080F21] px-3 py-2 text-xs text-white"
                  >
                    {DEMO_REQUEST_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {DEMO_STATUS_LABELS[s]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#C8D1E3]">
                    Priority
                  </label>
                  <select
                    value={nextPriority}
                    onChange={(e) => setNextPriority(e.target.value as DemoPriority)}
                    className="w-full rounded-xl border border-white/15 bg-[#080F21] px-3 py-2 text-xs text-white"
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#C8D1E3]">
                    Assigned Lead
                  </label>
                  <input
                    type="text"
                    value={assignedTo}
                    onChange={(e) => setAssignedTo(e.target.value)}
                    placeholder="designer@teranovainfotech.com"
                    className="w-full rounded-xl border border-white/15 bg-[#080F21] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#C8D1E3]">
                    Follow-Up Reminder
                  </label>
                  <input
                    type="date"
                    value={followUpAt}
                    onChange={(e) => setFollowUpAt(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#080F21] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold text-[#C8D1E3]">
                    Internal Note (Private — Never Shown to Customer)
                  </label>
                  <textarea
                    rows={2}
                    value={internalNote}
                    onChange={(e) => setInternalNote(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#080F21] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold text-[#C8D1E3]">
                    Optional Customer Status Email Message (for Awaiting Info / Prep Updates)
                  </label>
                  <input
                    type="text"
                    value={customerMessage}
                    onChange={(e) => setCustomerMessage(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#080F21] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="button"
                    onClick={() => void handleUpdateRequest()}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-5 py-2 text-xs font-semibold text-[#FFD36A]"
                  >
                    <Send className="h-3.5 w-3.5" /> Save Status & Notes
                  </button>
                </div>
              </div>

              {/* Attach & Share Private Preview URL (Section 11) */}
              <form
                onSubmit={handleAttachVersion}
                className="space-y-3 rounded-2xl border border-[#D4AF37]/30 bg-[#05070D]/80 p-4"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#FFD36A] uppercase">
                  <Plus className="h-3.5 w-3.5" /> Attach & Share Isolated Preview Demo
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={verTitle}
                    onChange={(e) => setVerTitle(e.target.value)}
                    placeholder="Demo Title (e.g., Aurelia Dental Concept v1)"
                    className="rounded-xl border border-white/15 bg-[#080F21] px-3 py-2 text-xs text-white"
                  />
                  <input
                    type="url"
                    required
                    value={verUrl}
                    onChange={(e) => setVerUrl(e.target.value)}
                    placeholder="https://client-concept.vercel.app"
                    className="rounded-xl border border-white/15 bg-[#080F21] px-3 py-2 text-xs text-white"
                  />
                  <textarea
                    rows={2}
                    required
                    value={verExplain}
                    onChange={(e) => setVerExplain(e.target.value)}
                    placeholder="Short design explanation for customer..."
                    className="sm:col-span-2 rounded-xl border border-white/15 bg-[#080F21] px-3 py-2 text-xs text-white"
                  />
                  <textarea
                    rows={2}
                    value={verHighlights}
                    onChange={(e) => setVerHighlights(e.target.value)}
                    placeholder="Design highlights (one per line)"
                    className="rounded-xl border border-white/15 bg-[#080F21] px-3 py-2 text-xs text-white"
                  />
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={verInstructions}
                      onChange={(e) => setVerInstructions(e.target.value)}
                      placeholder="Review instructions (optional)"
                      className="w-full rounded-xl border border-white/15 bg-[#080F21] px-3 py-2 text-xs text-white"
                    />
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={verExpiryDays}
                      onChange={(e) => setVerExpiryDays(Number(e.target.value || 14))}
                      className="w-full rounded-xl border border-white/15 bg-[#080F21] px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="btn-teranova-gradient rounded-full px-5 py-2 text-xs font-bold"
                >
                  Attach Version & Generate Private Review Link
                </button>

                {createdReviewUrl && (
                  <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3 text-xs text-emerald-200">
                    <strong>Private Review Link Generated:</strong>{" "}
                    <a
                      href={createdReviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline break-all"
                    >
                      {createdReviewUrl}
                    </a>
                  </div>
                )}
              </form>

              {/* Demo Versions & Revocation */}
              {detail.versions.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#FFD36A] uppercase">
                    Demo Versions ({detail.versions.length})
                  </div>
                  {detail.versions.map((v) => (
                    <div
                      key={v.versionId}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-3 text-xs"
                    >
                      <div>
                        <div className="font-semibold text-[#F5F7FF]">
                          v{v.versionNumber} — {v.title}{" "}
                          {v.approvedAt && (
                            <span className="ml-1 rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] text-emerald-300">
                              APPROVED
                            </span>
                          )}
                          {v.revokedAt && (
                            <span className="ml-1 rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] text-rose-300">
                              REVOKED
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#94A3B8]">
                          Views: {v.viewCount} · Expires: {v.expiresAt.slice(0, 10)} ·{" "}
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
                          onClick={() => void handleRevokeVersion(v.versionId)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-400/35 px-2.5 py-1 text-[11px] text-rose-300 hover:bg-rose-500/15"
                        >
                          <Trash2 className="h-3 w-3" /> Revoke
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Authorised Assets Download */}
              {detail.assets.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#FFD36A] uppercase">
                    Authorised Uploaded Assets ({detail.assets.length})
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {detail.assets.map((a) => (
                      <a
                        key={a.assetId}
                        href={`/api/admin/demo-requests/${encodeURIComponent(
                          detail.requestId
                        )}/assets/${encodeURIComponent(a.assetId)}`}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2 text-xs text-[#E5EBF7] hover:border-[#D4AF37]/45"
                      >
                        <span className="truncate">{a.originalFilename}</span>
                        <Download className="h-3.5 w-3.5 shrink-0 text-[#FFD36A]" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Complete Package-Aware Commercial & Project Brief Breakdown (Section 11) */}
              <div className="space-y-4 rounded-2xl border border-[#D4AF37]/25 bg-[#05070D]/80 p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
                  <div className="font-semibold text-[#FFD36A] uppercase">
                    Package-Aware Commercial & Scope Breakdown
                  </div>
                  <div className="font-mono text-[#E5EBF7]">
                    {detail.pricingSnapshot?.packageName || detail.brief.selectedPackageId} ·{" "}
                    {detail.pricingSnapshot?.countryName || detail.brief.countryCode} (
                    {detail.pricingSnapshot?.formattedStartingPrice || detail.brief.countryCode})
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/8 p-3 space-y-1">
                    <div className="font-semibold text-emerald-300">
                      Included Website Pages (
                      {detail.brief.packageRequirements?.includedPages?.length ?? 0})
                    </div>
                    <ul className="space-y-0.5 text-[#E5EBF7]">
                      {(detail.brief.packageRequirements?.includedPages || []).map((p, idx) => (
                        <li key={`${p.pageId}-${idx}`}>
                          • {p.customName ? `${p.label}: ${p.customName}` : p.label}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-amber-400/25 bg-amber-500/8 p-3 space-y-1">
                    <div className="font-semibold text-amber-200">
                      Additional Requested Pages (
                      {detail.brief.packageRequirements?.additionalPages?.length ?? 0})
                    </div>
                    {(detail.brief.packageRequirements?.additionalPages || []).length === 0 ? (
                      <p className="text-[#94A3B8]">None beyond included package cap.</p>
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

                  <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/8 p-3 space-y-1">
                    <div className="font-semibold text-emerald-300">Included Functionality</div>
                    <ul className="space-y-0.5 text-[#E5EBF7]">
                      {(detail.brief.packageRequirements?.includedFunctionality || []).map((fid) => (
                        <li key={fid}>• {fid}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-amber-400/25 bg-amber-500/8 p-3 space-y-1">
                    <div className="font-semibold text-amber-200">
                      Additional / Custom Functionality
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
                      <p className="text-[#00D9FF]">
                        Custom Software/Integrations:{" "}
                        {detail.brief.packageRequirements.customSoftwareAndIntegrations}
                      </p>
                    )}
                    {!detail.brief.packageRequirements?.additionalFunctionalityRequest &&
                      (detail.brief.packageRequirements?.additionalRequestedFeatures || [])
                        .length === 0 &&
                      !detail.brief.packageRequirements?.customSoftwareAndIntegrations && (
                        <p className="text-[#94A3B8]">None requested beyond package scope.</p>
                      )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 pt-1">
                  <div className="space-y-1">
                    <div className="font-semibold text-[#FFD36A]">
                      Business, Design & Customer Expectations
                    </div>
                    <p className="text-[#C8D1E3]">{detail.brief.company.description}</p>
                    <div className="text-[#94A3B8]">
                      Objective: {detail.brief.audience.primaryObjective}
                    </div>
                    <div className="text-[#94A3B8]">
                      Design Styles: {detail.brief.design.preferredStyles.join(", ") || "Recommended"} ·{" "}
                      Animation: {detail.brief.design.animationPreference}
                    </div>
                    {detail.brief.design.lookAndFeelDescription && (
                      <div className="text-[#C8D1E3]">
                        Expectations: {detail.brief.design.lookAndFeelDescription}
                      </div>
                    )}
                    {detail.linkedQuoteId && (
                      <div className="text-emerald-300 font-mono">
                        Linked Quotation: {detail.linkedQuoteId}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="font-semibold text-[#FFD36A]">
                      Notifications ({detail.notifications.length})
                    </div>
                    {detail.notifications.slice(0, 5).map((n) => (
                      <div key={n.notificationId} className="text-[11px] text-[#B8C2D8]">
                        <span className="font-mono text-[#FFD36A]">[{n.status}]</span>{" "}
                        {n.eventType} → {n.recipientEmail}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
