import crypto from "crypto";
import { siteConfig } from "@/config/site";
import {
  getQuotationSigningSecrets,
  getCommercialAuthSecret,
} from "@/lib/security-config.server";
import {
  dbQuery,
  withTransaction,
  PersistenceNotConfiguredError,
  UniqueConstraintViolationError,
} from "@/lib/persistence.server";
import {
  hashIpForAudit,
  recordSecurityAuditLog,
  type CommercialActor,
  type CommercialRole,
} from "@/lib/commercial-auth.server";
import {
  getDemoCommercialPolicy,
  type DemoAssetCategory,
  type DemoFeedbackPayload,
  type DemoPriority,
  type DemoProjectBrief,
  type DemoRequestStatus,
  type DemoUploadedAssetSummary,
} from "@/lib/demo-types";
import {
  cleanText,
  getAuthoritativeDemoPackageSnapshot,
  isValidAssetCategory,
  isValidDemoStatus,
  sanitizeAndValidateDemoBrief,
  sanitizeFeedbackPayload,
  validateApprovedPreviewUrl,
} from "@/lib/demo-validation";
import {
  getDemoAssetObject,
  getDemoStorageStatus,
  putDemoAssetObject,
  validateAndScanUploadedAsset,
} from "@/lib/demo-storage.server";
import {
  getAdminDemoNotificationEmail,
  sendDemoLifecycleNotification,
} from "@/lib/demo-notifications.server";
import { generateAntigravityDevelopmentBrief } from "@/lib/demo-brief-generator";
import { createQuotationDraft } from "@/lib/quotation.server";
import type { PackageTierId } from "@/config/pricing-engine";

// ---------------------------------------------------------------------------
// Token Signing & Hashing (Fail-Closed Dedicated Secret)
// ---------------------------------------------------------------------------

function getDemoTokenHmacKey(): { ok: true; key: string } | { ok: false; error: string } {
  const dedicated = process.env.DEMO_TOKEN_SECRET?.trim();
  if (dedicated && dedicated.length >= 32) {
    return { ok: true, key: dedicated };
  }
  const quoteSecret = getQuotationSigningSecrets();
  if (quoteSecret.configured) {
    return { ok: true, key: `demo-domain:${quoteSecret.primary}` };
  }
  const authSecret = getCommercialAuthSecret();
  if (authSecret.configured) {
    return { ok: true, key: `demo-domain:${authSecret.secret}` };
  }
  return {
    ok: false,
    error: "Server token signing secret is not configured.",
  };
}

function generateOpaqueToken(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(24).toString("hex")}`;
}

function hashOpaqueToken(token: string, hmacKey: string): string {
  return crypto.createHmac("sha256", hmacKey).update(token.trim()).digest("hex");
}

function generateDemoRequestId(): string {
  const d = new Date();
  const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(
    2,
    "0"
  )}${String(d.getUTCDate()).padStart(2, "0")}`;
  return `TN-DEMO-${ymd}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

// ---------------------------------------------------------------------------
// Auditable State Machine Transition Rules (Section 15)
// ---------------------------------------------------------------------------

const ALLOWED_STATUS_TRANSITIONS: Record<DemoRequestStatus, DemoRequestStatus[]> = {
  draft: ["submitted", "cancelled", "archived"],
  submitted: ["under_review", "awaiting_information", "qualified", "declined", "cancelled", "archived"],
  under_review: ["awaiting_information", "qualified", "declined", "cancelled", "archived"],
  awaiting_information: ["under_review", "qualified", "declined", "cancelled", "archived"],
  qualified: ["demo_in_development", "awaiting_information", "declined", "cancelled", "archived"],
  demo_in_development: ["demo_ready", "awaiting_information", "cancelled", "archived"],
  demo_ready: ["demo_shared", "demo_in_development", "cancelled", "archived"],
  demo_shared: ["demo_viewed", "changes_requested", "demo_approved", "declined", "cancelled", "archived"],
  demo_viewed: ["changes_requested", "demo_approved", "demo_shared", "declined", "cancelled", "archived"],
  changes_requested: ["revision_in_progress", "demo_ready", "demo_shared", "declined", "cancelled", "archived"],
  revision_in_progress: ["demo_ready", "demo_shared", "cancelled", "archived"],
  demo_approved: ["quotation_issued", "revision_in_progress", "declined", "cancelled", "archived"],
  quotation_issued: ["quotation_accepted", "deposit_pending", "declined", "cancelled", "archived"],
  quotation_accepted: ["deposit_pending", "deposit_paid", "cancelled", "archived"],
  deposit_pending: ["deposit_paid", "cancelled", "archived"],
  deposit_paid: ["development_started", "converted", "cancelled", "archived"],
  development_started: ["converted", "archived"],
  converted: ["archived"],
  declined: ["under_review", "archived"],
  cancelled: ["archived"],
  archived: [],
};

const MANAGER_ONLY_TARGET_STATUSES = new Set<DemoRequestStatus>([
  "qualified",
  "quotation_issued",
  "quotation_accepted",
  "deposit_paid",
  "development_started",
  "converted",
  "declined",
]);

export function canRoleTransitionStatus(
  role: CommercialRole,
  fromStatus: DemoRequestStatus,
  toStatus: DemoRequestStatus
): { allowed: boolean; reason?: string } {
  if (fromStatus === toStatus) return { allowed: true };
  const permittedTargets = ALLOWED_STATUS_TRANSITIONS[fromStatus] || [];
  if (!permittedTargets.includes(toStatus)) {
    return {
      allowed: false,
      reason: `Transition from "${fromStatus}" to "${toStatus}" is not permitted by the demo lifecycle state machine.`,
    };
  }
  if (role === "sales_ops" && MANAGER_ONLY_TARGET_STATUSES.has(toStatus)) {
    return {
      allowed: false,
      reason: `Role "sales_ops" cannot transition requests to "${toStatus}". Requires commercial_manager or founder approval.`,
    };
  }
  return { allowed: true };
}

function buildPublicBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL?.trim() || siteConfig.url).replace(/\/+$/, "");
}

function parseJsonSafe<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== "string" || !raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

// ---------------------------------------------------------------------------
// Privacy-Safe Funnel Analytics Recorder (Section 19 — ZERO PII)
// ---------------------------------------------------------------------------

export async function recordDemoFunnelEvent(input: {
  sessionKey: string;
  eventName: string;
  stepNumber?: number;
  packageId?: string;
  countryCode?: string;
  industry?: string;
  landingPage?: string;
  referrer?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  requestId?: string;
}): Promise<void> {
  try {
    await dbQuery(
      `INSERT INTO demo_funnel_events (
        event_id, session_key, event_name, step_number, package_id, country_code,
        industry, landing_page, referrer, utm_source, utm_medium, utm_campaign,
        request_id, created_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)`,
      [
        `evt_${crypto.randomBytes(8).toString("hex")}`,
        cleanText(input.sessionKey, 64) || "anon",
        cleanText(input.eventName, 64),
        typeof input.stepNumber === "number" ? input.stepNumber : null,
        cleanText(input.packageId, 40) || null,
        cleanText(input.countryCode, 10) || null,
        cleanText(input.industry, 40) || null,
        cleanText(input.landingPage, 120) || null,
        cleanText(input.referrer, 160) || null,
        cleanText(input.utmSource, 80) || null,
        cleanText(input.utmMedium, 80) || null,
        cleanText(input.utmCampaign, 80) || null,
        cleanText(input.requestId, 40) || null,
        new Date().toISOString(),
      ]
    );
  } catch {
    // Analytics must never block customer workflow if DB is momentarily unavailable
  }
}

// ---------------------------------------------------------------------------
// 1. Save & Resume Drafts (Customer)
// ---------------------------------------------------------------------------

export async function saveDemoDraft(input: {
  draftToken?: string;
  brief: unknown;
  attribution?: Record<string, unknown>;
  ip: string;
}): Promise<
  | {
      ok: true;
      requestId: string;
      draftToken: string;
      savedAt: string;
    }
  | { ok: false; status: number; code: string; error: string; fieldErrors?: Record<string, string> }
> {
  const hmacCfg = getDemoTokenHmacKey();
  if (!hmacCfg.ok) {
    return {
      ok: false,
      status: 503,
      code: "TOKEN_SIGNING_UNAVAILABLE",
      error: "Demo draft saving is currently unavailable on this server.",
    };
  }

  const validated = sanitizeAndValidateDemoBrief(input.brief, "draft");
  if (!validated.ok) {
    return {
      ok: false,
      status: 400,
      code: "VALIDATION_ERROR",
      error: validated.error,
      fieldErrors: validated.fieldErrors,
    };
  }

  const brief = validated.brief;
  const pricing = getAuthoritativeDemoPackageSnapshot(
    brief.countryCode,
    brief.selectedPackageId
  );
  const now = new Date().toISOString();

  try {
    if (input.draftToken?.trim()) {
      const existingHash = hashOpaqueToken(input.draftToken, hmacCfg.key);
      const updated = await withTransaction(async (tx) => {
        const res = await tx.query<{ request_id: string; status: string }>(
          `SELECT request_id, status FROM demo_requests WHERE draft_token_hash = $1 FOR UPDATE`,
          [existingHash]
        );
        const row = res.rows[0];
        if (!row) return null;
        if (row.status !== "draft") {
          return { alreadySubmitted: true, requestId: row.request_id };
        }
        await tx.query(
          `UPDATE demo_requests
           SET selected_package_id = $1,
               country_code = $2,
               country_name = $3,
               currency_code = $4,
               regional_starting_price_minor = $5,
               pricing_snapshot_json = $6,
               customer_name = $7,
               customer_email = $8,
               phone = $9,
               whatsapp = $10,
               company_name = $11,
               industry = $12,
               brief_json = $13,
               attribution_json = $14,
               updated_at = $15
           WHERE request_id = $16`,
          [
            pricing.packageId,
            pricing.countryCode,
            pricing.countryName,
            pricing.currencyCode,
            Math.round(pricing.startingPrice * 100),
            JSON.stringify(pricing),
            brief.contact.fullName,
            brief.contact.businessEmail,
            brief.contact.phoneNumber
              ? `${brief.contact.phoneDialCode} ${brief.contact.phoneNumber}`.trim()
              : null,
            brief.contact.whatsappNumber || null,
            brief.company.companyName,
            brief.company.industry,
            JSON.stringify(brief),
            JSON.stringify(input.attribution || {}),
            now,
            row.request_id,
          ]
        );
        return { alreadySubmitted: false, requestId: row.request_id };
      });

      if (updated && !updated.alreadySubmitted) {
        return {
          ok: true,
          requestId: updated.requestId,
          draftToken: input.draftToken.trim(),
          savedAt: now,
        };
      }
      if (updated?.alreadySubmitted) {
        return {
          ok: false,
          status: 409,
          code: "DRAFT_ALREADY_SUBMITTED",
          error: "This discovery brief has already been submitted.",
        };
      }
    }

    const requestId = generateDemoRequestId();
    const draftToken = generateOpaqueToken("tn_draft");
    const draftTokenHash = hashOpaqueToken(draftToken, hmacCfg.key);

    await withTransaction(async (tx) => {
      await tx.query(
        `INSERT INTO demo_requests (
          request_id, status, selected_package_id, country_code, country_name,
          currency_code, regional_starting_price_minor, pricing_snapshot_json,
          customer_name, customer_email, phone, whatsapp, company_name, industry,
          priority, brief_json, attribution_json, consent_json, draft_token_hash,
          created_at, updated_at
        ) VALUES ($1,'draft',$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'normal',$14,$15,$16,$17,$18,$18)`,
        [
          requestId,
          pricing.packageId,
          pricing.countryCode,
          pricing.countryName,
          pricing.currencyCode,
          Math.round(pricing.startingPrice * 100),
          JSON.stringify(pricing),
          brief.contact.fullName,
          brief.contact.businessEmail,
          brief.contact.phoneNumber
            ? `${brief.contact.phoneDialCode} ${brief.contact.phoneNumber}`.trim()
            : null,
          brief.contact.whatsappNumber || null,
          brief.company.companyName,
          brief.company.industry,
          JSON.stringify(brief),
          JSON.stringify(input.attribution || {}),
          JSON.stringify({}),
          draftTokenHash,
          now,
        ]
      );

      await tx.query(
        `INSERT INTO demo_status_history (
          history_id, request_id, previous_status, new_status, actor_id, actor_role, note, created_at
        ) VALUES ($1,$2,NULL,'draft','customer','public','Discovery draft created',$3)`,
        [`hst_${crypto.randomBytes(8).toString("hex")}`, requestId, now]
      );
    });

    await recordSecurityAuditLog({
      actorId: "customer",
      actorRole: "public",
      action: "demo_draft:save",
      resourceType: "demo_request",
      resourceId: requestId,
      ip: input.ip,
      outcome: "allowed",
    });

    return { ok: true, requestId, draftToken, savedAt: now };
  } catch (err) {
    if (err instanceof PersistenceNotConfiguredError) {
      return {
        ok: false,
        status: 503,
        code: "PERSISTENCE_NOT_CONFIGURED",
        error: "Durable persistence is not configured on this server.",
      };
    }
    return {
      ok: false,
      status: 500,
      code: "DRAFT_SAVE_ERROR",
      error: "Could not save your draft right now. Please try again.",
    };
  }
}

export async function resumeDemoDraft(input: {
  draftToken: string;
  email?: string;
}): Promise<
  | {
      ok: true;
      requestId: string;
      status: DemoRequestStatus;
      brief: DemoProjectBrief;
      assets: DemoUploadedAssetSummary[];
      updatedAt: string;
    }
  | { ok: false; status: number; code: string; error: string }
> {
  const hmacCfg = getDemoTokenHmacKey();
  if (!hmacCfg.ok) {
    return {
      ok: false,
      status: 503,
      code: "TOKEN_SIGNING_UNAVAILABLE",
      error: "Draft resume is currently unavailable.",
    };
  }

  try {
    const tokenHash = hashOpaqueToken(input.draftToken, hmacCfg.key);
    const res = await dbQuery<{
      request_id: string;
      status: DemoRequestStatus;
      customer_email: string;
      brief_json: string;
      updated_at: string;
    }>(
      `SELECT request_id, status, customer_email, brief_json, updated_at
       FROM demo_requests WHERE draft_token_hash = $1`,
      [tokenHash]
    );

    const row = res.rows[0];
    if (!row) {
      return {
        ok: false,
        status: 404,
        code: "DRAFT_NOT_FOUND",
        error: "Draft reference not found or expired.",
      };
    }

    if (row.status !== "draft") {
      return {
        ok: false,
        status: 409,
        code: "DRAFT_ALREADY_SUBMITTED",
        error: "This discovery brief was already submitted. Use your tracking link to check status.",
      };
    }

    // If an email was already entered on the draft and caller provided an email, verify match
    if (row.customer_email && input.email) {
      if (row.customer_email.toLowerCase() !== input.email.trim().toLowerCase()) {
        return {
          ok: false,
          status: 401,
          code: "EMAIL_MISMATCH",
          error: "The email address does not match this saved draft.",
        };
      }
    }

    const assetsRes = await dbQuery<{
      asset_id: string;
      category: DemoAssetCategory;
      original_filename: string;
      mime_type: string;
      size_bytes: number;
      scan_status: "pending" | "clean" | "quarantined";
      created_at: string;
    }>(
      `SELECT asset_id, category, original_filename, mime_type, size_bytes, scan_status, created_at
       FROM demo_assets WHERE request_id = $1 AND deleted_at IS NULL ORDER BY created_at ASC`,
      [row.request_id]
    );

    return {
      ok: true,
      requestId: row.request_id,
      status: row.status,
      brief: parseJsonSafe<DemoProjectBrief>(row.brief_json, {} as DemoProjectBrief),
      assets: assetsRes.rows.map((a) => ({
        assetId: a.asset_id,
        category: a.category,
        originalFilename: a.original_filename,
        mimeType: a.mime_type,
        sizeBytes: Number(a.size_bytes),
        scanStatus: a.scan_status,
        createdAt: a.created_at,
      })),
      updatedAt: row.updated_at,
    };
  } catch (err) {
    if (err instanceof PersistenceNotConfiguredError) {
      return {
        ok: false,
        status: 503,
        code: "PERSISTENCE_NOT_CONFIGURED",
        error: "Durable persistence is not configured.",
      };
    }
    return {
      ok: false,
      status: 500,
      code: "RESUME_ERROR",
      error: "Unable to resume saved draft.",
    };
  }
}

// ---------------------------------------------------------------------------
// 2. Secure Asset Upload (Customer Draft/Feedback or Admin Screenshot)
// ---------------------------------------------------------------------------

export async function uploadDemoAsset(input: {
  draftToken?: string;
  reviewToken?: string;
  adminActor?: CommercialActor;
  requestId?: string;
  category: string;
  filename: string;
  mimeType: string;
  buffer: Buffer;
  ownershipConfirmed: boolean;
  ip: string;
}): Promise<
  | { ok: true; asset: DemoUploadedAssetSummary; requestId: string }
  | { ok: false; status: number; code: string; error: string }
> {
  if (!isValidAssetCategory(input.category)) {
    return {
      ok: false,
      status: 400,
      code: "INVALID_ASSET_CATEGORY",
      error: "Unsupported asset category.",
    };
  }

  if (!input.adminActor && !input.ownershipConfirmed) {
    return {
      ok: false,
      status: 400,
      code: "OWNERSHIP_CONFIRMATION_REQUIRED",
      error: "Please confirm you have permission to share this file with TeraNova Infotech.",
    };
  }

  const storageStatus = getDemoStorageStatus();
  if (!storageStatus.configured) {
    return {
      ok: false,
      status: 503,
      code: "STORAGE_NOT_CONFIGURED",
      error:
        "Private file storage is not configured on this server yet. You may still submit your brief without file uploads and share assets later.",
    };
  }

  const hmacCfg = getDemoTokenHmacKey();
  if (!hmacCfg.ok) {
    return {
      ok: false,
      status: 503,
      code: "TOKEN_SIGNING_UNAVAILABLE",
      error: "Asset upload authorization is currently unavailable.",
    };
  }

  // Authorize which request_id this caller is permitted to attach assets to
  let targetRequestId: string | null = null;
  let uploadedBy = "customer";

  try {
    if (input.adminActor && input.requestId) {
      const check = await dbQuery<{ request_id: string }>(
        `SELECT request_id FROM demo_requests WHERE request_id = $1`,
        [input.requestId]
      );
      if (!check.rows[0]) {
        return { ok: false, status: 404, code: "REQUEST_NOT_FOUND", error: "Demo request not found." };
      }
      targetRequestId = check.rows[0].request_id;
      uploadedBy = input.adminActor.email;
    } else if (input.draftToken?.trim()) {
      const hash = hashOpaqueToken(input.draftToken, hmacCfg.key);
      const check = await dbQuery<{ request_id: string; status: string }>(
        `SELECT request_id, status FROM demo_requests WHERE draft_token_hash = $1`,
        [hash]
      );
      if (!check.rows[0] || check.rows[0].status !== "draft") {
        return {
          ok: false,
          status: 401,
          code: "INVALID_DRAFT_TOKEN",
          error: "Valid active draft token is required to attach files.",
        };
      }
      targetRequestId = check.rows[0].request_id;
    } else if (input.reviewToken?.trim()) {
      const hash = hashOpaqueToken(input.reviewToken, hmacCfg.key);
      const check = await dbQuery<{ request_id: string; expires_at: string; revoked_at: string | null }>(
        `SELECT request_id, expires_at, revoked_at FROM demo_versions WHERE review_token_hash = $1`,
        [hash]
      );
      const row = check.rows[0];
      if (!row || row.revoked_at || new Date(row.expires_at).getTime() < Date.now()) {
        return {
          ok: false,
          status: 401,
          code: "INVALID_REVIEW_TOKEN",
          error: "Valid active demo review token is required to upload feedback attachments.",
        };
      }
      targetRequestId = row.request_id;
    } else {
      return {
        ok: false,
        status: 401,
        code: "UPLOAD_AUTHORIZATION_REQUIRED",
        error: "Save a draft or provide a valid session token before uploading files.",
      };
    }

    // Limit total assets per request (prevent storage exhaustion)
    const countRes = await dbQuery<{ cnt: number }>(
      `SELECT COUNT(*) AS cnt FROM demo_assets WHERE request_id = $1 AND deleted_at IS NULL`,
      [targetRequestId]
    );
    if (Number(countRes.rows[0]?.cnt ?? 0) >= 30) {
      return {
        ok: false,
        status: 400,
        code: "ASSET_LIMIT_EXCEEDED",
        error: "Maximum 30 files per project brief reached.",
      };
    }

    const scanned = validateAndScanUploadedAsset({
      filename: input.filename,
      mimeType: input.mimeType,
      buffer: input.buffer,
    });
    if (!scanned.ok) {
      return {
        ok: false,
        status: 400,
        code: scanned.code,
        error: scanned.error,
      };
    }

    const assetId = `AST-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
    const storageKey = `demo-requests/${targetRequestId}/${assetId}-${scanned.sanitizedFilename}`;
    const stored = await putDemoAssetObject({
      storageKey,
      buffer: scanned.buffer,
      mimeType: scanned.mimeType,
    });

    const now = new Date().toISOString();
    await dbQuery(
      `INSERT INTO demo_assets (
        asset_id, request_id, category, original_filename, sanitized_filename,
        mime_type, size_bytes, sha256, storage_provider, storage_key,
        scan_status, scan_notes, uploaded_by, ownership_confirmed, created_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
      [
        assetId,
        targetRequestId,
        input.category,
        cleanText(input.filename, 160),
        scanned.sanitizedFilename,
        scanned.mimeType,
        scanned.sizeBytes,
        scanned.sha256,
        stored.provider,
        stored.storageKey,
        scanned.scanStatus,
        scanned.scanNotes || null,
        uploadedBy,
        input.ownershipConfirmed ? 1 : 0,
        now,
      ]
    );

    await recordSecurityAuditLog({
      actorId: uploadedBy,
      actorRole: input.adminActor ? input.adminActor.role : "public",
      action: "demo_asset:upload",
      resourceType: "demo_asset",
      resourceId: assetId,
      ip: input.ip,
      outcome: "allowed",
      detail: { requestId: targetRequestId, category: input.category, sizeBytes: scanned.sizeBytes },
    });

    return {
      ok: true,
      requestId: targetRequestId,
      asset: {
        assetId,
        category: input.category,
        originalFilename: cleanText(input.filename, 160),
        mimeType: scanned.mimeType,
        sizeBytes: scanned.sizeBytes,
        scanStatus: scanned.scanStatus,
        createdAt: now,
      },
    };
  } catch (err) {
    if (err instanceof PersistenceNotConfiguredError) {
      return {
        ok: false,
        status: 503,
        code: "PERSISTENCE_NOT_CONFIGURED",
        error: "Durable persistence is not configured.",
      };
    }
    return {
      ok: false,
      status: 500,
      code: "UPLOAD_ERROR",
      error: "File upload failed. Please retry.",
    };
  }
}

export async function downloadDemoAssetForAdmin(input: {
  actor: CommercialActor;
  requestId: string;
  assetId: string;
  ip: string;
}): Promise<
  | { ok: true; buffer: Buffer; mimeType: string; filename: string }
  | { ok: false; status: number; error: string }
> {
  try {
    const res = await dbQuery<{
      asset_id: string;
      sanitized_filename: string;
      mime_type: string;
      storage_provider: string;
      storage_key: string;
      scan_status: string;
    }>(
      `SELECT asset_id, sanitized_filename, mime_type, storage_provider, storage_key, scan_status
       FROM demo_assets
       WHERE asset_id = $1 AND request_id = $2 AND deleted_at IS NULL`,
      [input.assetId, input.requestId]
    );
    const row = res.rows[0];
    if (!row) {
      return { ok: false, status: 404, error: "Asset not found." };
    }
    if (row.scan_status === "quarantined") {
      return { ok: false, status: 403, error: "Asset is quarantined and cannot be downloaded." };
    }

    const buffer = await getDemoAssetObject({
      provider: row.storage_provider,
      storageKey: row.storage_key,
    });

    await recordSecurityAuditLog({
      actorId: input.actor.userId,
      actorRole: input.actor.role,
      action: "demo_asset:download",
      resourceType: "demo_asset",
      resourceId: row.asset_id,
      ip: input.ip,
      outcome: "allowed",
      detail: { requestId: input.requestId },
    });

    return {
      ok: true,
      buffer,
      mimeType: row.mime_type,
      filename: row.sanitized_filename,
    };
  } catch {
    return { ok: false, status: 500, error: "Unable to retrieve asset from private storage." };
  }
}

// ---------------------------------------------------------------------------
// 3. Submit Complete Free Demo Request (Durable + Deduplicated + Notified)
// ---------------------------------------------------------------------------

export async function submitDemoRequest(input: {
  draftToken?: string;
  brief: unknown;
  attribution?: Record<string, unknown>;
  idempotencyKey?: string;
  honeypot?: string;
  ip: string;
}): Promise<
  | {
      ok: true;
      duplicate: boolean;
      requestId: string;
      status: DemoRequestStatus;
      companyName: string;
      packageName: string;
      countryName: string;
      formattedStartingPrice: string;
      submittedAt: string;
      trackingUrl: string;
      trackingToken: string;
      confirmationEmailStatus: string;
      adminEmailStatus: string;
    }
  | { ok: false; status: number; code: string; error: string; fieldErrors?: Record<string, string> }
> {
  // Anti-spam honeypot check
  if (input.honeypot && input.honeypot.trim().length > 0) {
    return {
      ok: false,
      status: 400,
      code: "SPAM_REJECTED",
      error: "Submission could not be processed.",
    };
  }

  const hmacCfg = getDemoTokenHmacKey();
  if (!hmacCfg.ok) {
    return {
      ok: false,
      status: 503,
      code: "TOKEN_SIGNING_UNAVAILABLE",
      error: "Demo submission service is temporarily unavailable.",
    };
  }

  const validated = sanitizeAndValidateDemoBrief(input.brief, "submit");
  if (!validated.ok) {
    return {
      ok: false,
      status: 400,
      code: "VALIDATION_ERROR",
      error: validated.error,
      fieldErrors: validated.fieldErrors,
    };
  }

  const brief = validated.brief;
  const pricing = getAuthoritativeDemoPackageSnapshot(
    brief.countryCode,
    brief.selectedPackageId
  );
  const now = new Date().toISOString();

  // Deterministic 10-minute deduplication key to block double-clicks & duplicate form replays
  const bucket = Math.floor(Date.now() / 600_000);
  const dedupeKey = input.idempotencyKey?.trim()
    ? `idem:${crypto
        .createHash("sha256")
        .update(input.idempotencyKey.trim())
        .digest("hex")
        .slice(0, 32)}`
    : `sub:${crypto
        .createHash("sha256")
        .update(
          `${brief.contact.businessEmail}|${brief.company.companyName.toLowerCase()}|${brief.selectedPackageId}|${bucket}`
        )
        .digest("hex")
        .slice(0, 32)}`;

  const trackingToken = generateOpaqueToken("tn_track");
  const trackingTokenHash = hashOpaqueToken(trackingToken, hmacCfg.key);

  const consentSnapshot = {
    privacyAndDemoTermsAccepted: brief.finalNotes.privacyAndDemoTermsAccepted,
    marketingConsent: brief.finalNotes.marketingConsent,
    whatsappConsent: brief.contact.whatsappConsent,
    promotionalConsent: brief.contact.promotionalConsent,
    assetOwnershipConfirmed: brief.branding.assetOwnershipConfirmed,
    healthcareNoPhiConfirmed: brief.branding.healthcareNoPhiConfirmed,
    acceptedAt: now,
    ipHash: hashIpForAudit(input.ip),
  };

  try {
    const txResult = await withTransaction(async (tx) => {
      // 1. Check duplicate submission
      const dupCheck = await tx.query<{
        request_id: string;
        status: DemoRequestStatus;
        company_name: string;
        submitted_at: string;
      }>(
        `SELECT request_id, status, company_name, submitted_at FROM demo_requests WHERE dedupe_key = $1`,
        [dedupeKey]
      );
      if (dupCheck.rows[0]) {
        return {
          duplicate: true as const,
          requestId: dupCheck.rows[0].request_id,
          status: dupCheck.rows[0].status,
          submittedAt: dupCheck.rows[0].submitted_at || now,
        };
      }

      // 2. If promoting an existing draft, lock and promote atomically (preserving uploaded assets!)
      if (input.draftToken?.trim()) {
        const draftHash = hashOpaqueToken(input.draftToken, hmacCfg.key);
        const draftRes = await tx.query<{ request_id: string; status: DemoRequestStatus }>(
          `SELECT request_id, status FROM demo_requests WHERE draft_token_hash = $1 FOR UPDATE`,
          [draftHash]
        );
        const draftRow = draftRes.rows[0];
        if (draftRow && draftRow.status === "draft") {
          await tx.query(
            `UPDATE demo_requests
             SET status = 'submitted',
                 selected_package_id = $1,
                 country_code = $2,
                 country_name = $3,
                 currency_code = $4,
                 regional_starting_price_minor = $5,
                 pricing_snapshot_json = $6,
                 customer_name = $7,
                 customer_email = $8,
                 phone = $9,
                 whatsapp = $10,
                 company_name = $11,
                 industry = $12,
                 brief_json = $13,
                 attribution_json = $14,
                 consent_json = $15,
                 dedupe_key = $16,
                 tracking_token_hash = $17,
                 submitted_at = $18,
                 updated_at = $18
             WHERE request_id = $19`,
            [
              pricing.packageId,
              pricing.countryCode,
              pricing.countryName,
              pricing.currencyCode,
              Math.round(pricing.startingPrice * 100),
              JSON.stringify(pricing),
              brief.contact.fullName,
              brief.contact.businessEmail,
              brief.contact.phoneNumber
                ? `${brief.contact.phoneDialCode} ${brief.contact.phoneNumber}`.trim()
                : null,
              brief.contact.whatsappNumber || null,
              brief.company.companyName,
              brief.company.industry,
              JSON.stringify(brief),
              JSON.stringify(input.attribution || {}),
              JSON.stringify(consentSnapshot),
              dedupeKey,
              trackingTokenHash,
              now,
              draftRow.request_id,
            ]
          );

          await tx.query(
            `INSERT INTO demo_status_history (
              history_id, request_id, previous_status, new_status, actor_id, actor_role, note, created_at
            ) VALUES ($1,$2,'draft','submitted','customer','public','Complete 12-step discovery brief submitted',$3)`,
            [`hst_${crypto.randomBytes(8).toString("hex")}`, draftRow.request_id, now]
          );

          return {
            duplicate: false as const,
            requestId: draftRow.request_id,
            status: "submitted" as DemoRequestStatus,
            submittedAt: now,
          };
        }
      }

      // 3. Otherwise insert brand-new submitted request atomically
      const requestId = generateDemoRequestId();
      await tx.query(
        `INSERT INTO demo_requests (
          request_id, status, selected_package_id, country_code, country_name,
          currency_code, regional_starting_price_minor, pricing_snapshot_json,
          customer_name, customer_email, phone, whatsapp, company_name, industry,
          priority, brief_json, attribution_json, consent_json, dedupe_key,
          tracking_token_hash, submitted_at, created_at, updated_at
        ) VALUES ($1,'submitted',$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'normal',$14,$15,$16,$17,$18,$19,$19,$19)`,
        [
          requestId,
          pricing.packageId,
          pricing.countryCode,
          pricing.countryName,
          pricing.currencyCode,
          Math.round(pricing.startingPrice * 100),
          JSON.stringify(pricing),
          brief.contact.fullName,
          brief.contact.businessEmail,
          brief.contact.phoneNumber
            ? `${brief.contact.phoneDialCode} ${brief.contact.phoneNumber}`.trim()
            : null,
          brief.contact.whatsappNumber || null,
          brief.company.companyName,
          brief.company.industry,
          JSON.stringify(brief),
          JSON.stringify(input.attribution || {}),
          JSON.stringify(consentSnapshot),
          dedupeKey,
          trackingTokenHash,
          now,
        ]
      );

      await tx.query(
        `INSERT INTO demo_status_history (
          history_id, request_id, previous_status, new_status, actor_id, actor_role, note, created_at
        ) VALUES ($1,$2,NULL,'submitted','customer','public','Complete 12-step discovery brief submitted',$3)`,
        [`hst_${crypto.randomBytes(8).toString("hex")}`, requestId, now]
      );

      return {
        duplicate: false as const,
        requestId,
        status: "submitted" as DemoRequestStatus,
        submittedAt: now,
      };
    });

    const baseUrl = buildPublicBaseUrl();
    const trackingUrl = `${baseUrl}/demo/track#token=${trackingToken}`;

    let confirmationEmailStatus = "skipped_duplicate";
    let adminEmailStatus = "skipped_duplicate";

    if (!txResult.duplicate) {
      await recordDemoFunnelEvent({
        sessionKey: hashIpForAudit(input.ip),
        eventName: "demo_request_submitted",
        packageId: pricing.packageId,
        countryCode: pricing.countryCode,
        industry: brief.company.industry,
        landingPage: String(input.attribution?.landingPage || "/free-demo"),
        referrer: String(input.attribution?.referrer || "direct"),
        utmSource: String(input.attribution?.utmSource || ""),
        utmMedium: String(input.attribution?.utmMedium || ""),
        utmCampaign: String(input.attribution?.utmCampaign || ""),
        requestId: txResult.requestId,
      });

      const policy = getDemoCommercialPolicy();

      const [custNtf, adminNtf] = await Promise.all([
        sendDemoLifecycleNotification({
          requestId: txResult.requestId,
          eventType: "request_confirmation",
          recipientEmail: brief.contact.businessEmail,
          dedupeKey: `req_conf:${txResult.requestId}`,
          eyebrow: "FREE PERSONALISED HOMEPAGE DEMO",
          headline: "Your Website Journey Has Officially Begun.",
          subject: `[TeraNova Infotech] Free Homepage Demo Request Received (${txResult.requestId})`,
          intro:
            "Thank you for sharing your vision with TeraNova Infotech. Our studio team will review your project brief and confirm the next steps for your personalised homepage concept.",
          details: [
            { label: "Request Reference", value: txResult.requestId },
            { label: "Company", value: brief.company.companyName },
            { label: "Selected Package", value: `${pricing.packageName} (${pricing.formattedStartingPrice})` },
            { label: "Country / Currency", value: `${pricing.countryName} (${pricing.currencyCode})` },
            { label: "Status", value: "Submitted — Pending Studio Qualification" },
            { label: "Timeline Notice", value: policy.turnaroundNotice },
          ],
          ctaLabel: "Track Your Demo Request",
          ctaUrl: trackingUrl,
          footnote:
            "No payment or credit card is required. Full website development begins only after you love the concept and explicitly accept a written regional quotation.",
        }),
        sendDemoLifecycleNotification({
          requestId: txResult.requestId,
          eventType: "new_demo_request",
          recipientEmail: getAdminDemoNotificationEmail(),
          dedupeKey: `admin_new:${txResult.requestId}`,
          eyebrow: "NEW QUALIFICATION BRIEF",
          headline: `New Free Demo Request — ${brief.company.companyName}`,
          subject: `[TeraNova DEMO] ${brief.company.companyName} (${pricing.countryCode} · ${pricing.packageName}) — ${txResult.requestId}`,
          intro: `A new 12-step website discovery brief has been durably recorded and is ready for review & Antigravity brief generation.`,
          details: [
            { label: "Reference", value: txResult.requestId },
            { label: "Company", value: brief.company.companyName },
            { label: "Contact", value: `${brief.contact.fullName} (${brief.contact.businessEmail})` },
            { label: "Package & Region", value: `${pricing.packageName} — ${pricing.countryName} (${pricing.formattedStartingPrice})` },
            { label: "Industry", value: brief.company.industry },
            { label: "Timeline / Budget", value: `${brief.commercial.urgency} · ${brief.commercial.budgetRange}` },
          ],
          ctaLabel: "Open Admin Demo Dashboard",
          ctaUrl: `${baseUrl}/admin/demo-requests`,
          replyTo: brief.contact.businessEmail,
        }),
      ]);

      confirmationEmailStatus = custNtf.status;
      adminEmailStatus = adminNtf.status;

      await recordSecurityAuditLog({
        actorId: brief.contact.businessEmail,
        actorRole: "public",
        action: "demo_request:submit",
        resourceType: "demo_request",
        resourceId: txResult.requestId,
        ip: input.ip,
        outcome: "allowed",
        detail: {
          packageId: pricing.packageId,
          countryCode: pricing.countryCode,
          industry: brief.company.industry,
        },
      });
    }

    return {
      ok: true,
      duplicate: txResult.duplicate,
      requestId: txResult.requestId,
      status: txResult.status,
      companyName: brief.company.companyName,
      packageName: pricing.packageName,
      countryName: pricing.countryName,
      formattedStartingPrice: pricing.formattedStartingPrice,
      submittedAt: txResult.submittedAt,
      trackingUrl,
      trackingToken: txResult.duplicate ? "" : trackingToken,
      confirmationEmailStatus,
      adminEmailStatus,
    };
  } catch (err) {
    if (err instanceof PersistenceNotConfiguredError) {
      return {
        ok: false,
        status: 503,
        code: "PERSISTENCE_NOT_CONFIGURED",
        error:
          "Durable persistence is not configured on this server. Your request was not saved — please contact support or configure DATABASE_URL.",
      };
    }
    if (err instanceof UniqueConstraintViolationError) {
      return {
        ok: false,
        status: 409,
        code: "DUPLICATE_SUBMISSION",
        error: "An identical demo request was already submitted moments ago.",
      };
    }
    return {
      ok: false,
      status: 500,
      code: "SUBMISSION_ERROR",
      error: "We could not durably save your demo request right now. Please try again.",
    };
  }
}

// ---------------------------------------------------------------------------
// 4. Customer Tracking Portal (Opaque Token + Email Verification)
// ---------------------------------------------------------------------------

export async function trackDemoRequestByToken(input: {
  trackingToken: string;
  email: string;
}): Promise<
  | {
      ok: true;
      requestId: string;
      status: DemoRequestStatus;
      companyName: string;
      packageName: string;
      countryName: string;
      formattedStartingPrice: string;
      submittedAt: string;
      milestones: { status: string; createdAt: string; note: string | null }[];
      activeVersion: {
        versionNumber: number;
        title: string;
        expiresAt: string;
        sharedAt: string | null;
      } | null;
    }
  | { ok: false; status: number; code: string; error: string }
> {
  const hmacCfg = getDemoTokenHmacKey();
  if (!hmacCfg.ok) {
    return { ok: false, status: 503, code: "UNAVAILABLE", error: "Tracking is unavailable." };
  }
  try {
    const hash = hashOpaqueToken(input.trackingToken, hmacCfg.key);
    const res = await dbQuery<{
      request_id: string;
      status: DemoRequestStatus;
      customer_email: string;
      company_name: string;
      pricing_snapshot_json: string;
      submitted_at: string;
    }>(
      `SELECT request_id, status, customer_email, company_name, pricing_snapshot_json, submitted_at
       FROM demo_requests WHERE tracking_token_hash = $1`,
      [hash]
    );
    const row = res.rows[0];
    if (!row) {
      return { ok: false, status: 404, code: "NOT_FOUND", error: "Tracking link not found." };
    }
    if (row.customer_email.toLowerCase() !== input.email.trim().toLowerCase()) {
      return {
        ok: false,
        status: 401,
        code: "EMAIL_VERIFICATION_FAILED",
        error: "Email address does not match this request.",
      };
    }

    const hist = await dbQuery<{ new_status: string; created_at: string; note: string | null }>(
      `SELECT new_status, created_at, note FROM demo_status_history
       WHERE request_id = $1 ORDER BY created_at ASC`,
      [row.request_id]
    );

    const ver = await dbQuery<{
      version_number: number;
      title: string;
      expires_at: string;
      shared_at: string | null;
    }>(
      `SELECT version_number, title, expires_at, shared_at FROM demo_versions
       WHERE request_id = $1 AND revoked_at IS NULL AND shared_at IS NOT NULL
       ORDER BY version_number DESC LIMIT 1`,
      [row.request_id]
    );

    const pricing = parseJsonSafe<ReturnType<typeof getAuthoritativeDemoPackageSnapshot>>(
      row.pricing_snapshot_json,
      getAuthoritativeDemoPackageSnapshot("INTL", "business-accelerator")
    );

    return {
      ok: true,
      requestId: row.request_id,
      status: row.status,
      companyName: row.company_name,
      packageName: pricing.packageName,
      countryName: pricing.countryName,
      formattedStartingPrice: pricing.formattedStartingPrice,
      submittedAt: row.submitted_at,
      milestones: hist.rows.map((m) => ({
        status: m.new_status,
        createdAt: m.created_at,
        note: m.note,
      })),
      activeVersion: ver.rows[0]
        ? {
            versionNumber: Number(ver.rows[0].version_number),
            title: ver.rows[0].title,
            expiresAt: ver.rows[0].expires_at,
            sharedAt: ver.rows[0].shared_at,
          }
        : null,
    };
  } catch (err) {
    if (err instanceof PersistenceNotConfiguredError) {
      return { ok: false, status: 503, code: "PERSISTENCE_NOT_CONFIGURED", error: "Unavailable." };
    }
    return { ok: false, status: 500, code: "TRACK_ERROR", error: "Could not load tracking status." };
  }
}

// ---------------------------------------------------------------------------
// 5. Admin Dashboard: List, Filter, KPI Overview & Conversion Analytics
// ---------------------------------------------------------------------------

export async function listAdminDemoRequests(filters: {
  search?: string;
  country?: string;
  industry?: string;
  packageId?: string;
  status?: string;
  priority?: string;
  dateFrom?: string;
  dateTo?: string;
}) {
  const allRes = await dbQuery<{
    request_id: string;
    status: DemoRequestStatus;
    selected_package_id: string;
    country_code: string;
    country_name: string;
    currency_code: string;
    regional_starting_price_minor: number;
    pricing_snapshot_json: string;
    customer_name: string;
    customer_email: string;
    company_name: string;
    industry: string;
    priority: DemoPriority;
    assigned_to: string | null;
    linked_quote_id: string | null;
    demo_cost_estimate_minor: number;
    follow_up_at: string | null;
    submitted_at: string | null;
    qualified_at: string | null;
    demo_ready_at: string | null;
    approved_at: string | null;
    converted_at: string | null;
    created_at: string;
    updated_at: string;
  }>(`SELECT * FROM demo_requests WHERE status != 'draft' ORDER BY created_at DESC LIMIT 500`);

  const all = allRes.rows;

  // Overview KPIs (Section 9)
  const countByStatus = (statuses: DemoRequestStatus[]) =>
    all.filter((r) => statuses.includes(r.status)).length;

  const totalRequests = all.length;
  const convertedCount = countByStatus(["deposit_paid", "development_started", "converted"]);
  const qualifiedCount = all.filter((r) => Boolean(r.qualified_at)).length;
  const approvedCount = all.filter((r) => Boolean(r.approved_at)).length;

  const prepHoursList = all
    .filter((r) => r.submitted_at && r.demo_ready_at)
    .map(
      (r) =>
        (new Date(r.demo_ready_at!).getTime() - new Date(r.submitted_at!).getTime()) /
        3_600_000
    )
    .filter((h) => Number.isFinite(h) && h >= 0);

  const avgDemoPrepHours =
    prepHoursList.length > 0
      ? Number(
          (prepHoursList.reduce((a, b) => a + b, 0) / prepHoursList.length).toFixed(1)
        )
      : null;

  // Revenue by country & package (from converted/paid requests)
  const revenueByCountry: Record<string, { currency: string; totalMajor: number; count: number }> = {};
  const revenueByPackage: Record<string, { count: number; estimatedTotalMajor: number }> = {};
  let totalDemoCostMinor = 0;
  let demosWithCost = 0;

  for (const r of all) {
    if (Number(r.demo_cost_estimate_minor) > 0) {
      totalDemoCostMinor += Number(r.demo_cost_estimate_minor);
      demosWithCost += 1;
    }
    if (["deposit_paid", "development_started", "converted"].includes(r.status)) {
      const major = Number(r.regional_starting_price_minor) / 100;
      if (!revenueByCountry[r.country_code]) {
        revenueByCountry[r.country_code] = {
          currency: r.currency_code,
          totalMajor: 0,
          count: 0,
        };
      }
      revenueByCountry[r.country_code].totalMajor += major;
      revenueByCountry[r.country_code].count += 1;

      if (!revenueByPackage[r.selected_package_id]) {
        revenueByPackage[r.selected_package_id] = { count: 0, estimatedTotalMajor: 0 };
      }
      revenueByPackage[r.selected_package_id].count += 1;
      revenueByPackage[r.selected_package_id].estimatedTotalMajor += major;
    }
  }

  // Funnel step drop-off counts (privacy-safe non-PII events)
  const funnelRes = await dbQuery<{ event_name: string; step_number: number | null; cnt: number }>(
    `SELECT event_name, step_number, COUNT(*) AS cnt
     FROM demo_funnel_events
     GROUP BY event_name, step_number`
  );

  const funnelByEvent: Record<string, number> = {};
  const stepCompletions: Record<number, number> = {};
  for (const row of funnelRes.rows) {
    funnelByEvent[row.event_name] =
      (funnelByEvent[row.event_name] || 0) + Number(row.cnt);
    if (row.event_name === "step_completed" && row.step_number !== null) {
      stepCompletions[Number(row.step_number)] = Number(row.cnt);
    }
  }

  const startedCount = funnelByEvent["discovery_form_started"] || 0;
  const submittedEvents = funnelByEvent["demo_request_submitted"] || totalRequests;

  // Apply search & filter parameters
  const q = (filters.search || "").trim().toLowerCase();
  const filtered = all.filter((r) => {
    if (filters.country && r.country_code !== filters.country.toUpperCase()) return false;
    if (filters.industry && r.industry !== filters.industry) return false;
    if (filters.packageId && r.selected_package_id !== filters.packageId) return false;
    if (filters.status && r.status !== filters.status) return false;
    if (filters.priority && r.priority !== filters.priority) return false;
    if (filters.dateFrom && r.created_at < filters.dateFrom) return false;
    if (filters.dateTo && r.created_at > `${filters.dateTo}T23:59:59.999Z`) return false;
    if (q) {
      const hay = `${r.request_id} ${r.company_name} ${r.customer_name} ${r.customer_email} ${r.industry} ${r.country_name}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return {
    overview: {
      totalDemoRequests: totalRequests,
      newRequests: countByStatus(["submitted", "under_review"]),
      qualifiedLeads: countByStatus(["qualified"]),
      awaitingInformation: countByStatus(["awaiting_information"]),
      demosInDevelopment: countByStatus(["demo_in_development", "revision_in_progress"]),
      demosReadyForReview: countByStatus(["demo_ready"]),
      demosShared: countByStatus(["demo_shared"]),
      demosViewed: countByStatus(["demo_viewed"]),
      changesRequested: countByStatus(["changes_requested"]),
      approvedDemos: countByStatus(["demo_approved"]),
      quotationsIssued: countByStatus(["quotation_issued", "quotation_accepted"]),
      depositsReceived: countByStatus(["deposit_paid", "development_started"]),
      convertedCustomers: convertedCount,
      demoToSaleConversionRate:
        totalRequests > 0
          ? Number(((convertedCount / totalRequests) * 100).toFixed(1))
          : 0,
    },
    analytics: {
      formCompletionRate:
        startedCount > 0
          ? Number(((submittedEvents / startedCount) * 100).toFixed(1))
          : null,
      stepCompletions,
      qualificationRate:
        totalRequests > 0
          ? Number(((qualifiedCount / totalRequests) * 100).toFixed(1))
          : 0,
      avgDemoPrepHours,
      demoApprovalRate:
        qualifiedCount > 0
          ? Number(((approvedCount / qualifiedCount) * 100).toFixed(1))
          : 0,
      demoToPaidConversionRate:
        totalRequests > 0
          ? Number(((convertedCount / totalRequests) * 100).toFixed(1))
          : 0,
      revenueByCountry,
      revenueByPackage,
      avgCostPerCompletedDemoMajor:
        demosWithCost > 0
          ? Number((totalDemoCostMinor / 100 / demosWithCost).toFixed(2))
          : null,
      funnelCounts: funnelByEvent,
    },
    requests: filtered.map((r) => {
      const pricing = parseJsonSafe<ReturnType<typeof getAuthoritativeDemoPackageSnapshot>>(
        r.pricing_snapshot_json,
        getAuthoritativeDemoPackageSnapshot(r.country_code, "business-accelerator")
      );
      return {
        requestId: r.request_id,
        status: r.status,
        packageId: r.selected_package_id,
        packageName: pricing.packageName,
        countryCode: r.country_code,
        countryName: r.country_name,
        currencyCode: r.currency_code,
        formattedStartingPrice: pricing.formattedStartingPrice,
        customerName: r.customer_name,
        customerEmail: r.customer_email,
        companyName: r.company_name,
        industry: r.industry,
        priority: r.priority,
        assignedTo: r.assigned_to,
        linkedQuoteId: r.linked_quote_id,
        followUpAt: r.follow_up_at,
        submittedAt: r.submitted_at,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
      };
    }),
  };
}

export async function getAdminDemoRequestDetail(requestId: string) {
  const reqRes = await dbQuery<Record<string, unknown>>(
    `SELECT * FROM demo_requests WHERE request_id = $1`,
    [requestId]
  );
  const row = reqRes.rows[0];
  if (!row) return null;

  const [assetsRes, versionsRes, feedbackRes, historyRes, notesRes, ntfsRes] =
    await Promise.all([
      dbQuery<Record<string, unknown>>(
        `SELECT asset_id, category, original_filename, sanitized_filename, mime_type, size_bytes, scan_status, uploaded_by, created_at
         FROM demo_assets WHERE request_id = $1 AND deleted_at IS NULL ORDER BY created_at ASC`,
        [requestId]
      ),
      dbQuery<Record<string, unknown>>(
        `SELECT version_id, version_number, title, preview_url, design_explanation, highlights_json,
                desktop_screenshot_asset_id, mobile_screenshot_asset_id, review_instructions,
                expires_at, revoked_at, shared_at, first_viewed_at, last_viewed_at, view_count,
                approved_at, created_by, created_at
         FROM demo_versions WHERE request_id = $1 ORDER BY version_number DESC`,
        [requestId]
      ),
      dbQuery<Record<string, unknown>>(
        `SELECT * FROM demo_feedback WHERE request_id = $1 ORDER BY created_at DESC`,
        [requestId]
      ),
      dbQuery<Record<string, unknown>>(
        `SELECT * FROM demo_status_history WHERE request_id = $1 ORDER BY created_at DESC`,
        [requestId]
      ),
      dbQuery<Record<string, unknown>>(
        `SELECT * FROM demo_internal_notes WHERE request_id = $1 ORDER BY created_at DESC`,
        [requestId]
      ),
      dbQuery<Record<string, unknown>>(
        `SELECT * FROM demo_notifications WHERE request_id = $1 ORDER BY created_at DESC`,
        [requestId]
      ),
    ]);

  return {
    requestId: String(row.request_id),
    status: row.status as DemoRequestStatus,
    priority: row.priority as DemoPriority,
    assignedTo: row.assigned_to ? String(row.assigned_to) : null,
    followUpAt: row.follow_up_at ? String(row.follow_up_at) : null,
    linkedQuoteId: row.linked_quote_id ? String(row.linked_quote_id) : null,
    approvedDemoVersionId: row.approved_demo_version_id
      ? String(row.approved_demo_version_id)
      : null,
    demoCostEstimateMajor: Number(row.demo_cost_estimate_minor || 0) / 100,
    pricingSnapshot: parseJsonSafe(row.pricing_snapshot_json, {}),
    brief: parseJsonSafe<DemoProjectBrief>(row.brief_json, {} as DemoProjectBrief),
    attribution: parseJsonSafe(row.attribution_json, {}),
    consent: parseJsonSafe(row.consent_json, {}),
    submittedAt: row.submitted_at ? String(row.submitted_at) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    assets: assetsRes.rows.map((a) => ({
      assetId: String(a.asset_id),
      category: String(a.category) as DemoAssetCategory,
      originalFilename: String(a.original_filename),
      mimeType: String(a.mime_type),
      sizeBytes: Number(a.size_bytes),
      scanStatus: String(a.scan_status) as "pending" | "clean" | "quarantined",
      uploadedBy: String(a.uploaded_by),
      createdAt: String(a.created_at),
    })),
    versions: versionsRes.rows.map((v) => ({
      versionId: String(v.version_id),
      versionNumber: Number(v.version_number),
      title: String(v.title),
      previewUrl: String(v.preview_url),
      designExplanation: String(v.design_explanation),
      highlights: parseJsonSafe<string[]>(v.highlights_json, []),
      desktopScreenshotAssetId: v.desktop_screenshot_asset_id
        ? String(v.desktop_screenshot_asset_id)
        : null,
      mobileScreenshotAssetId: v.mobile_screenshot_asset_id
        ? String(v.mobile_screenshot_asset_id)
        : null,
      reviewInstructions: v.review_instructions ? String(v.review_instructions) : null,
      expiresAt: String(v.expires_at),
      revokedAt: v.revoked_at ? String(v.revoked_at) : null,
      sharedAt: v.shared_at ? String(v.shared_at) : null,
      firstViewedAt: v.first_viewed_at ? String(v.first_viewed_at) : null,
      viewCount: Number(v.view_count || 0),
      approvedAt: v.approved_at ? String(v.approved_at) : null,
      createdBy: String(v.created_by),
      createdAt: String(v.created_at),
    })),
    feedback: feedbackRes.rows.map((f) => ({
      feedbackId: String(f.feedback_id),
      versionId: String(f.version_id),
      actionType: String(f.action_type),
      payload: parseJsonSafe<DemoFeedbackPayload>(f.feedback_json, {} as DemoFeedbackPayload),
      attachmentAssetIds: parseJsonSafe<string[]>(f.attachment_asset_ids_json, []),
      submittedByEmail: String(f.submitted_by_email),
      createdAt: String(f.created_at),
    })),
    statusHistory: historyRes.rows.map((h) => ({
      historyId: String(h.history_id),
      previousStatus: h.previous_status ? String(h.previous_status) : null,
      newStatus: String(h.new_status),
      actorId: String(h.actor_id),
      actorRole: String(h.actor_role),
      note: h.note ? String(h.note) : null,
      demoVersionId: h.demo_version_id ? String(h.demo_version_id) : null,
      createdAt: String(h.created_at),
    })),
    internalNotes: notesRes.rows.map((n) => ({
      noteId: String(n.note_id),
      authorEmail: String(n.author_email),
      note: String(n.note),
      followUpAt: n.follow_up_at ? String(n.follow_up_at) : null,
      createdAt: String(n.created_at),
    })),
    notifications: ntfsRes.rows.map((n) => ({
      notificationId: String(n.notification_id),
      eventType: String(n.event_type),
      recipientEmail: String(n.recipient_email),
      subject: String(n.subject),
      status: String(n.status),
      attempts: Number(n.attempts || 0),
      lastError: n.last_error ? String(n.last_error) : null,
      channel: n.channel ? String(n.channel) : null,
      createdAt: String(n.created_at),
    })),
  };
}

// ---------------------------------------------------------------------------
// 6. Admin Update (Status Transition, Priority, Assignment, Notes, Follow-up)
// ---------------------------------------------------------------------------

export async function updateAdminDemoRequest(input: {
  actor: CommercialActor;
  requestId: string;
  nextStatus?: string;
  priority?: DemoPriority;
  assignedTo?: string | null;
  followUpAt?: string | null;
  demoCostEstimateMajor?: number;
  internalNote?: string;
  customerMessage?: string;
  ip: string;
}): Promise<
  | { ok: true; status: DemoRequestStatus }
  | { ok: false; status: number; code: string; error: string }
> {
  const now = new Date().toISOString();
  try {
    let customerEmail = "";
    let companyName = "";
    let previousStatus: DemoRequestStatus = "submitted";
    let finalStatus: DemoRequestStatus = "submitted";

    const txOutcome = await withTransaction(async (tx) => {
      const res = await tx.query<{
        request_id: string;
        status: DemoRequestStatus;
        customer_email: string;
        company_name: string;
        qualified_at: string | null;
        demo_ready_at: string | null;
        converted_at: string | null;
      }>(
        `SELECT request_id, status, customer_email, company_name, qualified_at, demo_ready_at, converted_at
         FROM demo_requests WHERE request_id = $1 FOR UPDATE`,
        [input.requestId]
      );
      const row = res.rows[0];
      if (!row) {
        return { ok: false as const, status: 404, code: "NOT_FOUND", error: "Demo request not found." };
      }

      previousStatus = row.status;
      finalStatus = row.status;
      customerEmail = row.customer_email;
      companyName = row.company_name;

      if (input.nextStatus) {
        if (!isValidDemoStatus(input.nextStatus)) {
          return { ok: false as const, status: 400, code: "INVALID_STATUS", error: "Invalid demo status." };
        }
        const check = canRoleTransitionStatus(input.actor.role, row.status, input.nextStatus);
        if (!check.allowed) {
          return {
            ok: false as const,
            status: 403,
            code: "INVALID_TRANSITION",
            error: check.reason || "Status transition denied.",
          };
        }
        finalStatus = input.nextStatus;
      }

      const qualifiedAt =
        finalStatus === "qualified" && !row.qualified_at ? now : row.qualified_at;
      const demoReadyAt =
        finalStatus === "demo_ready" && !row.demo_ready_at ? now : row.demo_ready_at;
      const convertedAt =
        finalStatus === "converted" && !row.converted_at ? now : row.converted_at;

      await tx.query(
        `UPDATE demo_requests
         SET status = $1,
             priority = COALESCE($2, priority),
             assigned_to = CASE WHEN $3 = '__KEEP__' THEN assigned_to ELSE $3 END,
             follow_up_at = CASE WHEN $4 = '__KEEP__' THEN follow_up_at ELSE $4 END,
             demo_cost_estimate_minor = COALESCE($5, demo_cost_estimate_minor),
             qualified_at = $6,
             demo_ready_at = $7,
             converted_at = $8,
             updated_at = $9
         WHERE request_id = $10`,
        [
          finalStatus,
          input.priority || null,
          input.assignedTo === undefined ? "__KEEP__" : input.assignedTo || null,
          input.followUpAt === undefined ? "__KEEP__" : input.followUpAt || null,
          typeof input.demoCostEstimateMajor === "number" &&
          Number.isFinite(input.demoCostEstimateMajor) &&
          input.demoCostEstimateMajor >= 0
            ? Math.round(input.demoCostEstimateMajor * 100)
            : null,
          qualifiedAt,
          demoReadyAt,
          convertedAt,
          now,
          input.requestId,
        ]
      );

      if (finalStatus !== previousStatus) {
        await tx.query(
          `INSERT INTO demo_status_history (
            history_id, request_id, previous_status, new_status, actor_id, actor_role, note, created_at
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
          [
            `hst_${crypto.randomBytes(8).toString("hex")}`,
            input.requestId,
            previousStatus,
            finalStatus,
            input.actor.email,
            input.actor.role,
            cleanText(input.internalNote || input.customerMessage || "", 600) || null,
            now,
          ]
        );
      }

      if (input.internalNote && input.internalNote.trim()) {
        await tx.query(
          `INSERT INTO demo_internal_notes (
            note_id, request_id, author_id, author_email, note, follow_up_at, created_at
          ) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [
            `not_${crypto.randomBytes(8).toString("hex")}`,
            input.requestId,
            input.actor.userId,
            input.actor.email,
            cleanText(input.internalNote, 2000),
            input.followUpAt || null,
            now,
          ]
        );
      }

      return { ok: true as const };
    });

    if (!txOutcome.ok) return txOutcome;

    // Trigger customer notifications for specific customer-facing milestones
    if (finalStatus !== previousStatus && customerEmail) {
      if (finalStatus === "awaiting_information") {
        await sendDemoLifecycleNotification({
          requestId: input.requestId,
          eventType: "additional_info_required",
          recipientEmail: customerEmail,
          dedupeKey: `info_req:${input.requestId}:${now.slice(0, 13)}`,
          eyebrow: "ACTION NEEDED — PROJECT BRIEF",
          headline: `Quick Clarification Needed for ${companyName}`,
          subject: `[TeraNova Infotech] Additional Information Requested (${input.requestId})`,
          intro:
            cleanText(input.customerMessage, 1200) ||
            "Our design team reviewed your brief and would appreciate a few extra details so we can craft an accurate personalised homepage concept.",
          details: [
            { label: "Request Reference", value: input.requestId },
            { label: "Company", value: companyName },
            { label: "Status", value: "Awaiting Information" },
          ],
          replyTo: getAdminDemoNotificationEmail(),
        });
      } else if (finalStatus === "demo_in_development" || finalStatus === "qualified") {
        await sendDemoLifecycleNotification({
          requestId: input.requestId,
          eventType: "demo_preparation_status",
          recipientEmail: customerEmail,
          dedupeKey: `prep:${input.requestId}:${finalStatus}`,
          eyebrow: "STUDIO UPDATE",
          headline:
            finalStatus === "qualified"
              ? `Your Project Brief Has Been Qualified — ${companyName}`
              : `Your Personalised Homepage Demo Is Now In Design`,
          subject: `[TeraNova Infotech] Demo Preparation Update (${input.requestId})`,
          intro:
            cleanText(input.customerMessage, 1200) ||
            "Good news — our studio team has qualified your brief and is preparing your personalised homepage concept.",
          details: [
            { label: "Request Reference", value: input.requestId },
            { label: "Company", value: companyName },
            { label: "Current Stage", value: finalStatus === "qualified" ? "Qualified" : "Demo In Development" },
          ],
        });
      }
    }

    await recordSecurityAuditLog({
      actorId: input.actor.userId,
      actorRole: input.actor.role,
      action: "demo_request:update",
      resourceType: "demo_request",
      resourceId: input.requestId,
      ip: input.ip,
      outcome: "allowed",
      detail: { previousStatus, finalStatus, priority: input.priority },
    });

    return { ok: true, status: finalStatus };
  } catch (err) {
    if (err instanceof PersistenceNotConfiguredError) {
      return { ok: false, status: 503, code: "PERSISTENCE_NOT_CONFIGURED", error: "Database unconfigured." };
    }
    return { ok: false, status: 500, code: "UPDATE_ERROR", error: "Failed to update demo request." };
  }
}

// ---------------------------------------------------------------------------
// 7. Antigravity-Ready Brief Generator (Admin)
// ---------------------------------------------------------------------------

export async function generateAdminDemoBrief(requestId: string) {
  const detail = await getAdminDemoRequestDetail(requestId);
  if (!detail) return null;
  return generateAntigravityDevelopmentBrief({
    requestId: detail.requestId,
    brief: detail.brief,
    assets: detail.assets,
  });
}

// ---------------------------------------------------------------------------
// 8. Attach, Share & Revoke Versioned Private Preview Demos (Section 11)
// ---------------------------------------------------------------------------

export async function attachDemoPreviewVersion(input: {
  actor: CommercialActor;
  requestId: string;
  title: string;
  previewUrl: string;
  designExplanation: string;
  highlights: string[];
  desktopScreenshotAssetId?: string;
  mobileScreenshotAssetId?: string;
  reviewInstructions?: string;
  expiresInDays?: number;
  shareImmediately: boolean;
  ip: string;
}): Promise<
  | {
      ok: true;
      versionId: string;
      versionNumber: number;
      reviewUrl: string;
      reviewToken: string;
      expiresAt: string;
      notificationStatus?: string;
    }
  | { ok: false; status: number; code: string; error: string }
> {
  const urlCheck = validateApprovedPreviewUrl(input.previewUrl);
  if (!urlCheck.ok) {
    return { ok: false, status: 400, code: "INVALID_PREVIEW_URL", error: urlCheck.error };
  }

  const hmacCfg = getDemoTokenHmacKey();
  if (!hmacCfg.ok) {
    return { ok: false, status: 503, code: "TOKEN_SIGNING_UNAVAILABLE", error: "Token signing unavailable." };
  }

  const policy = getDemoCommercialPolicy();
  const days = Math.max(
    1,
    Math.min(60, Math.floor(input.expiresInDays || policy.reviewLinkDefaultDays))
  );
  const now = new Date().toISOString();
  const expiresAt = new Date(Date.now() + days * 86_400_000).toISOString();
  const reviewToken = generateOpaqueToken("tn_rev");
  const reviewTokenHash = hashOpaqueToken(reviewToken, hmacCfg.key);
  const versionId = `VER-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;

  try {
    let customerEmail = "";
    let companyName = "";
    let versionNumber = 1;

    const txRes = await withTransaction(async (tx) => {
      const reqRes = await tx.query<{
        request_id: string;
        status: DemoRequestStatus;
        customer_email: string;
        company_name: string;
      }>(
        `SELECT request_id, status, customer_email, company_name FROM demo_requests WHERE request_id = $1 FOR UPDATE`,
        [input.requestId]
      );
      const req = reqRes.rows[0];
      if (!req) {
        return { ok: false as const, status: 404, code: "NOT_FOUND", error: "Demo request not found." };
      }
      customerEmail = req.customer_email;
      companyName = req.company_name;

      const maxRes = await tx.query<{ max_ver: number | null }>(
        `SELECT MAX(version_number) AS max_ver FROM demo_versions WHERE request_id = $1`,
        [input.requestId]
      );
      versionNumber = Number(maxRes.rows[0]?.max_ver || 0) + 1;

      await tx.query(
        `INSERT INTO demo_versions (
          version_id, request_id, version_number, title, preview_url, design_explanation,
          highlights_json, desktop_screenshot_asset_id, mobile_screenshot_asset_id,
          review_instructions, review_token_hash, expires_at, shared_at, created_by, created_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
        [
          versionId,
          input.requestId,
          versionNumber,
          cleanText(input.title, 160) || `${companyName} — Homepage Concept v${versionNumber}`,
          urlCheck.normalizedUrl,
          cleanText(input.designExplanation, 2000),
          JSON.stringify(input.highlights.map((h) => cleanText(h, 240)).filter(Boolean).slice(0, 12)),
          cleanText(input.desktopScreenshotAssetId, 80) || null,
          cleanText(input.mobileScreenshotAssetId, 80) || null,
          cleanText(input.reviewInstructions, 1000) || null,
          reviewTokenHash,
          expiresAt,
          input.shareImmediately ? now : null,
          input.actor.email,
          now,
        ]
      );

      const nextStatus: DemoRequestStatus = input.shareImmediately
        ? "demo_shared"
        : "demo_ready";

      await tx.query(
        `UPDATE demo_requests
         SET status = $1,
             demo_ready_at = COALESCE(demo_ready_at, $2),
             updated_at = $2
         WHERE request_id = $3`,
        [nextStatus, now, input.requestId]
      );

      await tx.query(
        `INSERT INTO demo_status_history (
          history_id, request_id, previous_status, new_status, actor_id, actor_role, note, demo_version_id, created_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [
          `hst_${crypto.randomBytes(8).toString("hex")}`,
          input.requestId,
          req.status,
          nextStatus,
          input.actor.email,
          input.actor.role,
          `Demo v${versionNumber} attached${input.shareImmediately ? " and shared with customer" : ""}`,
          versionId,
          now,
        ]
      );

      return { ok: true as const };
    });

    if (!txRes.ok) return txRes;

    const reviewUrl = `${buildPublicBaseUrl()}/demo/review/${reviewToken}`;
    let notificationStatus: string | undefined;

    if (input.shareImmediately && customerEmail) {
      const eventType =
        versionNumber > 1 ? "revised_demo_available" : "demo_ready_for_review";
      const ntf = await sendDemoLifecycleNotification({
        requestId: input.requestId,
        eventType,
        recipientEmail: customerEmail,
        dedupeKey: `${eventType}:${versionId}`,
        eyebrow: versionNumber > 1 ? `REVISED CONCEPT · VERSION ${versionNumber}` : "YOUR VISION. BROUGHT TO LIFE.",
        headline:
          versionNumber > 1
            ? `Revised Homepage Demo v${versionNumber} Is Ready for ${companyName}`
            : `Your Personalised Homepage Concept Is Ready — ${companyName}`,
        subject: `[TeraNova Infotech] ${
          versionNumber > 1 ? `Revised Demo v${versionNumber}` : "Personalised Homepage Demo Ready"
        } — ${companyName}`,
        intro:
          cleanText(input.designExplanation, 800) ||
          "Your personalised homepage concept is now live on a private preview link for your review.",
        details: [
          { label: "Request Reference", value: input.requestId },
          { label: "Demo Version", value: `v${versionNumber}` },
          { label: "Preview Expires", value: expiresAt.slice(0, 10) },
          { label: "Verification", value: `Sign in on the review link with ${customerEmail}` },
        ],
        ctaLabel: "Review Your Personalised Homepage Demo",
        ctaUrl: reviewUrl,
      });
      notificationStatus = ntf.status;
    }

    await recordSecurityAuditLog({
      actorId: input.actor.userId,
      actorRole: input.actor.role,
      action: "demo_version:attach",
      resourceType: "demo_version",
      resourceId: versionId,
      ip: input.ip,
      outcome: "allowed",
      detail: { requestId: input.requestId, versionNumber, shareImmediately: input.shareImmediately },
    });

    return {
      ok: true,
      versionId,
      versionNumber,
      reviewUrl,
      reviewToken,
      expiresAt,
      notificationStatus,
    };
  } catch {
    return { ok: false, status: 500, code: "ATTACH_ERROR", error: "Could not attach preview version." };
  }
}

export async function revokeDemoPreviewVersion(input: {
  actor: CommercialActor;
  requestId: string;
  versionId: string;
  reason?: string;
  ip: string;
}): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const now = new Date().toISOString();
  const res = await dbQuery(
    `UPDATE demo_versions SET revoked_at = $1
     WHERE version_id = $2 AND request_id = $3 AND revoked_at IS NULL`,
    [now, input.versionId, input.requestId]
  );
  if (res.rowCount === 0) {
    return { ok: false, status: 404, error: "Active demo version not found." };
  }
  await recordSecurityAuditLog({
    actorId: input.actor.userId,
    actorRole: input.actor.role,
    action: "demo_version:revoke",
    resourceType: "demo_version",
    resourceId: input.versionId,
    ip: input.ip,
    outcome: "allowed",
    detail: { requestId: input.requestId, reason: cleanText(input.reason, 300) },
  });
  return { ok: true };
}

// ---------------------------------------------------------------------------
// 9. Customer Demo Review Portal (Section 12 & 13)
// ---------------------------------------------------------------------------

export async function verifyAndAccessDemoReview(input: {
  reviewToken: string;
  email: string;
  ip: string;
}): Promise<
  | {
      ok: true;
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
  | { ok: false; status: number; code: string; error: string }
> {
  const hmacCfg = getDemoTokenHmacKey();
  if (!hmacCfg.ok) {
    return { ok: false, status: 503, code: "UNAVAILABLE", error: "Review portal unavailable." };
  }
  try {
    const tokenHash = hashOpaqueToken(input.reviewToken, hmacCfg.key);
    const res = await dbQuery<{
      version_id: string;
      request_id: string;
      version_number: number;
      title: string;
      preview_url: string;
      design_explanation: string;
      highlights_json: string;
      review_instructions: string | null;
      expires_at: string;
      revoked_at: string | null;
      approved_at: string | null;
      first_viewed_at: string | null;
      status: DemoRequestStatus;
      customer_email: string;
      company_name: string;
      pricing_snapshot_json: string;
    }>(
      `SELECT v.version_id, v.request_id, v.version_number, v.title, v.preview_url,
              v.design_explanation, v.highlights_json, v.review_instructions,
              v.expires_at, v.revoked_at, v.approved_at, v.first_viewed_at,
              r.status, r.customer_email, r.company_name, r.pricing_snapshot_json
       FROM demo_versions v
       JOIN demo_requests r ON r.request_id = v.request_id
       WHERE v.review_token_hash = $1`,
      [tokenHash]
    );

    const row = res.rows[0];
    if (!row) {
      return { ok: false, status: 404, code: "REVIEW_NOT_FOUND", error: "Private demo link not found." };
    }
    if (row.revoked_at) {
      return { ok: false, status: 410, code: "REVIEW_REVOKED", error: "This private demo link has been revoked." };
    }
    if (new Date(row.expires_at).getTime() < Date.now()) {
      return { ok: false, status: 410, code: "REVIEW_EXPIRED", error: "This private demo link has expired. Contact TeraNova for a refreshed preview link." };
    }
    if (row.customer_email.toLowerCase() !== input.email.trim().toLowerCase()) {
      await recordSecurityAuditLog({
        actorId: input.email.trim().toLowerCase() || "unknown",
        actorRole: "public",
        action: "demo_review:verify_email",
        resourceType: "demo_version",
        resourceId: row.version_id,
        ip: input.ip,
        outcome: "denied",
      });
      return {
        ok: false,
        status: 401,
        code: "EMAIL_VERIFICATION_FAILED",
        error: "That email address is not authorized to view this private demo.",
      };
    }

    const now = new Date().toISOString();
    let currentStatus = row.status;

    await withTransaction(async (tx) => {
      await tx.query(
        `UPDATE demo_versions
         SET first_viewed_at = COALESCE(first_viewed_at, $1),
             last_viewed_at = $1,
             view_count = view_count + 1
         WHERE version_id = $2`,
        [now, row.version_id]
      );

      if (row.status === "demo_shared") {
        currentStatus = "demo_viewed";
        await tx.query(
          `UPDATE demo_requests SET status = 'demo_viewed', updated_at = $1 WHERE request_id = $2`,
          [now, row.request_id]
        );
        await tx.query(
          `INSERT INTO demo_status_history (
            history_id, request_id, previous_status, new_status, actor_id, actor_role, note, demo_version_id, created_at
          ) VALUES ($1,$2,'demo_shared','demo_viewed',$3,'customer','Customer opened private demo review portal',$4,$5)`,
          [
            `hst_${crypto.randomBytes(8).toString("hex")}`,
            row.request_id,
            row.customer_email,
            row.version_id,
            now,
          ]
        );
      }
    });

    await recordDemoFunnelEvent({
      sessionKey: hashIpForAudit(input.ip),
      eventName: "demo_viewed",
      requestId: row.request_id,
    });

    const revCountRes = await dbQuery<{ cnt: number }>(
      `SELECT COUNT(*) AS cnt FROM demo_feedback
       WHERE request_id = $1 AND action_type = 'changes_requested'`,
      [row.request_id]
    );
    const revisionsUsed = Number(revCountRes.rows[0]?.cnt || 0);
    const policy = getDemoCommercialPolicy();

    const pricing = parseJsonSafe<ReturnType<typeof getAuthoritativeDemoPackageSnapshot>>(
      row.pricing_snapshot_json,
      getAuthoritativeDemoPackageSnapshot("INTL", "business-accelerator")
    );

    return {
      ok: true,
      requestId: row.request_id,
      companyName: row.company_name,
      status: currentStatus,
      packageName: pricing.packageName,
      countryName: pricing.countryName,
      formattedStartingPrice: pricing.formattedStartingPrice,
      version: {
        versionId: row.version_id,
        versionNumber: Number(row.version_number),
        title: row.title,
        previewUrl: row.preview_url,
        designExplanation: row.design_explanation,
        highlights: parseJsonSafe<string[]>(row.highlights_json, []),
        reviewInstructions: row.review_instructions,
        expiresAt: row.expires_at,
        approvedAt: row.approved_at,
      },
      revisionPolicy: {
        maxFreeRevisions: policy.maxFreeRevisions,
        revisionsUsed,
        freeRevisionsRemaining: Math.max(0, policy.maxFreeRevisions - revisionsUsed),
      },
    };
  } catch (err) {
    if (err instanceof PersistenceNotConfiguredError) {
      return { ok: false, status: 503, code: "PERSISTENCE_NOT_CONFIGURED", error: "Unavailable." };
    }
    return { ok: false, status: 500, code: "REVIEW_ERROR", error: "Could not load private demo." };
  }
}

export async function submitDemoReviewDecision(input: {
  reviewToken: string;
  email: string;
  action: "approve" | "changes_requested" | "discussion_requested" | "not_ready";
  feedback?: unknown;
  discussionNote?: string;
  ip: string;
}): Promise<
  | {
      ok: true;
      requestId: string;
      versionId: string;
      versionNumber: number;
      status: DemoRequestStatus;
      feedbackId: string;
      message: string;
    }
  | { ok: false; status: number; code: string; error: string }
> {
  const access = await verifyAndAccessDemoReview({
    reviewToken: input.reviewToken,
    email: input.email,
    ip: input.ip,
  });
  if (!access.ok) return access;

  const now = new Date().toISOString();
  const feedbackId = `FBK-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
  const sanitizedFeedback = sanitizeFeedbackPayload(input.feedback);

  if (input.action === "changes_requested") {
    const hasContent = Object.entries(sanitizedFeedback).some(
      ([k, v]) => k !== "attachmentAssetIds" && typeof v === "string" && v.trim().length > 0
    );
    if (!hasContent) {
      return {
        ok: false,
        status: 400,
        code: "EMPTY_FEEDBACK",
        error: "Please share at least one specific design change request.",
      };
    }
    if (access.revisionPolicy.freeRevisionsRemaining <= 0) {
      return {
        ok: false,
        status: 409,
        code: "FREE_REVISION_LIMIT_REACHED",
        error: `This free demo includes up to ${access.revisionPolicy.maxFreeRevisions} complimentary revision round(s). Please use "Schedule a Discussion" or proceed to quotation for additional design iterations.`,
      };
    }
  }

  let nextStatus: DemoRequestStatus = access.status;
  let customerMessage = "";

  if (input.action === "approve") {
    nextStatus = "demo_approved";
    customerMessage =
      "Your approval of this demo version has been recorded. Our team will now prepare an authorised written quotation in your regional currency — no payment or contract is triggered automatically.";
  } else if (input.action === "changes_requested") {
    nextStatus = "changes_requested";
    customerMessage =
      "Your structured design feedback has been recorded against this exact demo version and shared with your design lead.";
  } else if (input.action === "discussion_requested") {
    customerMessage =
      "Your consultation request has been received. Our team will reach out via your preferred channel to discuss scope and next steps.";
  } else {
    customerMessage =
      "Thank you for letting us know. Your feedback has been saved with zero pressure or obligation.";
  }

  await withTransaction(async (tx) => {
    await tx.query(
      `INSERT INTO demo_feedback (
        feedback_id, request_id, version_id, action_type, feedback_json,
        attachment_asset_ids_json, submitted_by_email, ip_hash, created_at
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
      [
        feedbackId,
        access.requestId,
        access.version.versionId,
        input.action,
        JSON.stringify(
          input.action === "discussion_requested" || input.action === "not_ready"
            ? { ...sanitizedFeedback, additionalComments: cleanText(input.discussionNote || sanitizedFeedback.additionalComments, 1500) }
            : sanitizedFeedback
        ),
        JSON.stringify(sanitizedFeedback.attachmentAssetIds || []),
        input.email.trim().toLowerCase(),
        hashIpForAudit(input.ip),
        now,
      ]
    );

    if (input.action === "approve") {
      // IMPORTANT: Demo approval records version-specific approval ONLY.
      // It NEVER creates an accepted quotation or initiates any payment/charge!
      await tx.query(
        `UPDATE demo_versions SET approved_at = COALESCE(approved_at, $1) WHERE version_id = $2`,
        [now, access.version.versionId]
      );
      await tx.query(
        `UPDATE demo_requests
         SET status = 'demo_approved',
             approved_demo_version_id = $1,
             approved_at = COALESCE(approved_at, $2),
             updated_at = $2
         WHERE request_id = $3`,
        [access.version.versionId, now, access.requestId]
      );
    } else if (input.action === "changes_requested") {
      await tx.query(
        `UPDATE demo_requests SET status = 'changes_requested', updated_at = $1 WHERE request_id = $2`,
        [now, access.requestId]
      );
    }

    await tx.query(
      `INSERT INTO demo_status_history (
        history_id, request_id, previous_status, new_status, actor_id, actor_role, note, demo_version_id, created_at
      ) VALUES ($1,$2,$3,$4,$5,'customer',$6,$7,$8)`,
      [
        `hst_${crypto.randomBytes(8).toString("hex")}`,
        access.requestId,
        access.status,
        nextStatus,
        input.email.trim().toLowerCase(),
        `Customer action: ${input.action} on demo v${access.version.versionNumber}`,
        access.version.versionId,
        now,
      ]
    );
  });

  await recordDemoFunnelEvent({
    sessionKey: hashIpForAudit(input.ip),
    eventName:
      input.action === "approve"
        ? "demo_approved"
        : input.action === "changes_requested"
          ? "feedback_submitted"
          : `demo_${input.action}`,
    requestId: access.requestId,
  });

  const adminEmail = getAdminDemoNotificationEmail();
  if (input.action === "approve") {
    await sendDemoLifecycleNotification({
      requestId: access.requestId,
      eventType: "demo_approved",
      recipientEmail: adminEmail,
      dedupeKey: `demo_approved:${access.version.versionId}`,
      eyebrow: "DEMO APPROVED — READY FOR QUOTATION",
      headline: `${access.companyName} Approved Demo v${access.version.versionNumber}!`,
      subject: `[TeraNova APPROVED] ${access.companyName} approved Demo v${access.version.versionNumber} (${access.requestId})`,
      intro:
        "The prospective client approved their personalised homepage concept. Review final scope and generate an authorised regional quotation from the admin dashboard.",
      details: [
        { label: "Request Reference", value: access.requestId },
        { label: "Approved Version", value: `v${access.version.versionNumber} (${access.version.versionId})` },
        { label: "Customer", value: input.email.trim().toLowerCase() },
        { label: "Package / Region", value: `${access.packageName} · ${access.countryName} (${access.formattedStartingPrice})` },
      ],
      ctaLabel: "Generate Authorised Quotation",
      ctaUrl: `${buildPublicBaseUrl()}/admin/demo-requests`,
      replyTo: input.email.trim().toLowerCase(),
    });
  } else if (input.action === "changes_requested") {
    await sendDemoLifecycleNotification({
      requestId: access.requestId,
      eventType: "design_feedback_received",
      recipientEmail: adminEmail,
      dedupeKey: `feedback:${feedbackId}`,
      eyebrow: "DESIGN FEEDBACK RECEIVED",
      headline: `Revision Feedback on Demo v${access.version.versionNumber} — ${access.companyName}`,
      subject: `[TeraNova FEEDBACK] ${access.companyName} requested changes on v${access.version.versionNumber}`,
      intro: sanitizedFeedback.overallFeedback || "Structured change requests recorded in dashboard.",
      details: [
        { label: "Request Reference", value: access.requestId },
        { label: "Demo Version", value: `v${access.version.versionNumber}` },
        { label: "Customer", value: input.email.trim().toLowerCase() },
        { label: "Feedback ID", value: feedbackId },
      ],
      ctaLabel: "Review Feedback in Dashboard",
      ctaUrl: `${buildPublicBaseUrl()}/admin/demo-requests`,
      replyTo: input.email.trim().toLowerCase(),
    });
  }

  return {
    ok: true,
    requestId: access.requestId,
    versionId: access.version.versionId,
    versionNumber: access.version.versionNumber,
    status: nextStatus,
    feedbackId,
    message: customerMessage,
  };
}

// ---------------------------------------------------------------------------
// 10. Convert Approved Demo to Hardened Authorised Quotation (Section 14)
// ---------------------------------------------------------------------------

export async function convertDemoToAuthorisedQuotation(input: {
  actor: CommercialActor;
  requestId: string;
  packageId?: PackageTierId;
  discountTier?: "none" | "introductory" | "acquisition" | "founder_approved";
  discountPercent?: number;
  validityDays?: number;
  ip: string;
}): Promise<
  | {
      ok: true;
      requestId: string;
      quoteId: string;
      quotationStatus: string;
    }
  | { ok: false; status: number; code: string; error: string }
> {
  const detail = await getAdminDemoRequestDetail(input.requestId);
  if (!detail) {
    return { ok: false, status: 404, code: "NOT_FOUND", error: "Demo request not found." };
  }
  if (detail.status !== "demo_approved" && detail.status !== "qualified") {
    return {
      ok: false,
      status: 409,
      code: "DEMO_NOT_APPROVED",
      error: "Quotation conversion requires an approved demo (or explicitly qualified request).",
    };
  }

  const chosenPkg: PackageTierId =
    input.packageId ||
    (detail.brief.selectedPackageId === "not-sure"
      ? "business-accelerator"
      : detail.brief.selectedPackageId);

  // Reuse the hardened fail-closed quotation engine (NEVER bypasses payment/pricing security controls!)
  const quoteRes = await createQuotationDraft({
    actor: input.actor,
    clientIp: input.ip,
    countryCode: detail.brief.countryCode,
    verifiedBillingCountry: detail.brief.countryCode,
    packageId: chosenPkg,
    customerName: detail.brief.contact.fullName,
    customerEmail: detail.brief.contact.businessEmail,
    company: detail.brief.company.companyName,
    discountTier: input.discountTier || "none",
    discountPercent: input.discountPercent || 0,
    validDays: input.validityDays || 14,
  });

  if (!quoteRes.ok) {
    return {
      ok: false,
      status: quoteRes.status,
      code: quoteRes.code,
      error: quoteRes.error,
    };
  }

  const now = new Date().toISOString();
  await withTransaction(async (tx) => {
    await tx.query(
      `UPDATE demo_requests
       SET linked_quote_id = $1,
           status = 'quotation_issued',
           updated_at = $2
       WHERE request_id = $3`,
      [quoteRes.quotation.quoteId, now, detail.requestId]
    );
    await tx.query(
      `INSERT INTO demo_status_history (
        history_id, request_id, previous_status, new_status, actor_id, actor_role, note, demo_version_id, created_at
      ) VALUES ($1,$2,$3,'quotation_issued',$4,$5,$6,$7,$8)`,
      [
        `hst_${crypto.randomBytes(8).toString("hex")}`,
        detail.requestId,
        detail.status,
        input.actor.email,
        input.actor.role,
        `Authorised draft quotation ${quoteRes.quotation.quoteId} created (pending commercial approval & customer acceptance)`,
        detail.approvedDemoVersionId,
        now,
      ]
    );
  });

  await recordSecurityAuditLog({
    actorId: input.actor.userId,
    actorRole: input.actor.role,
    action: "demo_request:convert_quote",
    resourceType: "demo_request",
    resourceId: detail.requestId,
    ip: input.ip,
    outcome: "allowed",
    detail: { quoteId: quoteRes.quotation.quoteId, packageId: chosenPkg },
  });

  return {
    ok: true,
    requestId: detail.requestId,
    quoteId: quoteRes.quotation.quoteId,
    quotationStatus: quoteRes.quotation.status,
  };
}
