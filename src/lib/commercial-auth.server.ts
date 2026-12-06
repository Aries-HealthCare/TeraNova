import crypto from "crypto";
import { getCommercialAuthSecret } from "@/lib/security-config.server";
import { dbQuery } from "@/lib/persistence.server";

export type CommercialRole = "sales_ops" | "commercial_manager" | "founder";

export type CommercialPermission =
  | "quotation:create_draft"
  | "quotation:discount_5"
  | "quotation:discount_10"
  | "quotation:discount_15"
  | "quotation:approve"
  | "quotation:issue"
  | "quotation:custom_price"
  | "quotation:alt_settlement"
  | "quotation:extend_30d"
  | "quotation:extend_90d"
  | "quotation:revoke"
  | "quotation:cancel"
  | "audit:read"
  | "demo:read"
  | "demo:manage"
  | "demo:qualify"
  | "demo:attach_preview"
  | "demo:convert_quote";

const ROLE_PERMISSIONS: Record<CommercialRole, Set<CommercialPermission>> = {
  sales_ops: new Set<CommercialPermission>([
    "quotation:create_draft",
    "quotation:discount_5",
    "demo:read",
    "demo:manage",
  ]),
  commercial_manager: new Set<CommercialPermission>([
    "quotation:create_draft",
    "quotation:discount_5",
    "quotation:discount_10",
    "quotation:approve",
    "quotation:issue",
    "quotation:alt_settlement",
    "quotation:extend_30d",
    "demo:read",
    "demo:manage",
    "demo:qualify",
    "demo:attach_preview",
    "demo:convert_quote",
  ]),
  founder: new Set<CommercialPermission>([
    "quotation:create_draft",
    "quotation:discount_5",
    "quotation:discount_10",
    "quotation:discount_15",
    "quotation:approve",
    "quotation:issue",
    "quotation:custom_price",
    "quotation:alt_settlement",
    "quotation:extend_30d",
    "quotation:extend_90d",
    "quotation:revoke",
    "quotation:cancel",
    "audit:read",
    "demo:read",
    "demo:manage",
    "demo:qualify",
    "demo:attach_preview",
    "demo:convert_quote",
  ]),
};

export interface CommercialActor {
  userId: string;
  email: string;
  role: CommercialRole;
  sessionId: string;
  expiresAt: number;
}

interface ConfiguredCommercialUser {
  userId: string;
  email: string;
  role: CommercialRole;
  /** Format: scrypt:<saltHex>:<derivedKeyHex> */
  passwordHash: string;
}

export const COMMERCIAL_SESSION_COOKIE = "tn_commercial_session";

export function hasPermission(
  role: CommercialRole,
  permission: CommercialPermission
): boolean {
  return ROLE_PERMISSIONS[role]?.has(permission) ?? false;
}

export function hashIpForAudit(ip: string): string {
  const salt = process.env.COMMERCIAL_AUTH_SECRET?.trim() || "teranova-audit-salt";
  return crypto
    .createHmac("sha256", salt)
    .update(ip.trim() || "unknown")
    .digest("hex")
    .slice(0, 24);
}

/**
 * Creates a scrypt password hash string suitable for COMMERCIAL_USERS_JSON.
 */
export function hashCommercialPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const key = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${key}`;
}

export function verifyCommercialPassword(
  password: string,
  storedHash: string
): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function getConfiguredCommercialUsers(): ConfiguredCommercialUser[] {
  const raw = process.env.COMMERCIAL_USERS_JSON?.trim();
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((entry): entry is ConfiguredCommercialUser => {
      if (!entry || typeof entry !== "object") return false;
      const u = entry as Partial<ConfiguredCommercialUser>;
      return Boolean(
        typeof u.userId === "string" &&
          typeof u.email === "string" &&
          typeof u.passwordHash === "string" &&
          (u.role === "sales_ops" ||
            u.role === "commercial_manager" ||
            u.role === "founder")
      );
    });
  } catch {
    return [];
  }
}

/**
 * Authenticates a commercial user against server-side scrypt credentials and issues
 * a signed, short-lived RBAC session token (fail-closed if auth is not configured).
 */
export function authenticateCommercialCredentials(input: {
  email: string;
  password: string;
}):
  | { ok: true; actor: CommercialActor; token: string }
  | { ok: false; status: 401 | 503; code: string; error: string } {
  const authCfg = getCommercialAuthSecret();
  if (!authCfg.configured) {
    return {
      ok: false,
      status: 503,
      code: "AUTH_NOT_CONFIGURED",
      error: "Commercial authentication is currently unavailable.",
    };
  }

  const users = getConfiguredCommercialUsers();
  if (users.length === 0) {
    return {
      ok: false,
      status: 503,
      code: "AUTH_NOT_CONFIGURED",
      error: "Commercial authentication is currently unavailable.",
    };
  }

  const normalizedEmail = input.email.trim().toLowerCase();
  const user = users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!user || !verifyCommercialPassword(input.password, user.passwordHash)) {
    return {
      ok: false,
      status: 401,
      code: "INVALID_CREDENTIALS",
      error: "Authentication failed.",
    };
  }

  const tokenResult = signCommercialSessionToken({
    userId: user.userId,
    email: user.email.toLowerCase(),
    role: user.role,
  });

  if (!tokenResult.ok) {
    return {
      ok: false,
      status: 503,
      code: "AUTH_NOT_CONFIGURED",
      error: "Commercial authentication is currently unavailable.",
    };
  }

  return { ok: true, actor: tokenResult.actor, token: tokenResult.token };
}

export function signCommercialSessionToken(
  input: {
    userId: string;
    email: string;
    role: CommercialRole;
    ttlSeconds?: number;
  }
):
  | { ok: true; actor: CommercialActor; token: string }
  | { ok: false; error: string } {
  const authCfg = getCommercialAuthSecret();
  if (!authCfg.configured) {
    return { ok: false, error: "Commercial auth secret is not configured." };
  }

  const ttlSeconds = Math.min(28_800, Math.max(300, input.ttlSeconds ?? 14_400)); // max 8h
  const actor: CommercialActor = {
    userId: input.userId,
    email: input.email.toLowerCase(),
    role: input.role,
    sessionId: `sess_${crypto.randomBytes(12).toString("hex")}`,
    expiresAt: Date.now() + ttlSeconds * 1000,
  };

  const payload = Buffer.from(JSON.stringify(actor), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", authCfg.secret)
    .update(`commercial-session:${payload}`)
    .digest("base64url");

  return { ok: true, actor, token: `${payload}.${sig}` };
}

export function verifyCommercialSessionToken(
  token: string
):
  | { ok: true; actor: CommercialActor }
  | { ok: false; status: 401 | 503; code: string; error: string } {
  const authCfg = getCommercialAuthSecret();
  if (!authCfg.configured) {
    return {
      ok: false,
      status: 503,
      code: "AUTH_NOT_CONFIGURED",
      error: "Commercial authorization is unavailable.",
    };
  }

  const parts = token.trim().split(".");
  if (parts.length !== 2) {
    return {
      ok: false,
      status: 401,
      code: "INVALID_TOKEN",
      error: "Authorization required.",
    };
  }

  const [payload, providedSig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", authCfg.secret)
    .update(`commercial-session:${payload}`)
    .digest("base64url");

  const expectedBuf = Buffer.from(expectedSig, "utf8");
  const providedBuf = Buffer.from(providedSig, "utf8");
  if (
    expectedBuf.length !== providedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, providedBuf)
  ) {
    return {
      ok: false,
      status: 401,
      code: "INVALID_TOKEN",
      error: "Authorization required.",
    };
  }

  try {
    const actor = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as CommercialActor;

    if (
      !actor.userId ||
      !actor.email ||
      !(
        actor.role === "sales_ops" ||
        actor.role === "commercial_manager" ||
        actor.role === "founder"
      ) ||
      typeof actor.expiresAt !== "number"
    ) {
      return {
        ok: false,
        status: 401,
        code: "INVALID_TOKEN",
        error: "Authorization required.",
      };
    }

    if (Date.now() > actor.expiresAt) {
      return {
        ok: false,
        status: 401,
        code: "SESSION_EXPIRED",
        error: "Commercial session has expired.",
      };
    }

    return { ok: true, actor };
  } catch {
    return {
      ok: false,
      status: 401,
      code: "INVALID_TOKEN",
      error: "Authorization required.",
    };
  }
}

function extractBearerOrCookieToken(request: Request): string | null {
  const authHeader = request.headers.get("authorization")?.trim();
  if (authHeader && /^Bearer\s+/i.test(authHeader)) {
    return authHeader.replace(/^Bearer\s+/i, "").trim();
  }

  const cookieHeader = request.headers.get("cookie") || "";
  for (const part of cookieHeader.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === COMMERCIAL_SESSION_COOKIE) {
      return decodeURIComponent(rest.join("="));
    }
  }
  return null;
}

/**
 * Fail-closed RBAC gate for every privileged commercial quotation operation.
 * Always rejects unauthenticated, unconfigured, or insufficient-role callers.
 */
export function requireCommercialAuthorization(
  request: Request,
  requiredPermissions: CommercialPermission[]
):
  | { ok: true; actor: CommercialActor }
  | { ok: false; status: 401 | 403 | 503; code: string; error: string } {
  const authCfg = getCommercialAuthSecret();
  if (!authCfg.configured) {
    // Fail closed — never reveal which env var is missing
    return {
      ok: false,
      status: 503,
      code: "AUTHORIZATION_UNAVAILABLE",
      error: "Privileged commercial operations are currently disabled.",
    };
  }

  const token = extractBearerOrCookieToken(request);
  if (!token) {
    return {
      ok: false,
      status: 401,
      code: "AUTHENTICATION_REQUIRED",
      error: "Commercial authentication is required for this operation.",
    };
  }

  const verified = verifyCommercialSessionToken(token);
  if (!verified.ok) {
    return verified;
  }

  for (const perm of requiredPermissions) {
    if (!hasPermission(verified.actor.role, perm)) {
      return {
        ok: false,
        status: 403,
        code: "INSUFFICIENT_ROLE",
        error: "Your commercial role is not authorized to perform this action.",
      };
    }
  }

  return { ok: true, actor: verified.actor };
}

/**
 * Best-effort immutable security audit log writer (fails silently only when DB itself is unconfigured
 * so fail-closed auth denials still return 401/403/503 cleanly).
 */
export async function recordSecurityAuditLog(entry: {
  actorId: string;
  actorRole: string;
  action: string;
  resourceType: string;
  resourceId: string;
  ip: string;
  outcome: "allowed" | "denied" | "error";
  detail?: Record<string, unknown>;
}): Promise<void> {
  try {
    await dbQuery(
      `INSERT INTO security_audit_logs (
        audit_id, actor_id, actor_role, action, resource_type, resource_id,
        ip_hash, outcome, detail_json, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        `aud_${crypto.randomBytes(10).toString("hex")}`,
        entry.actorId,
        entry.actorRole,
        entry.action,
        entry.resourceType,
        entry.resourceId,
        hashIpForAudit(entry.ip),
        entry.outcome,
        JSON.stringify(entry.detail ?? {}),
        new Date().toISOString(),
      ]
    );
  } catch {
    // Never leak DB failure details during security audit logging
  }
}
