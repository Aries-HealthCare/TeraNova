/**
 * TeraNova Infotech — Fail-Closed Server Security Configuration Validator
 *
 * Never prints, logs, or exposes actual secret values.
 * Separates security domains strictly (e.g., quotation signing NEVER reuses Razorpay secrets).
 */

const MIN_SECRET_LENGTH = 32;

function readCleanSecret(name: string): string {
  const val = process.env[name]?.trim() || "";
  if (!val || val.startsWith("REPLACE_") || val.startsWith("CHANGE_ME")) {
    return "";
  }
  return val;
}

export function isProductionRuntime(): boolean {
  return process.env.VERCEL === "1" || process.env.NODE_ENV === "production";
}

export function getDatabaseConfig(): {
  mode: "postgres" | "sqlite" | "unconfigured";
  connectionString?: string;
  sqlitePath?: string;
} {
  const pgUrl =
    readCleanSecret("DATABASE_URL") ||
    readCleanSecret("POSTGRES_URL") ||
    readCleanSecret("POSTGRES_PRISMA_URL") ||
    readCleanSecret("POSTGRES_URL_NON_POOLING") ||
    readCleanSecret("SUPABASE_POSTGRES_URL");
  if (pgUrl) {
    return { mode: "postgres", connectionString: pgUrl };
  }

  // SQLite file persistence is strictly permitted ONLY in explicit test/local verification
  // environments — NEVER silently enabled on Vercel production serverless instances.
  const sqlitePath = process.env.SECURITY_DB_SQLITE_PATH?.trim();
  if (sqlitePath && process.env.VERCEL !== "1") {
    return { mode: "sqlite", sqlitePath };
  }

  return { mode: "unconfigured" };
}

/**
 * Dedicated quotation signing secret (key rotation supported via QUOTATION_SIGNING_SECRET_PREVIOUS).
 * NEVER reuses RAZORPAY_KEY_SECRET and NEVER falls back to a hardcoded development secret.
 */
export function getQuotationSigningSecrets(): {
  primary: string;
  previous: string;
  legacyVerifySecret: string;
  configured: boolean;
  reason?: string;
} {
  const primary = readCleanSecret("QUOTATION_SIGNING_SECRET");
  const previous = readCleanSecret("QUOTATION_SIGNING_SECRET_PREVIOUS");
  const legacyVerifySecret = readCleanSecret("LEGACY_QUOTATION_VERIFY_SECRET");
  const razorpaySecret = readCleanSecret("RAZORPAY_KEY_SECRET");

  if (!primary) {
    return {
      primary: "",
      previous,
      legacyVerifySecret,
      configured: false,
      reason: "QUOTATION_SIGNING_SECRET is not configured.",
    };
  }

  if (primary.length < MIN_SECRET_LENGTH) {
    return {
      primary: "",
      previous: "",
      legacyVerifySecret,
      configured: false,
      reason: `QUOTATION_SIGNING_SECRET must be at least ${MIN_SECRET_LENGTH} characters.`,
    };
  }

  if (razorpaySecret && primary === razorpaySecret) {
    return {
      primary: "",
      previous: "",
      legacyVerifySecret,
      configured: false,
      reason:
        "QUOTATION_SIGNING_SECRET must be a dedicated secret distinct from RAZORPAY_KEY_SECRET.",
    };
  }

  return {
    primary,
    previous: previous.length >= MIN_SECRET_LENGTH ? previous : "",
    legacyVerifySecret,
    configured: true,
  };
}

export function getCommercialAuthSecret(): {
  secret: string;
  configured: boolean;
  reason?: string;
} {
  const secret = readCleanSecret("COMMERCIAL_AUTH_SECRET");
  const razorpaySecret = readCleanSecret("RAZORPAY_KEY_SECRET");
  const quotationSecret = readCleanSecret("QUOTATION_SIGNING_SECRET");

  if (!secret) {
    return {
      secret: "",
      configured: false,
      reason: "COMMERCIAL_AUTH_SECRET is not configured.",
    };
  }
  if (secret.length < MIN_SECRET_LENGTH) {
    return {
      secret: "",
      configured: false,
      reason: `COMMERCIAL_AUTH_SECRET must be at least ${MIN_SECRET_LENGTH} characters.`,
    };
  }
  if (
    (razorpaySecret && secret === razorpaySecret) ||
    (quotationSecret && secret === quotationSecret)
  ) {
    return {
      secret: "",
      configured: false,
      reason:
        "COMMERCIAL_AUTH_SECRET must be distinct from payment and quotation signing secrets.",
    };
  }
  return { secret, configured: true };
}

export function getSecurityReadinessSummary(): {
  databaseConfigured: boolean;
  databaseMode: "postgres" | "sqlite" | "unconfigured";
  quotationSigningConfigured: boolean;
  commercialAuthConfigured: boolean;
  razorpayConfigured: boolean;
  razorpayWebhookConfigured: boolean;
  livePaymentReady: boolean;
  blockers: string[];
} {
  const db = getDatabaseConfig();
  const signing = getQuotationSigningSecrets();
  const auth = getCommercialAuthSecret();
  const rzpId = readCleanSecret("RAZORPAY_KEY_ID");
  const rzpSecret = readCleanSecret("RAZORPAY_KEY_SECRET");
  const rzpWebhook = readCleanSecret("RAZORPAY_WEBHOOK_SECRET");

  const blockers: string[] = [];
  if (db.mode === "unconfigured") {
    blockers.push("Durable transactional database (DATABASE_URL) is not configured.");
  }
  if (!signing.configured) {
    blockers.push(signing.reason || "Dedicated QUOTATION_SIGNING_SECRET is missing.");
  }
  if (!auth.configured) {
    blockers.push(auth.reason || "COMMERCIAL_AUTH_SECRET is missing.");
  }
  if (!rzpId || !rzpSecret) {
    blockers.push("Razorpay API credentials are not configured.");
  }
  if (!rzpWebhook) {
    blockers.push("RAZORPAY_WEBHOOK_SECRET is not configured.");
  }

  return {
    databaseConfigured: db.mode !== "unconfigured",
    databaseMode: db.mode,
    quotationSigningConfigured: signing.configured,
    commercialAuthConfigured: auth.configured,
    razorpayConfigured: Boolean(rzpId && rzpSecret),
    razorpayWebhookConfigured: Boolean(rzpWebhook),
    livePaymentReady: blockers.length === 0 && db.mode === "postgres",
    blockers,
  };
}
