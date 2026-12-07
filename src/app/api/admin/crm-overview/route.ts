import { NextResponse } from "next/server";
import {
  hasPermission,
  requireCommercialAuthorization,
} from "@/lib/commercial-auth.server";
import { dbQuery, PersistenceNotConfiguredError } from "@/lib/persistence.server";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "Referrer-Policy": "no-referrer",
};

function formatMinorAmount(minor: number | string, decimals = 2): string {
  const n = Number(minor || 0);
  const d = Number.isFinite(Number(decimals)) ? Number(decimals) : 2;
  const major = n / Math.pow(10, d);
  return major.toLocaleString("en-US", {
    minimumFractionDigits: d === 0 ? 0 : 2,
    maximumFractionDigits: d,
  });
}

function safeParseJson(raw: string | null | undefined): Record<string, unknown> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

function pickFirstString(
  obj: Record<string, unknown>,
  keys: string[]
): string | null {
  for (const k of keys) {
    const val = obj[k];
    if (typeof val === "string" && val.trim()) {
      return val.trim();
    }
  }
  return null;
}

export async function GET(request: Request) {
  const auth = requireCommercialAuthorization(request, ["demo:read"]);
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error, code: auth.code },
      { status: auth.status, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const canReadAudit = hasPermission(auth.actor.role, "audit:read");

    const [leadsRes, quotesRes, paymentsRes, notifRes, auditRes] = await Promise.all([
      dbQuery<{
        lead_id: string;
        kind: string;
        customer_email: string | null;
        country: string | null;
        payload_json: string;
        notification_status: string;
        notification_attempts: number;
        delivered_channels: string | null;
        last_notification_error: string | null;
        created_at: string;
      }>(
        `SELECT lead_id, kind, customer_email, country, payload_json,
                notification_status, notification_attempts, delivered_channels,
                last_notification_error, created_at
         FROM lead_submissions
         ORDER BY created_at DESC
         LIMIT 100`
      ),
      dbQuery<{
        quote_id: string;
        version: number;
        status: string;
        country_code: string;
        country_name: string;
        package_id: string;
        quoted_currency: string;
        currency_decimals: number;
        final_amount_minor: number | string;
        deposit_amount_minor: number | string;
        balance_amount_minor: number | string;
        customer_name: string;
        customer_email: string;
        company: string | null;
        issued_at: string | null;
        expires_at: string;
        customer_accepted_at: string | null;
        created_at: string;
      }>(
        `SELECT quote_id, version, status, country_code, country_name, package_id,
                quoted_currency, currency_decimals, final_amount_minor,
                deposit_amount_minor, balance_amount_minor, customer_name,
                customer_email, company, issued_at, expires_at, customer_accepted_at,
                created_at
         FROM quotations
         ORDER BY created_at DESC
         LIMIT 100`
      ),
      dbQuery<{
        transaction_id: string;
        obligation_id: string;
        quote_id: string;
        gateway_provider: string;
        gateway_payment_id: string;
        gateway_status: string;
        captured_amount_minor: number | string;
        currency: string;
        verification_source: string;
        verified_at: string;
      }>(
        `SELECT transaction_id, obligation_id, quote_id, gateway_provider,
                gateway_payment_id, gateway_status, captured_amount_minor,
                currency, verification_source, verified_at
         FROM payment_transactions
         ORDER BY verified_at DESC
         LIMIT 100`
      ),
      dbQuery<{
        notification_id: string;
        request_id: string;
        event_type: string;
        recipient_email: string;
        subject: string;
        status: string;
        last_error: string | null;
        created_at: string;
      }>(
        `SELECT notification_id, request_id, event_type, recipient_email,
                subject, status, last_error, created_at
         FROM demo_notifications
         ORDER BY created_at DESC
         LIMIT 60`
      ),
      canReadAudit
        ? dbQuery<{
            audit_id: string;
            actor_id: string;
            actor_role: string;
            action: string;
            resource_type: string;
            resource_id: string;
            outcome: string;
            created_at: string;
          }>(
            `SELECT audit_id, actor_id, actor_role, action, resource_type,
                    resource_id, outcome, created_at
             FROM security_audit_logs
             ORDER BY created_at DESC
             LIMIT 60`
          )
        : Promise.resolve({ rows: [], rowCount: 0 }),
    ]);

    const leads = leadsRes.rows.map((row) => {
      const payload = safeParseJson(row.payload_json);
      return {
        leadId: row.lead_id,
        kind: row.kind,
        customerEmail:
          row.customer_email ||
          pickFirstString(payload, ["email", "businessEmail", "workEmail"]) ||
          "—",
        contactName:
          pickFirstString(payload, ["name", "fullName", "contactName", "agencyName"]) ||
          "Website Visitor",
        company:
          pickFirstString(payload, ["company", "companyName", "organization", "agencyName"]) ||
          null,
        country:
          row.country || pickFirstString(payload, ["country", "countryCode"]) || "—",
        budgetOrScope:
          pickFirstString(payload, [
            "estimatedBudget",
            "budgetRange",
            "primaryGoal",
            "partnershipType",
          ]) || null,
        websiteUrl: pickFirstString(payload, ["websiteUrl", "website"]) || null,
        message:
          pickFirstString(payload, [
            "requirements",
            "projectSummary",
            "notes",
            "message",
            "auditFocus",
          ]) || null,
        notificationStatus: row.notification_status,
        deliveredChannels: row.delivered_channels,
        lastError: row.last_notification_error,
        createdAt: row.created_at,
      };
    });

    const quotations = quotesRes.rows.map((q) => ({
      quoteId: q.quote_id,
      version: q.version,
      status: q.status,
      countryCode: q.country_code,
      countryName: q.country_name,
      packageId: q.package_id,
      currency: q.quoted_currency,
      formattedTotal: `${q.quoted_currency} ${formatMinorAmount(
        q.final_amount_minor,
        q.currency_decimals
      )}`,
      formattedDeposit: `${q.quoted_currency} ${formatMinorAmount(
        q.deposit_amount_minor,
        q.currency_decimals
      )}`,
      customerName: q.customer_name,
      customerEmail: q.customer_email,
      company: q.company,
      issuedAt: q.issued_at,
      expiresAt: q.expires_at,
      customerAcceptedAt: q.customer_accepted_at,
      createdAt: q.created_at,
    }));

    const payments = paymentsRes.rows.map((p) => ({
      transactionId: p.transaction_id,
      quoteId: p.quote_id,
      gatewayProvider: p.gateway_provider,
      gatewayPaymentId: p.gateway_payment_id,
      gatewayStatus: p.gateway_status,
      formattedAmount: `${p.currency} ${formatMinorAmount(p.captured_amount_minor, 2)}`,
      currency: p.currency,
      verificationSource: p.verification_source,
      verifiedAt: p.verified_at,
    }));

    const notifications = notifRes.rows.map((n) => ({
      notificationId: n.notification_id,
      requestId: n.request_id,
      eventType: n.event_type,
      recipientEmail: n.recipient_email,
      subject: n.subject,
      status: n.status,
      lastError: n.last_error,
      createdAt: n.created_at,
    }));

    const auditLogs = auditRes.rows.map((a) => ({
      auditId: a.audit_id,
      actorId: a.actor_id,
      actorRole: a.actor_role,
      action: a.action,
      resourceType: a.resource_type,
      resourceId: a.resource_id,
      outcome: a.outcome,
      createdAt: a.created_at,
    }));

    return NextResponse.json(
      {
        canReadAudit,
        counts: {
          leads: leads.length,
          quotations: quotations.length,
          payments: payments.length,
          notifications: notifications.length,
        },
        leads,
        quotations,
        payments,
        notifications,
        auditLogs,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    if (err instanceof PersistenceNotConfiguredError) {
      return NextResponse.json(
        {
          error: "Durable database persistence is not configured.",
          code: "PERSISTENCE_NOT_CONFIGURED",
        },
        { status: 503, headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      { error: "Failed to load CRM overview." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
