import fs from "fs";
import path from "path";
import { Pool, type PoolClient } from "pg";
import { getDatabaseConfig } from "@/lib/security-config.server";

export class PersistenceNotConfiguredError extends Error {
  readonly code = "PERSISTENCE_NOT_CONFIGURED";
  constructor(message?: string) {
    super(
      message ||
        "Durable transactional database persistence is not configured on this server."
    );
    this.name = "PersistenceNotConfiguredError";
  }
}

export class UniqueConstraintViolationError extends Error {
  readonly code = "UNIQUE_VIOLATION";
  constructor(message: string) {
    super(message);
    this.name = "UniqueConstraintViolationError";
  }
}

export interface SqlExecutor {
  query<T extends Record<string, unknown> = Record<string, unknown>>(
    sql: string,
    params?: unknown[]
  ): Promise<{ rows: T[]; rowCount: number }>;
}

const MIGRATION_STATEMENTS: string[] = [
  `CREATE TABLE IF NOT EXISTS quotations (
    quote_id TEXT PRIMARY KEY,
    version INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL,
    country_code TEXT NOT NULL,
    country_name TEXT NOT NULL,
    verified_billing_country TEXT NOT NULL,
    detected_geo_country TEXT,
    package_id TEXT NOT NULL,
    quoted_currency TEXT NOT NULL,
    currency_decimals INTEGER NOT NULL DEFAULT 2,
    list_amount_minor BIGINT NOT NULL,
    discount_tier TEXT NOT NULL DEFAULT 'none',
    discount_percent NUMERIC(5,2) NOT NULL DEFAULT 0,
    discount_amount_minor BIGINT NOT NULL DEFAULT 0,
    final_amount_minor BIGINT NOT NULL,
    minimum_profitable_floor_minor BIGINT NOT NULL,
    deposit_amount_minor BIGINT NOT NULL,
    balance_amount_minor BIGINT NOT NULL,
    tax_treatment TEXT NOT NULL,
    tax_mode TEXT NOT NULL,
    tax_included INTEGER NOT NULL DEFAULT 0,
    customer_tax_id TEXT,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    company TEXT,
    pricing_effective_date TEXT NOT NULL,
    terms_version TEXT NOT NULL DEFAULT '2026-12-v1',
    access_token_hash TEXT UNIQUE,
    access_revoked_at TEXT,
    approved_by TEXT,
    approved_role TEXT,
    approved_at TEXT,
    issued_at TEXT,
    expires_at TEXT NOT NULL,
    customer_accepted_at TEXT,
    customer_accepted_ip_hash TEXT,
    accepted_snapshot_json TEXT,
    superseded_by_quote_id TEXT,
    legacy_migrated INTEGER NOT NULL DEFAULT 0,
    created_by TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_quotations_email ON quotations(customer_email)`,
  `CREATE INDEX IF NOT EXISTS idx_quotations_status ON quotations(status)`,
  `CREATE TABLE IF NOT EXISTS quotation_settlement_approvals (
    approval_id TEXT PRIMARY KEY,
    quote_id TEXT NOT NULL REFERENCES quotations(quote_id) ON DELETE RESTRICT,
    quoted_currency TEXT NOT NULL,
    quoted_total_minor BIGINT NOT NULL,
    settlement_currency TEXT NOT NULL,
    settlement_currency_decimals INTEGER NOT NULL DEFAULT 2,
    approved_exchange_rate TEXT NOT NULL,
    conversion_fee_minor BIGINT NOT NULL DEFAULT 0,
    settlement_total_minor BIGINT NOT NULL,
    settlement_deposit_minor BIGINT NOT NULL,
    settlement_balance_minor BIGINT NOT NULL,
    conversion_timestamp TEXT NOT NULL,
    rate_source_note TEXT NOT NULL,
    approved_by TEXT NOT NULL,
    approved_role TEXT NOT NULL,
    customer_accepted_at TEXT,
    revoked_at TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_settlement_quote ON quotation_settlement_approvals(quote_id)`,
  `CREATE TABLE IF NOT EXISTS payment_obligations (
    obligation_id TEXT PRIMARY KEY,
    quote_id TEXT NOT NULL REFERENCES quotations(quote_id) ON DELETE RESTRICT,
    installment_type TEXT NOT NULL,
    status TEXT NOT NULL,
    presentment_currency TEXT NOT NULL,
    presentment_amount_minor BIGINT NOT NULL,
    settlement_currency TEXT NOT NULL,
    settlement_currency_decimals INTEGER NOT NULL DEFAULT 2,
    settlement_amount_minor BIGINT NOT NULL,
    settlement_approval_id TEXT REFERENCES quotation_settlement_approvals(approval_id),
    active_gateway_order_id TEXT UNIQUE,
    active_gateway_order_created_at TEXT,
    idempotency_key TEXT NOT NULL UNIQUE,
    paid_amount_minor BIGINT NOT NULL DEFAULT 0,
    paid_at TEXT,
    receipt_number TEXT UNIQUE,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_active_obligation_per_installment
    ON payment_obligations(quote_id, installment_type)
    WHERE status NOT IN ('cancelled', 'superseded')`,
  `CREATE TABLE IF NOT EXISTS payment_transactions (
    transaction_id TEXT PRIMARY KEY,
    obligation_id TEXT NOT NULL REFERENCES payment_obligations(obligation_id) ON DELETE RESTRICT,
    quote_id TEXT NOT NULL REFERENCES quotations(quote_id) ON DELETE RESTRICT,
    gateway_provider TEXT NOT NULL DEFAULT 'razorpay',
    gateway_order_id TEXT NOT NULL,
    gateway_payment_id TEXT NOT NULL UNIQUE,
    gateway_status TEXT NOT NULL,
    captured_amount_minor BIGINT NOT NULL,
    currency TEXT NOT NULL,
    verification_source TEXT NOT NULL,
    verified_at TEXT NOT NULL,
    receipt_dispatched_at TEXT,
    raw_gateway_snapshot_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_payment_tx_order ON payment_transactions(gateway_order_id)`,
  `CREATE INDEX IF NOT EXISTS idx_payment_tx_quote ON payment_transactions(quote_id)`,
  `CREATE TABLE IF NOT EXISTS webhook_events (
    event_pk TEXT PRIMARY KEY,
    provider TEXT NOT NULL DEFAULT 'razorpay',
    gateway_event_id TEXT NOT NULL UNIQUE,
    event_type TEXT NOT NULL,
    payload_sha256 TEXT NOT NULL,
    processing_status TEXT NOT NULL,
    related_order_id TEXT,
    related_payment_id TEXT,
    error_message TEXT,
    received_at TEXT NOT NULL,
    processed_at TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS lead_submissions (
    lead_id TEXT PRIMARY KEY,
    kind TEXT NOT NULL,
    dedupe_key TEXT NOT NULL UNIQUE,
    customer_email TEXT,
    country TEXT,
    payload_json TEXT NOT NULL,
    notification_status TEXT NOT NULL,
    notification_attempts INTEGER NOT NULL DEFAULT 0,
    last_notification_error TEXT,
    delivered_channels TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS security_audit_logs (
    audit_id TEXT PRIMARY KEY,
    actor_id TEXT NOT NULL,
    actor_role TEXT NOT NULL,
    action TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    resource_id TEXT NOT NULL,
    ip_hash TEXT NOT NULL,
    outcome TEXT NOT NULL,
    detail_json TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_audit_resource ON security_audit_logs(resource_type, resource_id)`,
  `CREATE INDEX IF NOT EXISTS idx_audit_created ON security_audit_logs(created_at)`,
  // Migration 002 — Free Personalised Homepage Demo & Client Conversion System
  `CREATE TABLE IF NOT EXISTS demo_requests (
    request_id TEXT PRIMARY KEY,
    status TEXT NOT NULL,
    selected_package_id TEXT NOT NULL,
    country_code TEXT NOT NULL,
    country_name TEXT NOT NULL,
    currency_code TEXT NOT NULL,
    regional_starting_price_minor BIGINT NOT NULL DEFAULT 0,
    pricing_snapshot_json TEXT NOT NULL,
    customer_name TEXT NOT NULL DEFAULT '',
    customer_email TEXT NOT NULL DEFAULT '',
    phone TEXT,
    whatsapp TEXT,
    company_name TEXT NOT NULL DEFAULT '',
    industry TEXT NOT NULL DEFAULT '',
    priority TEXT NOT NULL DEFAULT 'normal',
    assigned_to TEXT,
    brief_json TEXT NOT NULL,
    attribution_json TEXT NOT NULL DEFAULT '{}',
    consent_json TEXT NOT NULL DEFAULT '{}',
    dedupe_key TEXT UNIQUE,
    draft_token_hash TEXT UNIQUE,
    tracking_token_hash TEXT UNIQUE,
    linked_quote_id TEXT,
    linked_payment_ref TEXT,
    approved_demo_version_id TEXT,
    demo_cost_estimate_minor BIGINT NOT NULL DEFAULT 0,
    follow_up_at TEXT,
    submitted_at TEXT,
    qualified_at TEXT,
    demo_ready_at TEXT,
    approved_at TEXT,
    converted_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_demo_requests_status ON demo_requests(status)`,
  `CREATE INDEX IF NOT EXISTS idx_demo_requests_country ON demo_requests(country_code)`,
  `CREATE INDEX IF NOT EXISTS idx_demo_requests_industry ON demo_requests(industry)`,
  `CREATE INDEX IF NOT EXISTS idx_demo_requests_package ON demo_requests(selected_package_id)`,
  `CREATE INDEX IF NOT EXISTS idx_demo_requests_email ON demo_requests(customer_email)`,
  `CREATE INDEX IF NOT EXISTS idx_demo_requests_created ON demo_requests(created_at)`,
  `CREATE TABLE IF NOT EXISTS demo_assets (
    asset_id TEXT PRIMARY KEY,
    request_id TEXT NOT NULL REFERENCES demo_requests(request_id) ON DELETE CASCADE,
    category TEXT NOT NULL,
    original_filename TEXT NOT NULL,
    sanitized_filename TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes BIGINT NOT NULL,
    sha256 TEXT NOT NULL,
    storage_provider TEXT NOT NULL,
    storage_key TEXT NOT NULL,
    scan_status TEXT NOT NULL DEFAULT 'clean',
    scan_notes TEXT,
    uploaded_by TEXT NOT NULL DEFAULT 'customer',
    ownership_confirmed INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    deleted_at TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_demo_assets_request ON demo_assets(request_id)`,
  `CREATE TABLE IF NOT EXISTS demo_versions (
    version_id TEXT PRIMARY KEY,
    request_id TEXT NOT NULL REFERENCES demo_requests(request_id) ON DELETE CASCADE,
    version_number INTEGER NOT NULL,
    title TEXT NOT NULL,
    preview_url TEXT NOT NULL,
    design_explanation TEXT NOT NULL,
    highlights_json TEXT NOT NULL DEFAULT '[]',
    desktop_screenshot_asset_id TEXT,
    mobile_screenshot_asset_id TEXT,
    review_instructions TEXT,
    review_token_hash TEXT NOT NULL UNIQUE,
    expires_at TEXT NOT NULL,
    revoked_at TEXT,
    shared_at TEXT,
    first_viewed_at TEXT,
    last_viewed_at TEXT,
    view_count INTEGER NOT NULL DEFAULT 0,
    approved_at TEXT,
    created_by TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS uq_demo_versions_request_num ON demo_versions(request_id, version_number)`,
  `CREATE INDEX IF NOT EXISTS idx_demo_versions_request ON demo_versions(request_id)`,
  `CREATE TABLE IF NOT EXISTS demo_feedback (
    feedback_id TEXT PRIMARY KEY,
    request_id TEXT NOT NULL REFERENCES demo_requests(request_id) ON DELETE CASCADE,
    version_id TEXT NOT NULL REFERENCES demo_versions(version_id) ON DELETE CASCADE,
    action_type TEXT NOT NULL,
    feedback_json TEXT NOT NULL,
    attachment_asset_ids_json TEXT NOT NULL DEFAULT '[]',
    submitted_by_email TEXT NOT NULL,
    ip_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_demo_feedback_request ON demo_feedback(request_id)`,
  `CREATE INDEX IF NOT EXISTS idx_demo_feedback_version ON demo_feedback(version_id)`,
  `CREATE TABLE IF NOT EXISTS demo_status_history (
    history_id TEXT PRIMARY KEY,
    request_id TEXT NOT NULL REFERENCES demo_requests(request_id) ON DELETE CASCADE,
    previous_status TEXT,
    new_status TEXT NOT NULL,
    actor_id TEXT NOT NULL,
    actor_role TEXT NOT NULL,
    note TEXT,
    demo_version_id TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_demo_status_history_request ON demo_status_history(request_id)`,
  `CREATE TABLE IF NOT EXISTS demo_internal_notes (
    note_id TEXT PRIMARY KEY,
    request_id TEXT NOT NULL REFERENCES demo_requests(request_id) ON DELETE CASCADE,
    author_id TEXT NOT NULL,
    author_email TEXT NOT NULL,
    note TEXT NOT NULL,
    follow_up_at TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_demo_internal_notes_request ON demo_internal_notes(request_id)`,
  `CREATE TABLE IF NOT EXISTS demo_notifications (
    notification_id TEXT PRIMARY KEY,
    request_id TEXT NOT NULL REFERENCES demo_requests(request_id) ON DELETE CASCADE,
    event_type TEXT NOT NULL,
    recipient_email TEXT NOT NULL,
    subject TEXT NOT NULL,
    dedupe_key TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL,
    attempts INTEGER NOT NULL DEFAULT 0,
    last_error TEXT,
    channel TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_demo_notifications_request ON demo_notifications(request_id)`,
  `CREATE TABLE IF NOT EXISTS demo_funnel_events (
    event_id TEXT PRIMARY KEY,
    session_key TEXT NOT NULL,
    event_name TEXT NOT NULL,
    step_number INTEGER,
    package_id TEXT,
    country_code TEXT,
    industry TEXT,
    landing_page TEXT,
    referrer TEXT,
    utm_source TEXT,
    utm_medium TEXT,
    utm_campaign TEXT,
    request_id TEXT,
    created_at TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_demo_funnel_event_name ON demo_funnel_events(event_name)`,
  `CREATE INDEX IF NOT EXISTS idx_demo_funnel_created ON demo_funnel_events(created_at)`,
];

// Minimal structural typing for Node's built-in node:sqlite DatabaseSync
interface NodeSqliteStatement {
  all: (...params: unknown[]) => Record<string, unknown>[];
  run: (...params: unknown[]) => { changes: number | bigint };
}

interface NodeSqliteDatabase {
  exec: (sql: string) => void;
  prepare: (sql: string) => NodeSqliteStatement;
  close: () => void;
}

let pgPool: Pool | null = null;
let pgInitializedUrl: string | null = null;
let sqliteDb: NodeSqliteDatabase | null = null;
let sqlitePathLoaded: string | null = null;
let sqliteTxQueue: Promise<unknown> = Promise.resolve();

function isUniqueError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const e = err as { code?: string; errcode?: number; message?: string };
  if (e.code === "23505") return true; // PostgreSQL unique_violation
  if (e.errcode === 2067 || e.errcode === 1555) return true; // SQLite UNIQUE/PK
  if (typeof e.message === "string" && /UNIQUE constraint failed|duplicate key value violates unique constraint/i.test(e.message)) {
    return true;
  }
  return false;
}

/**
 * Translates PostgreSQL `$1, $2` placeholders to SQLite `?` (expanding repeated refs)
 * and removes `FOR UPDATE` clauses that SQLite handles at the BEGIN IMMEDIATE transaction level.
 */
function translatePgToSqlite(
  sql: string,
  params: unknown[] = []
): { sql: string; params: unknown[] } {
  const expandedParams: unknown[] = [];
  const cleanedSql = sql
    .replace(/\bFOR\s+UPDATE\b/gi, "")
    .replace(/\$(\d+)/g, (_, idxStr: string) => {
      const idx = Number(idxStr) - 1;
      expandedParams.push(params[idx] ?? null);
      return "?";
    });
  return { sql: cleanedSql, params: expandedParams };
}

async function getPgPool(connectionString: string): Promise<Pool> {
  if (!pgPool || pgInitializedUrl !== connectionString) {
    if (pgPool) {
      await pgPool.end().catch(() => undefined);
    }
    pgPool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 15_000,
      connectionTimeoutMillis: 8_000,
    });
    const client = await pgPool.connect();
    try {
      for (const stmt of MIGRATION_STATEMENTS) {
        await client.query(stmt);
      }
    } finally {
      client.release();
    }
    pgInitializedUrl = connectionString;
  }
  return pgPool;
}

async function getSqliteDb(dbPath: string): Promise<NodeSqliteDatabase> {
  const resolved = path.isAbsolute(dbPath)
    ? dbPath
    : path.resolve(/*turbopackIgnore: true*/ process.cwd(), dbPath);

  if (!sqliteDb || sqlitePathLoaded !== resolved) {
    if (sqliteDb) {
      try {
        sqliteDb.close();
      } catch {
        // ignore close errors
      }
    }
    fs.mkdirSync(path.dirname(resolved), { recursive: true });
    // Dynamic import of Node built-in node:sqlite (used strictly in non-Vercel test/local environments)
    const sqliteModule = (await import("node:sqlite")) as unknown as {
      DatabaseSync: new (filename: string) => NodeSqliteDatabase;
    };
    const db = new sqliteModule.DatabaseSync(resolved);
    db.exec("PRAGMA journal_mode = WAL;");
    db.exec("PRAGMA busy_timeout = 8000;");
    db.exec("PRAGMA foreign_keys = ON;");
    for (const stmt of MIGRATION_STATEMENTS) {
      db.exec(stmt);
    }
    sqliteDb = db;
    sqlitePathLoaded = resolved;
  }

  return sqliteDb;
}

function createSqliteExecutor(db: NodeSqliteDatabase): SqlExecutor {
  return {
    async query<T extends Record<string, unknown>>(
      sql: string,
      params: unknown[] = []
    ): Promise<{ rows: T[]; rowCount: number }> {
      const translated = translatePgToSqlite(sql, params);
      const trimmed = translated.sql.trim().toUpperCase();
      try {
        const stmt = db.prepare(translated.sql);
        if (
          trimmed.startsWith("SELECT") ||
          trimmed.includes(" RETURNING ")
        ) {
          const rows = stmt.all(...translated.params) as T[];
          return { rows, rowCount: rows.length };
        }
        const info = stmt.run(...translated.params);
        return { rows: [], rowCount: Number(info.changes ?? 0) };
      } catch (err) {
        if (isUniqueError(err)) {
          throw new UniqueConstraintViolationError(
            err instanceof Error ? err.message : "Unique constraint violation"
          );
        }
        throw err;
      }
    },
  };
}

function createPgExecutor(client: Pool | PoolClient): SqlExecutor {
  return {
    async query<T extends Record<string, unknown>>(
      sql: string,
      params: unknown[] = []
    ): Promise<{ rows: T[]; rowCount: number }> {
      try {
        const res = await client.query<T>(sql, params);
        return { rows: res.rows, rowCount: res.rowCount ?? res.rows.length };
      } catch (err) {
        if (isUniqueError(err)) {
          throw new UniqueConstraintViolationError(
            err instanceof Error ? err.message : "Unique constraint violation"
          );
        }
        throw err;
      }
    },
  };
}

/**
 * Executes a single query against the durable transactional database.
 * Fails closed with PersistenceNotConfiguredError if no database is configured.
 */
export async function dbQuery<T extends Record<string, unknown> = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<{ rows: T[]; rowCount: number }> {
  const cfg = getDatabaseConfig();
  if (cfg.mode === "unconfigured") {
    throw new PersistenceNotConfiguredError();
  }

  if (cfg.mode === "postgres" && cfg.connectionString) {
    const pool = await getPgPool(cfg.connectionString);
    return createPgExecutor(pool).query<T>(sql, params);
  }

  if (cfg.mode === "sqlite" && cfg.sqlitePath) {
    const db = await getSqliteDb(cfg.sqlitePath);
    return createSqliteExecutor(db).query<T>(sql, params);
  }

  throw new PersistenceNotConfiguredError();
}

/**
 * Runs an atomic ACID database transaction (`BEGIN ... COMMIT / ROLLBACK`).
 * In PostgreSQL uses row-level locking (`FOR UPDATE`); in SQLite uses `BEGIN IMMEDIATE`
 * which serializes concurrent writers cleanly across multiple Node processes.
 */
export async function withTransaction<T>(
  fn: (tx: SqlExecutor) => Promise<T>
): Promise<T> {
  const cfg = getDatabaseConfig();
  if (cfg.mode === "unconfigured") {
    throw new PersistenceNotConfiguredError();
  }

  if (cfg.mode === "postgres" && cfg.connectionString) {
    const pool = await getPgPool(cfg.connectionString);
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const result = await fn(createPgExecutor(client));
      await client.query("COMMIT");
      return result;
    } catch (err) {
      await client.query("ROLLBACK").catch(() => undefined);
      throw err;
    } finally {
      client.release();
    }
  }

  if (cfg.mode === "sqlite" && cfg.sqlitePath) {
    const db = await getSqliteDb(cfg.sqlitePath);
    const runSerialized = async (): Promise<T> => {
      const maxAttempts = 12;
      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        try {
          db.exec("BEGIN IMMEDIATE;");
          try {
            const result = await fn(createSqliteExecutor(db));
            db.exec("COMMIT;");
            return result;
          } catch (innerErr) {
            try {
              db.exec("ROLLBACK;");
            } catch {
              // ignore rollback errors
            }
            throw innerErr;
          }
        } catch (err) {
          const msg = err instanceof Error ? err.message : "";
          if (
            /database is locked|SQLITE_BUSY/i.test(msg) &&
            attempt < maxAttempts - 1
          ) {
            await new Promise((r) => setTimeout(r, 25 + attempt * 20));
            continue;
          }
          throw err;
        }
      }
      throw new Error("Could not acquire SQLite write transaction lock.");
    };

    const next = sqliteTxQueue.then(runSerialized, runSerialized);
    sqliteTxQueue = next.catch(() => undefined);
    return next;
  }

  throw new PersistenceNotConfiguredError();
}

export async function closePersistenceForTests(): Promise<void> {
  if (sqliteDb) {
    try {
      sqliteDb.close();
    } catch {
      // ignore
    }
    sqliteDb = null;
    sqlitePathLoaded = null;
  }
  if (pgPool) {
    await pgPool.end().catch(() => undefined);
    pgPool = null;
    pgInitializedUrl = null;
  }
}
