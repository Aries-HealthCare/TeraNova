-- TeraNova Infotech — Free Personalised Homepage Demo & Client Conversion System
-- Migration: 002_free_demo_conversion_system.sql
-- Compatible with PostgreSQL 14+ (Production) and SQLite 3.45+ (Local/Test Automation)

CREATE TABLE IF NOT EXISTS demo_requests (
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
);

CREATE INDEX IF NOT EXISTS idx_demo_requests_status ON demo_requests(status);
CREATE INDEX IF NOT EXISTS idx_demo_requests_country ON demo_requests(country_code);
CREATE INDEX IF NOT EXISTS idx_demo_requests_industry ON demo_requests(industry);
CREATE INDEX IF NOT EXISTS idx_demo_requests_package ON demo_requests(selected_package_id);
CREATE INDEX IF NOT EXISTS idx_demo_requests_email ON demo_requests(customer_email);
CREATE INDEX IF NOT EXISTS idx_demo_requests_created ON demo_requests(created_at);

CREATE TABLE IF NOT EXISTS demo_assets (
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
);

CREATE INDEX IF NOT EXISTS idx_demo_assets_request ON demo_assets(request_id);

CREATE TABLE IF NOT EXISTS demo_versions (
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
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_demo_versions_request_num
  ON demo_versions(request_id, version_number);
CREATE INDEX IF NOT EXISTS idx_demo_versions_request ON demo_versions(request_id);

CREATE TABLE IF NOT EXISTS demo_feedback (
  feedback_id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES demo_requests(request_id) ON DELETE CASCADE,
  version_id TEXT NOT NULL REFERENCES demo_versions(version_id) ON DELETE CASCADE,
  action_type TEXT NOT NULL,
  feedback_json TEXT NOT NULL,
  attachment_asset_ids_json TEXT NOT NULL DEFAULT '[]',
  submitted_by_email TEXT NOT NULL,
  ip_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_demo_feedback_request ON demo_feedback(request_id);
CREATE INDEX IF NOT EXISTS idx_demo_feedback_version ON demo_feedback(version_id);

CREATE TABLE IF NOT EXISTS demo_status_history (
  history_id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES demo_requests(request_id) ON DELETE CASCADE,
  previous_status TEXT,
  new_status TEXT NOT NULL,
  actor_id TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  note TEXT,
  demo_version_id TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_demo_status_history_request ON demo_status_history(request_id);

CREATE TABLE IF NOT EXISTS demo_internal_notes (
  note_id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES demo_requests(request_id) ON DELETE CASCADE,
  author_id TEXT NOT NULL,
  author_email TEXT NOT NULL,
  note TEXT NOT NULL,
  follow_up_at TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_demo_internal_notes_request ON demo_internal_notes(request_id);

CREATE TABLE IF NOT EXISTS demo_notifications (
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
);

CREATE INDEX IF NOT EXISTS idx_demo_notifications_request ON demo_notifications(request_id);

CREATE TABLE IF NOT EXISTS demo_funnel_events (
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
);

CREATE INDEX IF NOT EXISTS idx_demo_funnel_event_name ON demo_funnel_events(event_name);
CREATE INDEX IF NOT EXISTS idx_demo_funnel_created ON demo_funnel_events(created_at);
