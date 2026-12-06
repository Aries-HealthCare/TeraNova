import crypto from "crypto";
import nodemailer from "nodemailer";
import { dbQuery, UniqueConstraintViolationError } from "@/lib/persistence.server";

export type DemoNotificationEventType =
  | "new_demo_request"
  | "request_confirmation"
  | "additional_info_required"
  | "demo_preparation_status"
  | "demo_ready_for_review"
  | "design_feedback_received"
  | "revised_demo_available"
  | "demo_approved"
  | "quotation_issued"
  | "verified_payment_received";

export interface DemoNotificationResult {
  notificationId: string;
  status: "delivered" | "failed_preserved" | "pending";
  duplicate?: boolean;
  channel?: string;
  error?: string;
}

const DEFAULT_ADMIN_EMAIL = "Teranova.infotech@gmail.com";

export function getAdminDemoNotificationEmail(): string {
  return process.env.LEAD_NOTIFICATION_TO?.trim() || DEFAULT_ADMIN_EMAIL;
}

function escapeHtml(val: string): string {
  return val
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildBrandedEmailHtml(params: {
  eyebrow: string;
  headline: string;
  intro: string;
  details: { label: string; value: string }[];
  ctaLabel?: string;
  ctaUrl?: string;
  footnote?: string;
}): string {
  const rows = params.details
    .map(
      (d) =>
        `<tr>
          <td style="padding:10px 14px;border-bottom:1px solid #1E293B;color:#C8A951;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;width:36%;">${escapeHtml(
            d.label
          )}</td>
          <td style="padding:10px 14px;border-bottom:1px solid #1E293B;color:#F5F7FF;font-size:14px;">${escapeHtml(
            d.value
          )}</td>
        </tr>`
    )
    .join("");

  const ctaBlock =
    params.ctaLabel && params.ctaUrl
      ? `<div style="margin:26px 0;">
          <a href="${escapeHtml(
            params.ctaUrl
          )}" style="display:inline-block;padding:13px 26px;background:linear-gradient(135deg,#D4AF37,#F5D58A);color:#05070D;font-weight:700;font-size:14px;text-decoration:none;border-radius:999px;">
            ${escapeHtml(params.ctaLabel)}
          </a>
        </div>`
      : "";

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:0;background:#05070D;font-family:Inter,system-ui,-apple-system,sans-serif;color:#F5F7FF;">
  <div style="max-width:640px;margin:0 auto;padding:32px 16px;">
    <div style="background:#0B1224;border:1px solid rgba(212,175,55,0.38);border-radius:20px;padding:32px 28px;">
      <div style="font-size:11px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#FFD36A;">
        ${escapeHtml(params.eyebrow)}
      </div>
      <h1 style="margin:10px 0 12px 0;font-size:24px;line-height:1.25;color:#F5F7FF;">
        ${escapeHtml(params.headline)}
      </h1>
      <p style="margin:0 0 22px 0;font-size:15px;line-height:1.6;color:#C8D1E3;">
        ${escapeHtml(params.intro)}
      </p>
      <table style="width:100%;border-collapse:collapse;background:#070C18;border:1px solid rgba(212,175,55,0.22);border-radius:12px;overflow:hidden;">
        <tbody>${rows}</tbody>
      </table>
      ${ctaBlock}
      <p style="margin:22px 0 0 0;font-size:12px;line-height:1.6;color:#8D9BB5;">
        ${escapeHtml(
          params.footnote ||
            "TeraNova Infotech · Premium International Web Engineering & Conversion Architecture · https://teranovainfotech.com"
        )}
      </p>
    </div>
  </div>
</body>
</html>`;
}

function buildPlainText(params: {
  headline: string;
  intro: string;
  details: { label: string; value: string }[];
  ctaLabel?: string;
  ctaUrl?: string;
}): string {
  const lines = [
    `TeraNova Infotech — ${params.headline}`,
    "",
    params.intro,
    "",
    ...params.details.map((d) => `${d.label}: ${d.value}`),
  ];
  if (params.ctaLabel && params.ctaUrl) {
    lines.push("", `${params.ctaLabel}: ${params.ctaUrl}`);
  }
  lines.push("", "— TeraNova Infotech (https://teranovainfotech.com)");
  return lines.join("\n");
}

async function dispatchEmailTransport(params: {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}): Promise<{ delivered: boolean; channel?: string; error?: string }> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const from =
    process.env.LEAD_NOTIFICATION_FROM?.trim() ||
    "TeraNova Infotech <notifications@teranovainfotech.com>";

  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          to: params.to
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          reply_to: params.replyTo,
          subject: params.subject,
          html: params.html,
          text: params.text,
        }),
      });
      if (!res.ok) {
        return {
          delivered: false,
          channel: "email:resend",
          error: `Resend responded with HTTP ${res.status}`,
        };
      }
      return { delivered: true, channel: "email:resend" };
    } catch (err) {
      return {
        delivered: false,
        channel: "email:resend",
        error: err instanceof Error ? err.message : "Resend transport error",
      };
    }
  }

  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  if (smtpHost && smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === "true",
        auth: { user: smtpUser, pass: smtpPass },
      });
      await transporter.sendMail({
        from: process.env.LEAD_NOTIFICATION_FROM?.trim() || smtpUser,
        to: params.to,
        replyTo: params.replyTo,
        subject: params.subject,
        html: params.html,
        text: params.text,
      });
      return { delivered: true, channel: "email:smtp" };
    } catch (err) {
      return {
        delivered: false,
        channel: "email:smtp",
        error: err instanceof Error ? err.message : "SMTP transport error",
      };
    }
  }

  // Honest status: neither Resend nor SMTP is configured on this runtime.
  return {
    delivered: false,
    error: "No email delivery transport (RESEND_API_KEY or SMTP_*) is configured.",
  };
}

/**
 * Durably records and attempts delivery of a lifecycle email notification.
 * Never falsely claims delivery when transport fails or is unconfigured;
 * preserves every notification record in `demo_notifications` for admin visibility & retry.
 */
export async function sendDemoLifecycleNotification(params: {
  requestId: string;
  eventType: DemoNotificationEventType;
  recipientEmail: string;
  dedupeKey: string;
  eyebrow: string;
  headline: string;
  subject: string;
  intro: string;
  details: { label: string; value: string }[];
  ctaLabel?: string;
  ctaUrl?: string;
  replyTo?: string;
  footnote?: string;
}): Promise<DemoNotificationResult> {
  const notificationId = `NTF-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;
  const now = new Date().toISOString();

  try {
    await dbQuery(
      `INSERT INTO demo_notifications (
        notification_id, request_id, event_type, recipient_email, subject,
        dedupe_key, status, attempts, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, 'pending', 0, $7, $7)`,
      [
        notificationId,
        params.requestId,
        params.eventType,
        params.recipientEmail,
        params.subject,
        params.dedupeKey,
        now,
      ]
    );
  } catch (err) {
    if (err instanceof UniqueConstraintViolationError) {
      return {
        notificationId,
        status: "pending",
        duplicate: true,
      };
    }
    throw err;
  }

  const html = buildBrandedEmailHtml({
    eyebrow: params.eyebrow,
    headline: params.headline,
    intro: params.intro,
    details: params.details,
    ctaLabel: params.ctaLabel,
    ctaUrl: params.ctaUrl,
    footnote: params.footnote,
  });
  const text = buildPlainText({
    headline: params.headline,
    intro: params.intro,
    details: params.details,
    ctaLabel: params.ctaLabel,
    ctaUrl: params.ctaUrl,
  });

  const transport = await dispatchEmailTransport({
    to: params.recipientEmail,
    subject: params.subject,
    html,
    text,
    replyTo: params.replyTo,
  });

  const nextStatus: "delivered" | "failed_preserved" | "pending" = transport.delivered
    ? "delivered"
    : transport.channel
      ? "failed_preserved"
      : "pending";

  await dbQuery(
    `UPDATE demo_notifications
     SET status = $1,
         attempts = attempts + $2,
         last_error = $3,
         channel = $4,
         updated_at = $5
     WHERE notification_id = $6`,
    [
      nextStatus,
      transport.channel ? 1 : 0,
      transport.error || null,
      transport.channel || null,
      new Date().toISOString(),
      notificationId,
    ]
  ).catch(() => undefined);

  return {
    notificationId,
    status: nextStatus,
    channel: transport.channel,
    error: transport.error,
  };
}
