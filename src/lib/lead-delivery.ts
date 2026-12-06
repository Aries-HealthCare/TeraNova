import { appendFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";
import nodemailer from "nodemailer";
import { getDatabaseConfig } from "@/lib/security-config.server";
import {
  UniqueConstraintViolationError,
  dbQuery,
} from "@/lib/persistence.server";

export type LeadKind = "audit" | "contact" | "partnership" | "payment_receipt";

export interface LeadRecord {
  id: string;
  kind: LeadKind;
  submittedAt: string;
  payload: Record<string, unknown>;
}

export interface DeliveryOutcome {
  delivered: boolean;
  configured: boolean;
  leadId?: string;
  duplicate?: boolean;
  preservedInDatabase?: boolean;
  notificationDelivered?: boolean;
  channels: string[];
  error?: string;
}

function getStorageMode(): "file" | "webhook" | null {
  const mode = process.env.LEAD_STORAGE_MODE?.trim().toLowerCase();
  if (mode === "file") return "file";
  if (mode === "webhook" && process.env.LEAD_WEBHOOK_URL?.trim())
    return "webhook";
  return null;
}

function hasResendConfig(): boolean {
  return Boolean(
    process.env.RESEND_API_KEY?.trim() &&
      process.env.LEAD_NOTIFICATION_TO?.trim()
  );
}

function hasSmtpConfig(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim() &&
      process.env.LEAD_NOTIFICATION_TO?.trim()
  );
}

function hasDatabaseStorage(): boolean {
  return getDatabaseConfig().mode !== "unconfigured";
}

export function getBackendDeliveryStatus(): {
  isConfigured: boolean;
  configuredChannels: string[];
} {
  const channels: string[] = [];
  if (hasDatabaseStorage()) channels.push(`storage:${getDatabaseConfig().mode}`);
  const storageMode = getStorageMode();
  if (storageMode) channels.push(`storage:${storageMode}`);
  if (hasResendConfig()) channels.push("email:resend");
  if (hasSmtpConfig()) channels.push("email:smtp");
  return {
    isConfigured: channels.length > 0,
    configuredChannels: channels,
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatLeadText(record: LeadRecord): string {
  const lines = [
    `TeraNova Infotech — New ${record.kind.toUpperCase()} Submission`,
    `Reference ID: ${record.id}`,
    `Submitted At: ${record.submittedAt}`,
    "",
  ];

  for (const [key, value] of Object.entries(record.payload)) {
    const formatted = Array.isArray(value)
      ? value.join(", ")
      : String(value ?? "");
    lines.push(`${key}: ${formatted}`);
  }

  return lines.join("\n");
}

function formatLeadHtml(record: LeadRecord): string {
  const rows = Object.entries(record.payload)
    .map(([key, value]) => {
      const formatted = Array.isArray(value)
        ? value.join(", ")
        : String(value ?? "");
      return `<tr><td style="padding:8px 12px;border-bottom:1px solid #1e293b;color:#94a3b8;font-weight:600;vertical-align:top;">${escapeHtml(
        key
      )}</td><td style="padding:8px 12px;border-bottom:1px solid #1e293b;color:#f8fafc;white-space:pre-wrap;">${escapeHtml(
        formatted
      )}</td></tr>`;
    })
    .join("");

  return `
    <div style="font-family:Inter,system-ui,sans-serif;background:#05070D;color:#F5F7FF;padding:24px;">
      <h2 style="margin:0 0 8px 0;color:#F5F7FF;">TeraNova Infotech — New ${escapeHtml(
        record.kind.toUpperCase()
      )} Submission</h2>
      <p style="margin:0 0 16px 0;color:#A4AEC4;font-size:13px;">Reference: ${escapeHtml(
        record.id
      )} • ${escapeHtml(record.submittedAt)}</p>
      <table style="width:100%;border-collapse:collapse;background:#0B1224;border:1px solid #1e293b;border-radius:8px;">
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

async function persistToFile(record: LeadRecord): Promise<void> {
  const configuredPath =
    process.env.LEAD_STORAGE_FILE?.trim() || "./data/leads.ndjson";
  const resolvedPath = path.isAbsolute(configuredPath)
    ? configuredPath
    : path.resolve(/*turbopackIgnore: true*/ process.cwd(), configuredPath);
  await mkdir(path.dirname(resolvedPath), { recursive: true });
  await appendFile(resolvedPath, `${JSON.stringify(record)}\n`, "utf8");
}

async function persistToWebhook(record: LeadRecord): Promise<void> {
  const url = process.env.LEAD_WEBHOOK_URL?.trim();
  if (!url) throw new Error("LEAD_WEBHOOK_URL is not configured.");

  const body = JSON.stringify(record);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "User-Agent": "TeraNova-Infotech-LeadRouter/1.0",
  };

  const secret = process.env.LEAD_WEBHOOK_SECRET?.trim();
  if (secret) {
    const signature = crypto
      .createHmac("sha256", secret)
      .update(body)
      .digest("hex");
    headers["X-TeraNova-Signature"] = `sha256=${signature}`;
  }

  const res = await fetch(url, {
    method: "POST",
    headers,
    body,
  });

  if (!res.ok) {
    throw new Error(`Lead webhook responded with HTTP ${res.status}`);
  }
}

async function sendViaResend(record: LeadRecord): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.LEAD_NOTIFICATION_TO?.trim();
  const from =
    process.env.LEAD_NOTIFICATION_FROM?.trim() ||
    "TeraNova Infotech <notifications@teranovainfotech.com>";

  if (!apiKey || !to) {
    throw new Error("Resend configuration incomplete.");
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: to
        .split(",")
        .map((addr) => addr.trim())
        .filter(Boolean),
      reply_to:
        typeof record.payload.email === "string"
          ? record.payload.email
          : undefined,
      subject: `[TeraNova ${record.kind.toUpperCase()}] New submission (${record.id})`,
      text: formatLeadText(record),
      html: formatLeadHtml(record),
    }),
  });

  if (!res.ok) {
    throw new Error(`Resend API error (HTTP ${res.status})`);
  }
}

async function sendViaSmtp(record: LeadRecord): Promise<void> {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = process.env.SMTP_SECURE === "true";
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const to = process.env.LEAD_NOTIFICATION_TO?.trim();
  const from = process.env.LEAD_NOTIFICATION_FROM?.trim() || user;

  if (!host || !user || !pass || !to || !from) {
    throw new Error("SMTP configuration incomplete.");
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from,
    to,
    replyTo:
      typeof record.payload.email === "string"
        ? record.payload.email
        : undefined,
    subject: `[TeraNova ${record.kind.toUpperCase()}] New submission (${record.id})`,
    text: formatLeadText(record),
    html: formatLeadHtml(record),
  });
}

function buildDedupeKey(
  kind: LeadKind,
  payload: Record<string, unknown>
): string {
  if (typeof payload.dedupeKey === "string" && payload.dedupeKey.trim()) {
    return `${kind}:${payload.dedupeKey.trim()}`;
  }
  // Bucket enquiries into 2-minute deduplication windows to stop rapid duplicates while permitting later enquiries
  const bucket = Math.floor(Date.now() / 120_000);
  const email = String(payload.email ?? "").trim().toLowerCase();
  const fingerprint = String(
    payload.requirements ?? payload.websiteUrl ?? payload.notes ?? ""
  )
    .trim()
    .slice(0, 200);
  const hash = crypto
    .createHash("sha256")
    .update(`${kind}|${email}|${fingerprint}|${bucket}`)
    .digest("hex")
    .slice(0, 28);
  return `${kind}:${hash}`;
}

/**
 * Durably records enquiries & payment receipts before dispatching email/webhook notifications.
 * Guarantees that notification provider failures NEVER lose customer leads or payment records.
 */
export async function deliverLead(
  kind: LeadKind,
  sanitizedPayload: Record<string, unknown>
): Promise<DeliveryOutcome> {
  const status = getBackendDeliveryStatus();

  if (!status.isConfigured) {
    return {
      delivered: false,
      configured: false,
      channels: [],
      error:
        "Live form delivery is not configured on this server yet. Set DATABASE_URL, LEAD_STORAGE_MODE, or email credentials (RESEND_API_KEY / SMTP_*) in your environment variables to enable submissions.",
    };
  }

  const leadId = `TN-${kind.slice(0, 3).toUpperCase()}-${crypto
    .randomBytes(4)
    .toString("hex")
    .toUpperCase()}`;
  const submittedAt = new Date().toISOString();

  const record: LeadRecord = {
    id: leadId,
    kind,
    submittedAt,
    payload: sanitizedPayload,
  };

  const succeededChannels: string[] = [];
  const failures: string[] = [];
  let preservedInDatabase = false;

  // 1. Durable database persistence FIRST (guarantees zero lead loss even if email fails!)
  if (hasDatabaseStorage()) {
    const dedupeKey = buildDedupeKey(kind, sanitizedPayload);
    try {
      await dbQuery(
        `INSERT INTO lead_submissions (
          lead_id, kind, dedupe_key, customer_email, country,
          payload_json, notification_status, notification_attempts,
          created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, 'pending', 0, $7, $7)`,
        [
          leadId,
          kind,
          dedupeKey,
          typeof sanitizedPayload.email === "string"
            ? sanitizedPayload.email.toLowerCase()
            : null,
          typeof sanitizedPayload.country === "string"
            ? sanitizedPayload.country
            : null,
          JSON.stringify(sanitizedPayload),
          submittedAt,
        ]
      );
      preservedInDatabase = true;
      succeededChannels.push(`storage:${getDatabaseConfig().mode}`);
    } catch (err) {
      if (err instanceof UniqueConstraintViolationError) {
        const existing = await dbQuery(
          `SELECT lead_id FROM lead_submissions WHERE dedupe_key = $1`,
          [dedupeKey]
        );
        return {
          delivered: true,
          configured: true,
          duplicate: true,
          preservedInDatabase: true,
          leadId: String(existing.rows[0]?.lead_id ?? leadId),
          channels: [`storage:${getDatabaseConfig().mode}`],
        };
      }
      failures.push(
        err instanceof Error ? err.message : "Database lead persistence failed"
      );
    }
  }

  // 2. Secondary file / CRM webhook storage
  const storageMode = getStorageMode();
  if (storageMode === "file") {
    try {
      await persistToFile(record);
      succeededChannels.push("storage:file");
    } catch (err) {
      failures.push(err instanceof Error ? err.message : "File storage failed");
    }
  } else if (storageMode === "webhook") {
    try {
      await persistToWebhook(record);
      succeededChannels.push("storage:webhook");
    } catch (err) {
      failures.push(
        err instanceof Error ? err.message : "Webhook delivery failed"
      );
    }
  }

  // 3. Notification dispatch (Resend or SMTP)
  let notificationDelivered = false;
  let notificationAttempted = false;
  let lastNotificationError: string | null = null;

  if (hasResendConfig()) {
    notificationAttempted = true;
    try {
      await sendViaResend(record);
      succeededChannels.push("email:resend");
      notificationDelivered = true;
    } catch (err) {
      lastNotificationError =
        err instanceof Error ? err.message : "Resend delivery failed";
      failures.push(lastNotificationError);
    }
  } else if (hasSmtpConfig()) {
    notificationAttempted = true;
    try {
      await sendViaSmtp(record);
      succeededChannels.push("email:smtp");
      notificationDelivered = true;
    } catch (err) {
      lastNotificationError =
        err instanceof Error ? err.message : "SMTP delivery failed";
      failures.push(lastNotificationError);
    }
  }

  // 4. Update durable notification status so failed deliveries can be retried cleanly
  if (preservedInDatabase) {
    const nextNotificationStatus = notificationDelivered
      ? "delivered"
      : notificationAttempted
        ? "failed_preserved"
        : "pending";
    await dbQuery(
      `UPDATE lead_submissions
       SET notification_status = $1,
           notification_attempts = notification_attempts + $2,
           last_notification_error = $3,
           delivered_channels = $4,
           updated_at = $5
       WHERE lead_id = $6`,
      [
        nextNotificationStatus,
        notificationAttempted ? 1 : 0,
        lastNotificationError,
        succeededChannels.join(","),
        new Date().toISOString(),
        leadId,
      ]
    ).catch(() => undefined);
  }

  if (succeededChannels.length === 0) {
    return {
      delivered: false,
      configured: true,
      preservedInDatabase: false,
      notificationDelivered: false,
      channels: [],
      error:
        failures[0] ||
        "We could not complete delivery to the configured backend destination. Please try again shortly.",
    };
  }

  return {
    delivered: true,
    configured: true,
    leadId,
    preservedInDatabase,
    notificationDelivered,
    channels: succeededChannels,
  };
}
