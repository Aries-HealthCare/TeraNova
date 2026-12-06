-- ==============================================================================
-- TeraNova Infotech — Migration 001: Pricing, Quotation Lifecycle,
-- Payment Idempotency, Webhook Deduplication, Lead Durability & Audit Logging
-- Compatible with PostgreSQL 14+ (Production) & SQLite 3.35+ (Local/CI Test)
-- ==============================================================================

CREATE TABLE IF NOT EXISTS quotations (
  quote_id TEXT PRIMARY KEY,
  version INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL CHECK (status IN (
    'requested',
    'draft',
    'approved',
    'issued',
    'customer_accepted',
    'deposit_pending',
    'deposit_paid',
    'balance_pending',
    'fully_paid',
    'expired',
    'rejected',
    'cancelled',
    'superseded',
    'refunded'
  )),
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
);

CREATE INDEX IF NOT EXISTS idx_quotations_email ON quotations(customer_email);
CREATE INDEX IF NOT EXISTS idx_quotations_status ON quotations(status);

CREATE TABLE IF NOT EXISTS quotation_settlement_approvals (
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
);

CREATE INDEX IF NOT EXISTS idx_settlement_quote ON quotation_settlement_approvals(quote_id);

CREATE TABLE IF NOT EXISTS payment_obligations (
  obligation_id TEXT PRIMARY KEY,
  quote_id TEXT NOT NULL REFERENCES quotations(quote_id) ON DELETE RESTRICT,
  installment_type TEXT NOT NULL CHECK (installment_type IN (
    'deposit_50',
    'balance_50',
    'maintenance',
    'milestone'
  )),
  status TEXT NOT NULL CHECK (status IN (
    'pending',
    'order_created',
    'paid',
    'failed',
    'cancelled',
    'superseded',
    'refunded'
  )),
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
);

-- Database-level uniqueness preventing duplicate active obligations per quotation instalment
CREATE UNIQUE INDEX IF NOT EXISTS uq_active_obligation_per_installment
  ON payment_obligations(quote_id, installment_type)
  WHERE status NOT IN ('cancelled', 'superseded');

CREATE TABLE IF NOT EXISTS payment_transactions (
  transaction_id TEXT PRIMARY KEY,
  obligation_id TEXT NOT NULL REFERENCES payment_obligations(obligation_id) ON DELETE RESTRICT,
  quote_id TEXT NOT NULL REFERENCES quotations(quote_id) ON DELETE RESTRICT,
  gateway_provider TEXT NOT NULL DEFAULT 'razorpay',
  gateway_order_id TEXT NOT NULL,
  gateway_payment_id TEXT NOT NULL UNIQUE,
  gateway_status TEXT NOT NULL,
  captured_amount_minor BIGINT NOT NULL,
  currency TEXT NOT NULL,
  verification_source TEXT NOT NULL CHECK (verification_source IN (
    'verify_api',
    'webhook',
    'reconcile'
  )),
  verified_at TEXT NOT NULL,
  receipt_dispatched_at TEXT,
  raw_gateway_snapshot_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_payment_tx_order ON payment_transactions(gateway_order_id);
CREATE INDEX IF NOT EXISTS idx_payment_tx_quote ON payment_transactions(quote_id);

CREATE TABLE IF NOT EXISTS webhook_events (
  event_pk TEXT PRIMARY KEY,
  provider TEXT NOT NULL DEFAULT 'razorpay',
  gateway_event_id TEXT NOT NULL UNIQUE,
  event_type TEXT NOT NULL,
  payload_sha256 TEXT NOT NULL,
  processing_status TEXT NOT NULL CHECK (processing_status IN (
    'processing',
    'processed',
    'ignored',
    'failed'
  )),
  related_order_id TEXT,
  related_payment_id TEXT,
  error_message TEXT,
  received_at TEXT NOT NULL,
  processed_at TEXT
);

CREATE TABLE IF NOT EXISTS lead_submissions (
  lead_id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('contact', 'audit', 'partnership', 'payment_receipt')),
  dedupe_key TEXT NOT NULL UNIQUE,
  customer_email TEXT,
  country TEXT,
  payload_json TEXT NOT NULL,
  notification_status TEXT NOT NULL CHECK (notification_status IN (
    'pending',
    'delivered',
    'retrying',
    'failed_preserved'
  )),
  notification_attempts INTEGER NOT NULL DEFAULT 0,
  last_notification_error TEXT,
  delivered_channels TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS security_audit_logs (
  audit_id TEXT PRIMARY KEY,
  actor_id TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT NOT NULL,
  ip_hash TEXT NOT NULL,
  outcome TEXT NOT NULL CHECK (outcome IN ('allowed', 'denied', 'error')),
  detail_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_audit_resource ON security_audit_logs(resource_type, resource_id);
CREATE INDEX IF NOT EXISTS idx_audit_created ON security_audit_logs(created_at);
