import type { DemoPriority, DemoProjectBrief, DemoRequestStatus } from "@/lib/demo-types";

export interface AdminListResponse {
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

export interface AdminDetailResponse {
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

export interface GeneratedBriefPayload {
  requestId: string;
  antigravityPrompt: string;
  markdownBrief: string;
  structuredJson: Record<string, unknown>;
}

export interface CrmLeadItem {
  leadId: string;
  kind: string;
  customerEmail: string;
  contactName: string;
  company: string | null;
  country: string;
  budgetOrScope: string | null;
  websiteUrl: string | null;
  message: string | null;
  notificationStatus: string;
  deliveredChannels: string | null;
  lastError: string | null;
  createdAt: string;
}

export interface CrmQuotationItem {
  quoteId: string;
  version: number;
  status: string;
  countryCode: string;
  countryName: string;
  packageId: string;
  currency: string;
  formattedTotal: string;
  formattedDeposit: string;
  customerName: string;
  customerEmail: string;
  company: string | null;
  issuedAt: string | null;
  expiresAt: string;
  customerAcceptedAt: string | null;
  createdAt: string;
}

export interface CrmPaymentItem {
  transactionId: string;
  quoteId: string;
  gatewayProvider: string;
  gatewayPaymentId: string;
  gatewayStatus: string;
  formattedAmount: string;
  currency: string;
  verificationSource: string;
  verifiedAt: string;
}

export interface CrmNotificationItem {
  notificationId: string;
  requestId: string;
  eventType: string;
  recipientEmail: string;
  subject: string;
  status: string;
  lastError: string | null;
  createdAt: string;
}

export interface CrmAuditLogItem {
  auditId: string;
  actorId: string;
  actorRole: string;
  action: string;
  resourceType: string;
  resourceId: string;
  outcome: string;
  createdAt: string;
}

export interface CrmOverviewResponse {
  canReadAudit: boolean;
  counts: {
    leads: number;
    quotations: number;
    payments: number;
    notifications: number;
  };
  leads: CrmLeadItem[];
  quotations: CrmQuotationItem[];
  payments: CrmPaymentItem[];
  notifications: CrmNotificationItem[];
  auditLogs: CrmAuditLogItem[];
}

export function getInitials(name?: string | null): string {
  if (!name) return "TN";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "TN";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getStatusBadgeClass(status: string): string {
  switch (status) {
    case "submitted":
    case "under_review":
      return "border-sky-400/35 bg-sky-500/12 text-sky-300";
    case "qualified":
    case "demo_in_development":
    case "revision_in_progress":
      return "border-indigo-400/35 bg-indigo-500/12 text-indigo-300";
    case "awaiting_information":
    case "changes_requested":
    case "deposit_pending":
      return "border-amber-400/35 bg-amber-500/12 text-amber-300";
    case "demo_ready":
    case "demo_shared":
    case "demo_viewed":
      return "border-[#D4AF37]/45 bg-[#D4AF37]/15 text-[#FFD36A]";
    case "demo_approved":
    case "quotation_issued":
    case "quotation_accepted":
    case "deposit_paid":
    case "development_started":
    case "converted":
    case "delivered":
    case "sent":
    case "paid":
    case "allowed":
      return "border-emerald-400/35 bg-emerald-500/12 text-emerald-300";
    case "declined":
    case "cancelled":
    case "archived":
    case "failed":
    case "failed_preserved":
    case "denied":
      return "border-rose-400/35 bg-rose-500/12 text-rose-300";
    default:
      return "border-white/15 bg-white/5 text-slate-300";
  }
}

export function getPriorityBadgeClass(priority: DemoPriority): string {
  switch (priority) {
    case "urgent":
      return "border-rose-400/40 bg-rose-500/15 text-rose-300";
    case "high":
      return "border-amber-400/40 bg-amber-500/15 text-amber-300";
    case "normal":
      return "border-cyan-400/30 bg-cyan-500/10 text-cyan-300";
    case "low":
      return "border-slate-500/30 bg-slate-500/10 text-slate-300";
  }
}

export function formatShortDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
