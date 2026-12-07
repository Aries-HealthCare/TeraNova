"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Briefcase,
  CreditCard,
  Database,
  FileText,
  Filter,
  FolderKanban,
  HardDrive,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  RefreshCw,
  Search,
  ShieldCheck,
  Table2,
  X,
} from "lucide-react";
import {
  DEMO_INDUSTRIES,
  DEMO_REQUEST_STATUSES,
  DEMO_STATUS_LABELS,
  type DemoPriority,
  type DemoRequestStatus,
} from "@/lib/demo-types";
import { TeraNovaLogo } from "@/components/brand/TeraNovaLogo";
import { AdminDealInspectorDrawer } from "@/components/admin/AdminDealInspectorDrawer";
import {
  formatShortDate,
  getInitials,
  getPriorityBadgeClass,
  getStatusBadgeClass,
  type AdminDetailResponse,
  type AdminListResponse,
  type CrmOverviewResponse,
  type GeneratedBriefPayload,
} from "@/components/admin/admin-crm-types";

type CrmModule =
  | "overview"
  | "kanban"
  | "deals"
  | "leads"
  | "quotations"
  | "logs";

const KANBAN_COLUMNS: {
  id: string;
  label: string;
  accent: string;
  statuses: DemoRequestStatus[];
}[] = [
  {
    id: "intake",
    label: "New Intake",
    accent: "border-t-sky-400",
    statuses: ["submitted", "under_review"],
  },
  {
    id: "qualified",
    label: "Qualified & Info",
    accent: "border-t-indigo-400",
    statuses: ["qualified", "awaiting_information"],
  },
  {
    id: "building",
    label: "Demo In Build",
    accent: "border-t-violet-400",
    statuses: ["demo_in_development", "revision_in_progress", "demo_ready"],
  },
  {
    id: "review",
    label: "Client Review",
    accent: "border-t-[#FFD36A]",
    statuses: ["demo_shared", "demo_viewed", "changes_requested"],
  },
  {
    id: "won",
    label: "Approved & Quoted",
    accent: "border-t-emerald-400",
    statuses: [
      "demo_approved",
      "quotation_issued",
      "quotation_accepted",
      "deposit_pending",
      "deposit_paid",
      "development_started",
      "converted",
    ],
  },
];

export function AdminDemoDashboardClient() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [activeModule, setActiveModule] = useState<CrmModule>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [dashboard, setDashboard] = useState<AdminListResponse | null>(null);
  const [crmData, setCrmData] = useState<CrmOverviewResponse | null>(null);
  const [listError, setListError] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [industryFilter, setIndustryFilter] = useState("");
  const [packageFilter, setPackageFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");

  const [expandedLeadId, setExpandedLeadId] = useState<string | null>(null);

  // Deal Inspector states
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detail, setDetail] = useState<AdminDetailResponse | null>(null);
  const [briefOut, setBriefOut] = useState<GeneratedBriefPayload | null>(null);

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

  const fetchAllCrmData = useCallback(async () => {
    setIsRefreshing(true);
    setListError("");
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (statusFilter) params.set("status", statusFilter);
    if (industryFilter) params.set("industry", industryFilter);
    if (packageFilter) params.set("packageId", packageFilter);
    if (priorityFilter) params.set("priority", priorityFilter);

    try {
      const [demoRes, crmRes] = await Promise.all([
        fetch(`/api/admin/demo-requests?${params.toString()}`, { cache: "no-store" }),
        fetch(`/api/admin/crm-overview`, { cache: "no-store" }),
      ]);

      if (demoRes.status === 401 || demoRes.status === 403) {
        setAuthenticated(false);
        setAuthChecked(true);
        return;
      }

      const demoJson = (await demoRes.json()) as AdminListResponse & { error?: string };
      setAuthChecked(true);
      if (!demoRes.ok) {
        setListError(demoJson.error || "Could not load CRM data.");
        return;
      }
      setAuthenticated(true);
      setDashboard(demoJson);

      if (crmRes.ok) {
        setCrmData((await crmRes.json()) as CrmOverviewResponse);
      }
    } catch {
      setAuthChecked(true);
      setListError("Network error while refreshing CRM workspace.");
    } finally {
      setIsRefreshing(false);
    }
  }, [industryFilter, packageFilter, priorityFilter, search, statusFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchAllCrmData();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [fetchAllCrmData]);

  async function loadDetail(requestId: string) {
    setSelectedId(requestId);
    setDetailLoading(true);
    setBriefOut(null);
    setCreatedReviewUrl("");
    setMutationBanner("");
    try {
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
    } finally {
      setDetailLoading(false);
    }
  }

  function closeInspector() {
    setSelectedId(null);
    setDetail(null);
    setBriefOut(null);
    setCreatedReviewUrl("");
    setMutationBanner("");
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    setIsLoggingIn(true);
    try {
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
      await fetchAllCrmData();
    } finally {
      setIsLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/commercial/auth/session", { method: "DELETE" });
    setAuthenticated(false);
    setDashboard(null);
    setCrmData(null);
    closeInspector();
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
    setMutationBanner("Deal record updated and audited.");
    await Promise.all([fetchAllCrmData(), loadDetail(selectedId)]);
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
    await Promise.all([fetchAllCrmData(), loadDetail(selectedId)]);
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
    await Promise.all([fetchAllCrmData(), loadDetail(selectedId)]);
  }

  const filteredLeads = useMemo(() => {
    const list = crmData?.leads || [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (l) =>
        l.leadId.toLowerCase().includes(q) ||
        l.contactName.toLowerCase().includes(q) ||
        l.customerEmail.toLowerCase().includes(q) ||
        (l.company || "").toLowerCase().includes(q) ||
        l.country.toLowerCase().includes(q)
    );
  }, [crmData?.leads, search]);

  const filteredQuotations = useMemo(() => {
    const list = crmData?.quotations || [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (qt) =>
        qt.quoteId.toLowerCase().includes(q) ||
        qt.customerName.toLowerCase().includes(q) ||
        qt.customerEmail.toLowerCase().includes(q) ||
        (qt.company || "").toLowerCase().includes(q)
    );
  }, [crmData?.quotations, search]);

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060913] px-4 text-sm text-slate-300">
        Verifying TeraNova CRM commercial session...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060913] px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-white/12 bg-[#090F20] p-7 shadow-[0_24px_80px_rgba(0,0,0,0.8)] sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <TeraNovaLogo compact />
            <span className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/12 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#FFD36A] uppercase">
              <Lock className="h-3 w-3" /> CRM OS
            </span>
          </div>

          <div className="mt-6">
            <h1 className="font-display text-2xl font-bold text-white">
              TeraNova Admin CRM
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
              Authorised commercial portal for Sales Ops, Commercial Managers, and Founder review.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-200">
                Work Email
              </label>
              <input
                type="email"
                required
                autoComplete="username"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="teranova.infotech@gmail.com"
                className="w-full rounded-xl border border-white/15 bg-[#050812] px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37]/60 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-200">
                Password
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#050812] px-3.5 py-2.5 text-sm text-white focus:border-[#D4AF37]/60 focus:outline-none"
              />
            </div>
            {loginError && (
              <p className="rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {loginError}
              </p>
            )}
            <button
              type="submit"
              disabled={isLoggingIn}
              className="btn-teranova-gradient w-full rounded-xl py-2.5 text-xs font-bold disabled:opacity-60"
            >
              {isLoggingIn ? "Signing In..." : "Sign In to TeraNova CRM"}
            </button>
          </form>

          <div className="mt-6 border-t border-white/10 pt-4 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-[#FFD36A]"
            >
              Return to teranovainfotech.com <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const ov = dashboard?.overview;
  const requests = dashboard?.requests || [];

  const navItems: {
    id: CrmModule;
    label: string;
    icon: typeof LayoutDashboard;
    count?: number;
  }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    {
      id: "kanban",
      label: "Pipeline Board",
      icon: FolderKanban,
      count: ov?.totalDemoRequests ?? 0,
    },
    {
      id: "deals",
      label: "Demo Requests",
      icon: Table2,
      count: requests.length,
    },
    {
      id: "leads",
      label: "Website Leads",
      icon: Inbox,
      count: crmData?.counts.leads ?? 0,
    },
    {
      id: "quotations",
      label: "Quotes & Billing",
      icon: CreditCard,
      count: crmData?.counts.quotations ?? 0,
    },
    {
      id: "logs",
      label: "Emails & Audit",
      icon: ShieldCheck,
      count: crmData?.counts.notifications ?? 0,
    },
  ];

  const moduleMeta: Record<CrmModule, { title: string; subtitle: string }> = {
    overview: {
      title: "Executive CRM Overview",
      subtitle: "Live pipeline velocity, demo conversion metrics, and studio revenue outlook.",
    },
    kanban: {
      title: "Demo Conversion Pipeline",
      subtitle: "Track every personalised homepage deal across qualification, build, and close.",
    },
    deals: {
      title: "Demo Requests Directory",
      subtitle: "Filter, assign, inspect scope, attach previews, and convert deals to quotations.",
    },
    leads: {
      title: "Website Enquiries & Audit Leads",
      subtitle: "Inbound contact forms, free website audits, and white-label agency applications.",
    },
    quotations: {
      title: "Quotations & Payment Transactions",
      subtitle: "Server-signed client quotations and Razorpay deposit/balance settlements.",
    },
    logs: {
      title: "Email Dispatch & Security Audit",
      subtitle: "Resend notification trail and commercial RBAC activity history.",
    },
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between">
      <div className="space-y-6 p-4">
        <div className="flex items-center justify-between px-2">
          <TeraNovaLogo compact />
          <span className="rounded-md border border-[#D4AF37]/35 bg-[#D4AF37]/12 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#FFD36A]">
            CRM
          </span>
        </div>

        <nav aria-label="CRM Navigation" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveModule(item.id);
                  setMobileNavOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                  active
                    ? "border border-[#D4AF37]/40 bg-[#D4AF37]/14 text-[#FFD36A]"
                    : "border border-transparent text-slate-300 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                {typeof item.count === "number" && (
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                      active
                        ? "bg-[#D4AF37]/25 text-[#FFD36A]"
                        : "bg-white/8 text-slate-400"
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Profile Card */}
      <div className="border-t border-white/10 p-4 space-y-3">
        <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#050914] p-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#D4AF37]/20 font-display text-xs font-bold text-[#FFD36A]">
            {getInitials(dashboard?.actor.email)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-semibold text-white">
              {dashboard?.actor.email}
            </div>
            <div className="font-mono text-[10px] text-emerald-300 uppercase">
              {dashboard?.actor.role}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 text-xs">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-[11px] text-slate-300 hover:border-white/25 hover:text-white"
          >
            Live Site <ArrowUpRight className="h-3 w-3" />
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-rose-200 hover:bg-rose-500/20"
          >
            <LogOut className="h-3 w-3" /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#060913] text-slate-100">
      {/* Desktop Left Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-[#080E1E] lg:block">
        <div className="sticky top-0 h-screen">{renderSidebarContent()}</div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 border-r border-white/12 bg-[#080E1E]">
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setMobileNavOpen(false)}
              className="absolute top-4 right-3 rounded-lg p-1 text-slate-400 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Sticky Command Header */}
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#080E1E]/95 px-4 py-3 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open CRM menu"
              className="rounded-lg border border-white/12 bg-white/5 p-2 text-slate-300 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div>
              <h1 className="font-display text-base font-bold text-white sm:text-lg">
                {moduleMeta[activeModule].title}
              </h1>
              <p className="hidden text-xs text-slate-400 sm:block">
                {moduleMeta[activeModule].subtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-48 sm:w-64">
              <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search deals, emails, quotes..."
                className="w-full rounded-xl border border-white/12 bg-[#050812] py-1.5 pr-3 pl-8 text-xs text-white placeholder:text-slate-500 focus:border-[#D4AF37]/50 focus:outline-none"
              />
            </div>

            <span className="hidden items-center gap-1 rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1.5 font-mono text-[10px] text-emerald-300 xl:inline-flex">
              <Database className="h-3 w-3" /> DB Live
            </span>
            <span
              className={`hidden items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-[10px] xl:inline-flex ${
                dashboard?.storageStatus.configured
                  ? "border-cyan-400/25 bg-cyan-500/10 text-cyan-300"
                  : "border-amber-400/30 bg-amber-500/10 text-amber-300"
              }`}
            >
              <HardDrive className="h-3 w-3" />
              {dashboard?.storageStatus.configured ? "R2 Active" : "R2 Unconfigured"}
            </span>

            <button
              type="button"
              onClick={() => void fetchAllCrmData()}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-[#D4AF37]/50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Canvas */}
        <main className="flex-1 space-y-6 p-4 sm:p-6">
          {listError && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/12 p-4 text-xs text-rose-200">
              {listError}
            </div>
          )}

          {/* OVERVIEW MODULE */}
          {activeModule === "overview" && (
            <div className="space-y-6">
              {/* 5 High-Signal Executive KPI Cards */}
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                {[
                  {
                    label: "Demo Pipeline",
                    value: ov?.totalDemoRequests ?? 0,
                    sub: `${ov?.newRequests ?? 0} new · ${ov?.qualifiedLeads ?? 0} qualified`,
                    icon: Briefcase,
                    accent: "text-[#FFD36A]",
                  },
                  {
                    label: "Demos In Progress",
                    value: (ov?.demosInDevelopment ?? 0) + (ov?.demosReadyForReview ?? 0),
                    sub: `${ov?.demosShared ?? 0} shared · ${ov?.approvedDemos ?? 0} approved`,
                    icon: FolderKanban,
                    accent: "text-cyan-300",
                  },
                  {
                    label: "Website Enquiries",
                    value: crmData?.counts.leads ?? 0,
                    sub: "Contact, Audit & Partner forms",
                    icon: Inbox,
                    accent: "text-sky-300",
                  },
                  {
                    label: "Quotations & Deposits",
                    value: `${crmData?.counts.quotations ?? ov?.quotationsIssued ?? 0} / ${
                      ov?.depositsReceived ?? 0
                    }`,
                    sub: `${ov?.convertedCustomers ?? 0} converted projects`,
                    icon: FileText,
                    accent: "text-emerald-300",
                  },
                  {
                    label: "Demo-to-Sale Rate",
                    value: `${ov?.demoToSaleConversionRate ?? 0}%`,
                    sub: `Approval rate: ${dashboard?.analytics.demoApprovalRate ?? 0}%`,
                    icon: BarChart3,
                    accent: "text-[#FFD36A]",
                  },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div
                      key={kpi.label}
                      className="rounded-2xl border border-white/10 bg-[#0A1022] p-4 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                          {kpi.label}
                        </span>
                        <Icon className={`h-4 w-4 ${kpi.accent}`} />
                      </div>
                      <div className={`mt-2 font-display text-2xl font-bold ${kpi.accent}`}>
                        {kpi.value}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-400">{kpi.sub}</div>
                    </div>
                  );
                })}
              </div>

              {/* Pipeline Funnel + Package/Country Revenue Intelligence */}
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="rounded-2xl border border-white/10 bg-[#0A1022] p-5 lg:col-span-7 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-sm font-bold text-white">
                      Stage-by-Stage Conversion Funnel
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveModule("kanban")}
                      className="text-xs font-semibold text-[#FFD36A] hover:underline"
                    >
                      Open Pipeline Board →
                    </button>
                  </div>
                  <div className="space-y-3 text-xs">
                    {KANBAN_COLUMNS.map((col) => {
                      const count = requests.filter((r) =>
                        col.statuses.includes(r.status)
                      ).length;
                      const pct =
                        requests.length > 0 ? Math.round((count / requests.length) * 100) : 0;
                      return (
                        <div key={col.id} className="space-y-1">
                          <div className="flex items-center justify-between text-slate-300">
                            <span>{col.label}</span>
                            <span className="font-mono text-[11px] text-white">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-white/8">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] to-[#00D9FF]"
                              style={{ width: `${Math.max(pct, count > 0 ? 6 : 0)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0A1022] p-5 lg:col-span-5 space-y-4">
                  <h2 className="font-display text-sm font-bold text-white">
                    Form & Revenue Telemetry
                  </h2>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl border border-white/8 bg-[#060B18] p-3">
                      <div className="text-[10px] font-mono text-slate-400 uppercase">
                        Form Completion
                      </div>
                      <div className="mt-1 font-display text-lg font-bold text-white">
                        {dashboard?.analytics.formCompletionRate !== null &&
                        dashboard?.analytics.formCompletionRate !== undefined
                          ? `${dashboard.analytics.formCompletionRate}%`
                          : "No sessions yet"}
                      </div>
                    </div>
                    <div className="rounded-xl border border-white/8 bg-[#060B18] p-3">
                      <div className="text-[10px] font-mono text-slate-400 uppercase">
                        Avg Demo Prep
                      </div>
                      <div className="mt-1 font-display text-lg font-bold text-white">
                        {dashboard?.analytics.avgDemoPrepHours !== null &&
                        dashboard?.analytics.avgDemoPrepHours !== undefined
                          ? `${dashboard.analytics.avgDemoPrepHours} hrs`
                          : "Pending"}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="font-mono text-[10px] text-slate-400 uppercase">
                      Pipeline by Package
                    </div>
                    {Object.entries(dashboard?.analytics.revenueByPackage || {}).length === 0 ? (
                      <p className="text-slate-500">No submitted packages recorded yet.</p>
                    ) : (
                      Object.entries(dashboard?.analytics.revenueByPackage || {}).map(
                        ([pkg, info]) => (
                          <div
                            key={pkg}
                            className="flex items-center justify-between rounded-lg border border-white/8 bg-[#060B18] px-3 py-2"
                          >
                            <span className="font-medium text-slate-200">{pkg}</span>
                            <span className="font-mono text-[#FFD36A]">
                              {info.count} deals · ~${info.estimatedTotalMajor.toLocaleString()}
                            </span>
                          </div>
                        )
                      )
                    )}
                  </div>
                </div>
              </div>

              {/* Recent Demo Requests & Recent Leads */}
              <div className="grid gap-6 xl:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-[#0A1022] p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-sm font-bold text-white">
                      Latest Demo Requests
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveModule("deals")}
                      className="text-xs font-semibold text-[#FFD36A] hover:underline"
                    >
                      View All →
                    </button>
                  </div>
                  {requests.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-500">
                      No submitted demo requests yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {requests.slice(0, 5).map((r) => (
                        <button
                          key={r.requestId}
                          type="button"
                          onClick={() => void loadDetail(r.requestId)}
                          className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#060B18] px-3.5 py-2.5 text-left hover:border-[#D4AF37]/40"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-xs font-bold text-white">
                              {r.companyName}
                            </div>
                            <div className="truncate text-[11px] text-slate-400">
                              {r.customerName} · {r.packageName} ({r.formattedStartingPrice})
                            </div>
                          </div>
                          <span
                            className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getStatusBadgeClass(
                              r.status
                            )}`}
                          >
                            {DEMO_STATUS_LABELS[r.status] || r.status}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#0A1022] p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-sm font-bold text-white">
                      Latest Website Enquiries
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveModule("leads")}
                      className="text-xs font-semibold text-[#FFD36A] hover:underline"
                    >
                      View All →
                    </button>
                  </div>
                  {(crmData?.leads || []).length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-500">
                      No Contact, Audit, or Partnership enquiries recorded yet.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {(crmData?.leads || []).slice(0, 5).map((l) => (
                        <div
                          key={l.leadId}
                          className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#060B18] px-3.5 py-2.5 text-xs"
                        >
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-white">
                              {l.contactName}
                              {l.company ? ` · ${l.company}` : ""}
                            </div>
                            <div className="truncate text-[11px] text-slate-400">
                              {l.customerEmail} · {l.country}
                            </div>
                          </div>
                          <span className="shrink-0 rounded-full border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-cyan-300 uppercase">
                            {l.kind}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* KANBAN PIPELINE MODULE */}
          {activeModule === "kanban" && (
            <div className="overflow-x-auto pb-4">
              <div className="grid min-w-[1050px] grid-cols-5 gap-4">
                {KANBAN_COLUMNS.map((col) => {
                  const colDeals = requests.filter((r) => col.statuses.includes(r.status));
                  return (
                    <div
                      key={col.id}
                      className={`flex flex-col rounded-2xl border border-white/10 border-t-2 ${col.accent} bg-[#0A1022] p-3`}
                    >
                      <div className="mb-3 flex items-center justify-between px-1">
                        <span className="text-xs font-bold text-white">{col.label}</span>
                        <span className="rounded-full bg-white/8 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                          {colDeals.length}
                        </span>
                      </div>

                      <div className="space-y-2.5">
                        {colDeals.length === 0 ? (
                          <div className="rounded-xl border border-dashed border-white/10 p-4 text-center text-[11px] text-slate-500">
                            No deals in stage
                          </div>
                        ) : (
                          colDeals.map((deal) => (
                            <button
                              key={deal.requestId}
                              type="button"
                              onClick={() => void loadDetail(deal.requestId)}
                              className="w-full rounded-xl border border-white/10 bg-[#060B18] p-3 text-left transition-colors hover:border-[#D4AF37]/50"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-[10px] text-[#FFD36A]">
                                  {deal.requestId}
                                </span>
                                <span
                                  className={`rounded-full border px-1.5 py-0.5 text-[9px] font-bold uppercase ${getPriorityBadgeClass(
                                    deal.priority
                                  )}`}
                                >
                                  {deal.priority}
                                </span>
                              </div>
                              <div className="mt-1.5 text-xs font-bold text-white">
                                {deal.companyName}
                              </div>
                              <div className="mt-0.5 truncate text-[11px] text-slate-400">
                                {deal.customerName}
                              </div>
                              <div className="mt-2.5 flex items-center justify-between border-t border-white/8 pt-2 text-[10px]">
                                <span className="text-slate-300">{deal.packageName}</span>
                                <span className="font-mono font-semibold text-emerald-300">
                                  {deal.formattedStartingPrice}
                                </span>
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* DEMO REQUESTS TABLE MODULE */}
          {activeModule === "deals" && (
            <div className="space-y-4">
              {/* CRM Filter Strip */}
              <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-white/10 bg-[#0A1022] p-3.5">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-xl border border-white/12 bg-[#060B18] px-3 py-2 text-xs text-white"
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
                  className="rounded-xl border border-white/12 bg-[#060B18] px-3 py-2 text-xs text-white"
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
                  className="rounded-xl border border-white/12 bg-[#060B18] px-3 py-2 text-xs text-white"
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
                  className="rounded-xl border border-white/12 bg-[#060B18] px-3 py-2 text-xs text-white"
                >
                  <option value="">All Priorities</option>
                  <option value="urgent">Urgent</option>
                  <option value="high">High</option>
                  <option value="normal">Normal</option>
                  <option value="low">Low</option>
                </select>
                <button
                  type="button"
                  onClick={() => void fetchAllCrmData()}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#D4AF37]/45 bg-[#D4AF37]/15 px-3.5 py-2 text-xs font-semibold text-[#FFD36A]"
                >
                  <Filter className="h-3.5 w-3.5" /> Apply
                </button>
                {(search || statusFilter || industryFilter || packageFilter || priorityFilter) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setStatusFilter("");
                      setIndustryFilter("");
                      setPackageFilter("");
                      setPriorityFilter("");
                    }}
                    className="rounded-xl border border-white/12 px-3 py-2 text-xs text-slate-400 hover:text-white"
                  >
                    Clear Filters
                  </button>
                )}
              </div>

              {/* CRM Data Table */}
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0A1022]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[820px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 bg-[#070C1A] font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                        <th className="px-4 py-3">Account / Contact</th>
                        <th className="px-4 py-3">Package & Market</th>
                        <th className="px-4 py-3">Stage</th>
                        <th className="px-4 py-3">Priority</th>
                        <th className="px-4 py-3">Owner</th>
                        <th className="px-4 py-3">Follow-Up</th>
                        <th className="px-4 py-3">Submitted</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/8">
                      {requests.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-4 py-10 text-center text-slate-500">
                            No demo requests match the active filters.
                          </td>
                        </tr>
                      ) : (
                        requests.map((req) => (
                          <tr
                            key={req.requestId}
                            onClick={() => void loadDetail(req.requestId)}
                            className="cursor-pointer transition-colors hover:bg-white/[0.04]"
                          >
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#D4AF37]/30 bg-[#D4AF37]/12 font-mono text-[11px] font-bold text-[#FFD36A]">
                                  {getInitials(req.companyName)}
                                </div>
                                <div>
                                  <div className="font-semibold text-white">{req.companyName}</div>
                                  <div className="text-[11px] text-slate-400">
                                    {req.customerName} · {req.customerEmail}
                                  </div>
                                  <div className="font-mono text-[10px] text-slate-500">
                                    {req.requestId}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-medium text-slate-200">{req.packageName}</div>
                              <div className="text-[11px] text-[#FFD36A]">
                                {req.countryCode} · {req.formattedStartingPrice}
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getStatusBadgeClass(
                                  req.status
                                )}`}
                              >
                                {DEMO_STATUS_LABELS[req.status] || req.status}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${getPriorityBadgeClass(
                                  req.priority
                                )}`}
                              >
                                {req.priority}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-slate-300">
                              {req.assignedTo || <span className="text-slate-500">Unassigned</span>}
                            </td>
                            <td className="px-4 py-3 font-mono text-[11px] text-slate-300">
                              {formatShortDate(req.followUpAt)}
                            </td>
                            <td className="px-4 py-3 font-mono text-[11px] text-slate-400">
                              {formatShortDate(req.submittedAt)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* WEBSITE LEADS MODULE */}
          {activeModule === "leads" && (
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0A1022]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 bg-[#070C1A] font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                      <th className="px-4 py-3">Channel</th>
                      <th className="px-4 py-3">Contact / Company</th>
                      <th className="px-4 py-3">Country & Budget</th>
                      <th className="px-4 py-3">Email Delivery</th>
                      <th className="px-4 py-3">Received</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8">
                    {filteredLeads.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                          No Contact, Website Audit, or Partnership enquiries recorded yet.
                        </td>
                      </tr>
                    ) : (
                      filteredLeads.map((lead) => {
                        const expanded = expandedLeadId === lead.leadId;
                        return (
                          <tr
                            key={lead.leadId}
                            onClick={() =>
                              setExpandedLeadId(expanded ? null : lead.leadId)
                            }
                            className="cursor-pointer transition-colors hover:bg-white/[0.04]"
                          >
                            <td className="px-4 py-3 align-top">
                              <span className="inline-block rounded-full border border-cyan-400/35 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-300 uppercase">
                                {lead.kind}
                              </span>
                              <div className="mt-1 font-mono text-[10px] text-slate-500">
                                {lead.leadId}
                              </div>
                            </td>
                            <td className="px-4 py-3 align-top">
                              <div className="font-semibold text-white">
                                {lead.contactName}
                                {lead.company ? ` — ${lead.company}` : ""}
                              </div>
                              <div className="text-[11px] text-slate-300">{lead.customerEmail}</div>
                              {expanded && lead.message && (
                                <p className="mt-2 max-w-md rounded-lg border border-white/10 bg-[#060B18] p-2.5 text-[11px] leading-relaxed text-slate-300">
                                  {lead.message}
                                </p>
                              )}
                            </td>
                            <td className="px-4 py-3 align-top">
                              <div className="text-slate-200">{lead.country}</div>
                              <div className="text-[11px] text-[#FFD36A]">
                                {lead.budgetOrScope || "—"}
                              </div>
                            </td>
                            <td className="px-4 py-3 align-top">
                              <span
                                className={`inline-block rounded-full border px-2 py-0.5 font-mono text-[10px] ${getStatusBadgeClass(
                                  lead.notificationStatus
                                )}`}
                              >
                                {lead.notificationStatus}
                              </span>
                            </td>
                            <td className="px-4 py-3 align-top font-mono text-[11px] text-slate-400">
                              {formatShortDate(lead.createdAt)}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* QUOTATIONS & BILLING MODULE */}
          {activeModule === "quotations" && (
            <div className="space-y-6">
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0A1022]">
                <div className="border-b border-white/10 px-4 py-3">
                  <h2 className="font-display text-sm font-bold text-white">
                    Authorised Quotations ({filteredQuotations.length})
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[780px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 bg-[#070C1A] font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                        <th className="px-4 py-3">Quote ID</th>
                        <th className="px-4 py-3">Client / Company</th>
                        <th className="px-4 py-3">Package & Total</th>
                        <th className="px-4 py-3">50% Deposit</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Expires</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/8">
                      {filteredQuotations.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                            No quotations issued yet. Convert an approved demo request to create a quote.
                          </td>
                        </tr>
                      ) : (
                        filteredQuotations.map((q) => (
                          <tr key={q.quoteId} className="hover:bg-white/[0.03]">
                            <td className="px-4 py-3 font-mono font-semibold text-[#FFD36A]">
                              {q.quoteId}
                              <span className="ml-1 text-[10px] text-slate-500">v{q.version}</span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-semibold text-white">
                                {q.company || q.customerName}
                              </div>
                              <div className="text-[11px] text-slate-400">{q.customerEmail}</div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="text-slate-200">
                                {q.packageId} ({q.countryCode})
                              </div>
                              <div className="font-mono font-bold text-white">
                                {q.formattedTotal}
                              </div>
                            </td>
                            <td className="px-4 py-3 font-mono text-emerald-300">
                              {q.formattedDeposit}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getStatusBadgeClass(
                                  q.status
                                )}`}
                              >
                                {q.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 font-mono text-[11px] text-slate-400">
                              {formatShortDate(q.expiresAt)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0A1022]">
                <div className="border-b border-white/10 px-4 py-3">
                  <h2 className="font-display text-sm font-bold text-white">
                    Verified Payment Transactions ({crmData?.payments.length ?? 0})
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 bg-[#070C1A] font-mono text-[10px] tracking-wider text-slate-400 uppercase">
                        <th className="px-4 py-3">Transaction / Gateway ID</th>
                        <th className="px-4 py-3">Quote ID</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Verified</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/8">
                      {(crmData?.payments || []).length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                            No captured Razorpay payments yet.
                          </td>
                        </tr>
                      ) : (
                        (crmData?.payments || []).map((p) => (
                          <tr key={p.transactionId}>
                            <td className="px-4 py-3 font-mono text-slate-200">
                              <div>{p.transactionId}</div>
                              <div className="text-[10px] text-slate-400">
                                {p.gatewayProvider}: {p.gatewayPaymentId}
                              </div>
                            </td>
                            <td className="px-4 py-3 font-mono text-[#FFD36A]">{p.quoteId}</td>
                            <td className="px-4 py-3 font-mono font-bold text-emerald-300">
                              {p.formattedAmount}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getStatusBadgeClass(
                                  p.gatewayStatus === "captured" ? "paid" : p.gatewayStatus
                                )}`}
                              >
                                {p.gatewayStatus} ({p.verificationSource})
                              </span>
                            </td>
                            <td className="px-4 py-3 font-mono text-[11px] text-slate-400">
                              {formatShortDate(p.verifiedAt)}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* EMAILS & AUDIT LOG MODULE */}
          {activeModule === "logs" && (
            <div className="grid gap-6 xl:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-[#0A1022] p-5 space-y-3">
                <div className="flex items-center gap-2 font-display text-sm font-bold text-white">
                  <Mail className="h-4 w-4 text-[#FFD36A]" />
                  Recent Demo Email Notifications ({crmData?.notifications.length ?? 0})
                </div>
                {(crmData?.notifications || []).length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-500">
                    No demo notification records yet.
                  </p>
                ) : (
                  <div className="space-y-2 text-xs">
                    {(crmData?.notifications || []).map((n) => (
                      <div
                        key={n.notificationId}
                        className="rounded-xl border border-white/8 bg-[#060B18] p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${getStatusBadgeClass(
                              n.status
                            )}`}
                          >
                            {n.status}
                          </span>
                          <span className="font-mono text-[10px] text-slate-500">
                            {formatShortDate(n.createdAt)}
                          </span>
                        </div>
                        <div className="mt-1 font-medium text-white">{n.subject}</div>
                        <div className="text-[11px] text-slate-400">
                          {n.eventType} → {n.recipientEmail} ({n.requestId})
                        </div>
                        {n.lastError && (
                          <div className="mt-1 text-[11px] text-rose-300">
                            Error: {n.lastError}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#0A1022] p-5 space-y-3">
                <div className="flex items-center gap-2 font-display text-sm font-bold text-white">
                  <Activity className="h-4 w-4 text-cyan-300" />
                  Commercial RBAC Security Audit Log
                </div>
                {!crmData?.canReadAudit ? (
                  <p className="py-6 text-center text-xs text-slate-500">
                    Audit log access is restricted to Founder accounts (`audit:read`).
                  </p>
                ) : crmData.auditLogs.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-500">
                    No security audit events logged yet.
                  </p>
                ) : (
                  <div className="space-y-2 text-xs">
                    {crmData.auditLogs.map((a) => (
                      <div
                        key={a.auditId}
                        className="flex items-center justify-between gap-2 rounded-xl border border-white/8 bg-[#060B18] px-3 py-2.5"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded border px-1.5 py-0.5 font-mono text-[10px] ${getStatusBadgeClass(
                                a.outcome
                              )}`}
                            >
                              {a.outcome}
                            </span>
                            <span className="font-mono font-semibold text-white">{a.action}</span>
                          </div>
                          <div className="mt-0.5 truncate text-[11px] text-slate-400">
                            {a.actorId} ({a.actorRole}) · {a.resourceType}: {a.resourceId}
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-[10px] text-slate-500">
                          {formatShortDate(a.createdAt)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Slide-Over Deal Inspector Drawer */}
      <AdminDealInspectorDrawer
        detail={detail}
        loading={detailLoading}
        onClose={closeInspector}
        briefOut={briefOut}
        nextStatus={nextStatus}
        setNextStatus={setNextStatus}
        nextPriority={nextPriority}
        setNextPriority={setNextPriority}
        assignedTo={assignedTo}
        setAssignedTo={setAssignedTo}
        followUpAt={followUpAt}
        setFollowUpAt={setFollowUpAt}
        internalNote={internalNote}
        setInternalNote={setInternalNote}
        customerMessage={customerMessage}
        setCustomerMessage={setCustomerMessage}
        mutationBanner={mutationBanner}
        verTitle={verTitle}
        setVerTitle={setVerTitle}
        verUrl={verUrl}
        setVerUrl={setVerUrl}
        verExplain={verExplain}
        setVerExplain={setVerExplain}
        verHighlights={verHighlights}
        setVerHighlights={setVerHighlights}
        verInstructions={verInstructions}
        setVerInstructions={setVerInstructions}
        verExpiryDays={verExpiryDays}
        setVerExpiryDays={setVerExpiryDays}
        createdReviewUrl={createdReviewUrl}
        onGenerateBrief={handleGenerateBrief}
        onUpdateRequest={handleUpdateRequest}
        onAttachVersion={handleAttachVersion}
        onRevokeVersion={handleRevokeVersion}
        onConvertQuote={handleConvertQuote}
      />
    </div>
  );
}
