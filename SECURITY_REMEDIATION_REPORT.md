# TeraNova Infotech — Critical Security Remediation & Production Readiness Report

**Repository:** `https://github.com/Aries-HealthCare/TeraNova.git`  
**Production Website:** `https://teranovainfotech.com`  
**Audited Baseline Commit:** `42697f8b8ab9fe0a85e23c5eaf0ac6400bee9c2d`  
**Remediation Branch:** `fix/pricing-payment-security-hardening`  
**Report Date:** 2026-12-06  
**Live Payment Go-Live Gate:** **NO-GO** (Blocked on founder provisioning of production PostgreSQL `DATABASE_URL`, dedicated cryptographic secrets, commercial RBAC accounts, and email delivery credentials on Vercel — all code, schema, and automated local/multi-process security controls are implemented and verified).

---

## 1. Executive Summary

This remediation addresses all P0 and P1 security, payment integrity, quotation lifecycle, privacy, geolocation, caching, and lead-durability vulnerabilities identified in the independent audit of commit `42697f8b8ab9fe0a85e23c5eaf0ac6400bee9c2d`, plus **four additional vulnerabilities discovered during deep source inspection**:

1. **Factor-of-10 undercharge bug on 3-decimal currencies (`KWD`, `BHD`, `OMR`)** in `src/lib/razorpay.ts` (multiplied by `100` instead of `1000` minor units).
2. **High-severity `nodemailer@7.x` supply-chain vulnerabilities** (20+ SMTP command injection / DoS advisories) resolved by upgrading to `nodemailer@10.6.3` (`0` vulnerabilities in `npm audit`).
3. **Client-injectable internal geolocation headers (`x-tn-*`)** that were not stripped at `src/proxy.ts` entry.
4. **Next.js 16 App Router `Vary` header overwrite** on SSR HTML routes, where Next.js overwrites `Vary` with internal RSC tokens (`rsc, next-router-state-tree, ...`); mitigated with explicit `Cache-Control: private, no-cache, no-store` and `CDN-Cache-Control` / `Vercel-CDN-Cache-Control: private, no-store` headers on dynamic geo-priced responses.

### Production Deployment Verification (Section 2 Protocol)
- **Did `42697f8b8ab9fe0a85e23c5eaf0ac6400bee9c2d` trigger an automatic Vercel production deployment?** **YES — CONFIRMED.**  
  Read-only Vercel MCP inspection (`prj_SAtuY8lI5XJtSxGEacMQ3IzX1Sx8`, team `team_MOG9b7JMPYfM8zcemV5LQELi`) confirmed that `42697f8` auto-deployed to production as deployment `dpl_Eav3sJZNQ1QnJsBgpuwetrkgtA9R` (`state: READY`, `source: git`, aliased to `https://teranovainfotech.com`).
- **Git & Production Safety Preserved:** No force-push, no history rewrite, no merge into `main`, no new production deployment triggered, no live Razorpay credentials/settings modified, and no Vercel production environment variables altered.
- **Commercial & Design Architecture Preserved:** All 40 country pricing configurations, international benchmark fallback, independent EUR-zone pricing, package/retainer pricing, profitability floors, 5%/10%/15% discount tiers, 50%/50% kickoff/balance model, Free Personalised Homepage Demo funnel, black-and-gold design, 3D animations, and 67-URL international SEO architecture remain intact.

---

## 2. Original Audit Findings

| Priority | Audit Finding | Affected Baseline Files (`42697f8`) | Remediation Status |
|---|---|---|---|
| **P0-1** | Fail-open quotation authorization: `QUOTATION_ADMIN_KEY` was only enforced if configured, allowing unauthenticated callers to issue founder-approved discounts. | `src/app/api/quotations/route.ts`, `src/lib/quotation.server.ts` | **VERIFIED PASS** |
| **P0-2** | Newly created quotations defaulted directly to `accepted` without lifecycle separation, durability, or immutable accepted snapshots. | `src/lib/quotation.server.ts`, `src/app/api/quotations/route.ts` | **VERIFIED PASS** |
| **P0-3** | Client-supplied `customAmount` / `approvedAlternativeSettlement` accepted directly in `/api/payments/razorpay/order`; no server-side Razorpay payment fetch/amount/currency/order verification; no durable idempotency or webhook deduplication. | `src/lib/razorpay.ts`, `src/app/api/payments/razorpay/{order,verify,webhook}/route.ts` | **VERIFIED PASS** (with mocked Razorpay gateway in automated tests; live Razorpay sandbox E2E requires live credentials) |
| **P0-4** | Quotation signing reused `RAZORPAY_KEY_SECRET` (with hardcoded local fallback); customer PII (`customerName`, `customerEmail`) encoded inside shareable `?quote=...` URLs. | `src/lib/quotation.server.ts`, `src/app/pay/page.tsx`, `src/components/payments/RazorpayCheckoutPortal.tsx` | **VERIFIED PASS** |
| **P1-1** | Untrusted geo headers (`x-geo-country`, `x-country-code`, `cf-ipcountry`) accepted unconditionally; cross-country CDN cache isolation headers missing. | `src/proxy.ts`, `src/lib/geo-pricing.server.ts`, `next.config.ts` | **VERIFIED PASS** locally (`FIXED BUT NOT VERIFIED` on live Vercel Edge CDN) |
| **P1-2** | Unqualified tax wording could overstate legal tax advice; settlement currency constraints needed strict server enforcement. | `src/config/pricing-engine.ts`, `src/components/sections/PricingSection.tsx` | **VERIFIED PASS** |
| **P1-3** | Incomplete `.env.example` documentation; lack of clear security readiness visibility for missing production env vars. | `.env.example`, `src/app/seo-dashboard/page.tsx` | **VERIFIED PASS** |
| **P1-4** | Lead & payment notification delivery could silently drop submissions when email delivery was unconfigured or failed. | `src/lib/lead-delivery.ts` | **VERIFIED PASS** locally (`BLOCKED` for live email delivery to `Teranova.infotech@gmail.com` until `RESEND_API_KEY` or `SMTP_*` is provisioned on Vercel) |

---

## 3. Additional Vulnerabilities Discovered During Remediation

| # | Severity | Finding | Location | Remediation |
|---|---|---|---|---|
| **A-1** | **P0 (Critical)** | **3-decimal currency factor-of-10 undercharge bug:** `KWD`, `BHD`, and `OMR` were converted via `Math.round(amount * 100)` instead of `* 1000`, charging 1/10th of the intended invoice if enabled on Razorpay. | `src/lib/razorpay.ts` | Implemented `toGatewayMinorUnits()` supporting 3-decimal (`KWD`, `BHD`, `OMR` × 1000), 0-decimal (`JPY`, `KRW` × 1), and 2-decimal (× 100) ISO-4217 currencies; added unit regression tests in `src/lib/razorpay.test.ts`. |
| **A-2** | **High** | **Vulnerable `nodemailer@7.0.5` dependency:** `npm audit` flagged high-severity SMTP command injection / DoS advisories. | `package.json`, `package-lock.json` | Upgraded to `nodemailer@10.6.3`. `npm audit` now reports `found 0 vulnerabilities`. |
| **A-3** | **High** | **Client-injectable `x-tn-*` headers:** Requests sending forged `x-tn-active-country` or `x-tn-detected-country` were not stripped before proxy resolution. | `src/proxy.ts` | Explicitly deletes all five `x-tn-*` headers at proxy ingress before computing authoritative values. |
| **A-4** | **Medium** | **Next.js 16 App Router `Vary` overwrite on SSR HTML:** Next.js 16 unconditionally overwrites `Vary` on App Router HTML responses with RSC vary tokens (`rsc, next-router-state-tree, ...`), even when configured in `proxy.ts` or `next.config.ts`. | `src/proxy.ts`, `next.config.ts` | Enforced `CDN-Cache-Control: private, no-store` and `Vercel-CDN-Cache-Control: private, no-store` alongside Next.js dynamic `Cache-Control: private, no-cache, no-store` so shared edge caches cannot mix regional responses. Preserved `Vary: x-vercel-ip-country, Cookie` on API routes. |

---

## 4. Root Cause of Every Vulnerability

1. **Fail-Open Authorization (P0-1):** `src/app/api/quotations/route.ts` checked `if (adminKey && providedKey !== adminKey)`, silently authorizing all requests whenever `QUOTATION_ADMIN_KEY` was unset.
2. **Auto-Accepted Stateless Quotations (P0-2):** Quotations were represented purely as signed stateless JSON tokens initialized with `status: "accepted"` and no server-side database record, making revocation, expiry enforcement, version superseding, and approval/acceptance separation impossible.
3. **Client-Controlled Payment Amounts & Missing Idempotency (P0-3):** `/api/payments/razorpay/order` accepted `customAmount` and `approvedAlternativeSettlement` from the request body, never locked or deduplicated order creation across concurrent calls, and `/verify` trusted client HMAC callbacks without calling Razorpay's `GET /v1/payments/:id` API to verify `captured` status, exact minor-unit amount, currency, and `order_id`. Webhooks had no durable event-ID deduplication store.
4. **Secret Reuse & PII in URLs (P0-4):** `quotation.server.ts` fell back to `RAZORPAY_KEY_SECRET` (and a hardcoded dev string) for HMAC signing and base64url-encoded customer names/emails directly into `?quote=` query strings, exposing PII to browser history, server logs, and `Referer` headers.
5. **Untrusted Geo Headers & Missing Cache Isolation (P1-1):** `proxy.ts` blindly checked `x-geo-country`, `x-country-code`, and `cf-ipcountry` regardless of deployment boundary, and did not strip incoming `x-tn-*` headers or emit explicit `CDN-Cache-Control` / `Referrer-Policy: no-referrer` headers.
6. **3-Decimal Currency Multiplier Error (A-1):** `razorpay.ts` assumed all non-zero-decimal currencies used 100 minor units (`* 100`), omitting ISO-4217 3-decimal currencies (`KWD`, `BHD`, `OMR`).
7. **Volatile Lead Notification Delivery (P1-4):** `lead-delivery.ts` attempted email/webhook delivery directly without first committing a durable database record, risking silent lead/receipt loss during SMTP/Resend outages.

---

## 5. Exact Remediation Implemented

### 5.1 Fail-Closed Security Configuration & RBAC (`P0-1`)
- **`src/lib/security-config.server.ts`**: Centralized fail-closed config validation requiring `DATABASE_URL` in production, a dedicated `QUOTATION_SIGNING_SECRET` (≥ 32 chars, strictly distinct from `RAZORPAY_KEY_SECRET`), optional `QUOTATION_SIGNING_SECRET_PREVIOUS` for zero-downtime key rotation, and `COMMERCIAL_AUTH_SECRET`. Exposes `getSecurityReadinessSummary()` with zero secret values leaked.
- **`src/lib/commercial-auth.server.ts` & `src/app/api/commercial/auth/session/route.ts`**: Implements server-side RBAC (`sales_ops`, `commercial_manager`, `founder`) with `scryptSync` password hashes stored in `COMMERCIAL_USERS_JSON`, HMAC-SHA256 signed `HttpOnly`/`Secure`/`SameSite=Lax` session cookies (and Bearer token support for internal automation), `requireCommercialAuthorization()` failing closed with `503`/`401`/`403`, and immutable audit logging via `recordSecurityAuditLog()`.

### 5.2 Durable Transactional Persistence (`P0-2`, `P0-3`, `P1-4`)
- **`db/migrations/001_pricing_payment_security.sql`**: Transactional relational schema compatible with PostgreSQL 14+ (production) and SQLite (`node:sqlite`, strictly for non-Vercel local/test automation):
  - `quotations` (full lifecycle state, version, `access_token_hash`, `accepted_snapshot_json`, `superseded_by_quote_id`, expiry & revocation metadata)
  - `quotation_settlement_approvals` (server-recorded alternative settlement conversions: quoted currency/amount, settlement currency, approved FX rate, fee, timestamp, integer minor-unit deposit/balance split)
  - `payment_obligations` (partial unique constraint `UNIQUE (quote_id, installment_type) WHERE status NOT IN ('cancelled', 'superseded')`, gateway order binding, atomic lock token)
  - `payment_transactions` (`UNIQUE (gateway_payment_id)` preventing replay/double settlement)
  - `webhook_events` (`UNIQUE (gateway_event_id)` deduplicating Razorpay webhooks across instances)
  - `lead_submissions` (`UNIQUE (dedupe_key)` guaranteeing durable lead & receipt preservation)
  - `security_audit_logs` (append-only actor, role, action, resource, IP, status, and sanitized metadata)
- **`src/lib/persistence.server.ts`**: PostgreSQL `pg` pool with `FOR UPDATE` row locking in production; `node:sqlite` (`DatabaseSync`, WAL mode, `BEGIN IMMEDIATE` + in-process mutex queue `sqliteTxQueue`) exclusively when `VERCEL !== "1"` and `SECURITY_DB_SQLITE_PATH` is explicitly set. Fails closed with `PersistenceNotConfiguredError` (`HTTP 503`) if unconfigured — never falls back to volatile in-memory storage.

### 5.3 Hardened Quotation Lifecycle & PII-Free Access (`P0-2`, `P0-4`)
- **`src/lib/quotation.server.ts`**:
  - Enforces full state machine: `requested → draft → approved → issued → customer_accepted → deposit_pending → deposit_paid → balance_pending → fully_paid` plus `expired`, `rejected`, `cancelled`, `superseded`, and `refunded`.
  - Newly created quotations start strictly in `draft` (never auto-accepted).
  - Separates commercial approval (`POST /api/quotations/[quoteId]/actions` with `action: "approve"` / `"issue"`) from explicit customer acceptance (`POST /api/quotations/access` with `action: "accept"`).
  - Issues opaque 256-bit random access tokens (`tnq_<48-hex>`) delivered via URL fragment `#access=...` (never query strings), stored in DB solely as HMAC-SHA256 hashes, with customer email verification required before returning any quotation summary or accepting terms.
  - Records immutable `accepted_snapshot_json` on customer acceptance and atomically creates the `deposit_50` payment obligation.
  - Supports dedicated secret rotation (`QUOTATION_SIGNING_SECRET_PREVIOUS`) and safe migration of historical legacy tokens via `migrateLegacyAcceptedQuotation()`.
- **`src/app/api/quotations/route.ts`**: `POST` requires fail-closed RBAC + rate limiting; `GET` returns `405 Method Not Allowed` directing clients to `POST /api/quotations/access` so tokens never appear in URLs.
- **`src/app/api/quotations/[quoteId]/actions/route.ts`**: Authenticated commercial actions (`approve`, `issue`, `approve_settlement`, `revoke`, `cancel`, `supersede`).
- **`src/app/api/quotations/access/route.ts`**: Rate-limited customer verification & acceptance endpoint emitting `Cache-Control: private, no-store` and `Referrer-Policy: no-referrer`.
- **`src/app/pay/page.tsx` & `src/components/payments/RazorpayCheckoutPortal.tsx`**: Reads `#access=...` purely client-side and immediately strips the hash via `window.history.replaceState`; enforces email verification and explicit terms acceptance before enabling deposit checkout.

### 5.4 Server-Authoritative Razorpay Orchestration, Idempotency & Webhook Safety (`P0-3`, `A-1`)
- **`src/lib/razorpay.ts`**: Removed all client-controlled `custom-invoice` / `approvedAlternativeSettlement` payment paths; added `toGatewayMinorUnits()` fixing 3-decimal (`KWD`/`BHD`/`OMR`) and 0-decimal (`JPY`/`KRW`) currency precision; added server-side Razorpay API clients (`fetchRazorpayPayment`, `fetchRazorpayOrdersByReceipt`).
- **`src/lib/payment-orchestrator.server.ts`**:
  - `createOrReuseRazorpayOrderForQuotation`: acquires atomic DB lock (`LOCK:<hex>`), reuses existing unpaid Razorpay orders, reconciles via `fetchOrdersByReceipt` on ambiguous gateway errors, blocks expired/cancelled/revoked/unaccepted/already-paid/unsupported-currency obligations before touching Razorpay, and checks `LOCK:` before reuse to prevent concurrent callers from observing transient lock tokens.
  - `verifyAndSettleRazorpayCheckout`: verifies HMAC-SHA256 signature AND fetches the live payment object from Razorpay (`GET /v1/payments/:id`), confirming `status === "captured"`, exact minor-unit amount, exact currency, and exact `order_id` match; enforces replay safety via `UNIQUE (gateway_payment_id)`; automatically provisions the `balance_50` obligation after `deposit_50` settles; dispatches a single deduplicated receipt.
  - `processRazorpayWebhook`: verifies raw-body HMAC signature, deduplicates via `UNIQUE (gateway_event_id)`, and protects against out-of-order events (`payment.failed` never downgrades a `paid` obligation).
- **`src/app/api/payments/razorpay/order/route.ts`**: Explicitly rejects any request containing `customAmount`, `amount`, `exchangeRate`, or `approvedAlternativeSettlement` with `400 CLIENT_AMOUNT_MANIPULATION_REJECTED`.

### 5.5 Geolocation Trust, Cache Isolation, Tax Clarity & Lead Durability (`P1-1` to `P1-4`, `A-3`, `A-4`)
- **`src/proxy.ts` & `src/lib/geo-pricing.server.ts`**: Strips client-forged `x-tn-*` headers; trusts ONLY `x-vercel-ip-country` on Vercel (`VERCEL=1`), ignoring untrusted `x-geo-country`/`x-country-code`/`cf-ipcountry`; enforces `CDN-Cache-Control: private, no-store`, `Vercel-CDN-Cache-Control: private, no-store`, `Cache-Control: private, no-store` on sensitive/manual-cookie paths, and `Referrer-Policy: no-referrer` on `/pay` and `/api/quotations/*`.
- **`next.config.ts`**: Reinforces `Cache-Control: private, no-store, max-age=0` and `Referrer-Policy: no-referrer` on `/pay`, `/api/quotations/*`, `/api/payments/*`, and `/api/commercial/*`.
- **`src/config/pricing-engine.ts` & `src/components/sections/PricingSection.tsx`**: Clarified indicative tax disclaimer wording without modifying any of the 40 country prices, floors, or discount caps.
- **`src/lib/lead-delivery.ts`**: Persists leads and payment receipts durably to `lead_submissions` (`UNIQUE dedupe_key`) BEFORE attempting email/webhook delivery; preserves records with `notification_status = 'failed_preserved'` on transport failures.
- **`.env.example` & `src/app/seo-dashboard/page.tsx`**: Documented all required/optional environment variables (placeholders only) and added a live non-secret Security Readiness summary panel.

---

## 6. Modified and Added Files

### Added Files
- [db/migrations/001_pricing_payment_security.sql](file:///Volumes/Personal/TeraNova/db/migrations/001_pricing_payment_security.sql) — Transactional relational schema for quotations, settlement approvals, payment obligations, transactions, webhooks, leads, and security audit logs.
- [src/lib/security-config.server.ts](file:///Volumes/Personal/TeraNova/src/lib/security-config.server.ts) — Fail-closed secret/DB configuration validator and readiness reporter.
- [src/lib/persistence.server.ts](file:///Volumes/Personal/TeraNova/src/lib/persistence.server.ts) — PostgreSQL (`pg`) + local-test SQLite transactional persistence layer.
- [src/lib/commercial-auth.server.ts](file:///Volumes/Personal/TeraNova/src/lib/commercial-auth.server.ts) — Fail-closed RBAC authentication, `scryptSync` password verification, HMAC sessions, and audit logger.
- [src/lib/payment-orchestrator.server.ts](file:///Volumes/Personal/TeraNova/src/lib/payment-orchestrator.server.ts) — Idempotent Razorpay order creation, gateway verification, balance provisioning, and webhook deduplication.
- [src/app/api/commercial/auth/session/route.ts](file:///Volumes/Personal/TeraNova/src/app/api/commercial/auth/session/route.ts) — Commercial login/logout/session status API.
- [src/app/api/quotations/[quoteId]/actions/route.ts](file:///Volumes/Personal/TeraNova/src/app/api/quotations/%5BquoteId%5D/actions/route.ts) — Authenticated quotation lifecycle actions (`approve`, `issue`, `approve_settlement`, `revoke`, `cancel`, `supersede`).
- [src/app/api/quotations/access/route.ts](file:///Volumes/Personal/TeraNova/src/app/api/quotations/access/route.ts) — Customer email verification and explicit acceptance endpoint.
- [src/lib/security-remediation.test.ts](file:///Volumes/Personal/TeraNova/src/lib/security-remediation.test.ts) — Automated security regression suite covering all 30 matrix scenarios.
- [scripts/security/test-multiprocess-concurrency.mjs](file:///Volumes/Personal/TeraNova/scripts/security/test-multiprocess-concurrency.mjs) — Multi-instance Next.js concurrency & webhook replay harness.
- [SECURITY_REMEDIATION_REPORT.md](file:///Volumes/Personal/TeraNova/SECURITY_REMEDIATION_REPORT.md) — This report.

### Modified Files
- [src/lib/quotation.server.ts](file:///Volumes/Personal/TeraNova/src/lib/quotation.server.ts) — Rewritten around durable lifecycle, opaque hashed tokens, key rotation, and legacy migration.
- [src/app/api/quotations/route.ts](file:///Volumes/Personal/TeraNova/src/app/api/quotations/route.ts) — Fail-closed RBAC `POST` draft creation; `GET` disabled (`405`).
- [src/lib/razorpay.ts](file:///Volumes/Personal/TeraNova/src/lib/razorpay.ts) — Removed client amount paths; added `toGatewayMinorUnits()` (3-decimal currency fix) and Razorpay fetch helpers.
- [src/app/api/payments/razorpay/order/route.ts](file:///Volumes/Personal/TeraNova/src/app/api/payments/razorpay/order/route.ts) — Strictly quotation-bound order creation; rejects client amount manipulation.
- [src/app/api/payments/razorpay/verify/route.ts](file:///Volumes/Personal/TeraNova/src/app/api/payments/razorpay/verify/route.ts) — Full gateway-verified settlement via `payment-orchestrator.server.ts`.
- [src/app/api/payments/razorpay/webhook/route.ts](file:///Volumes/Personal/TeraNova/src/app/api/payments/razorpay/webhook/route.ts) — Raw-body HMAC verification and durable event-ID deduplication.
- [src/app/pay/page.tsx](file:///Volumes/Personal/TeraNova/src/app/pay/page.tsx) — PII-free portal entry with private/no-referrer isolation.
- [src/components/payments/RazorpayCheckoutPortal.tsx](file:///Volumes/Personal/TeraNova/src/components/payments/RazorpayCheckoutPortal.tsx) — `#access=` fragment extraction + scrubbing, email challenge, explicit customer acceptance.
- [src/proxy.ts](file:///Volumes/Personal/TeraNova/src/proxy.ts) — Stripped `x-tn-*` headers, boundary-strict geo trust, CDN cache isolation headers, `no-referrer`.
- [src/lib/geo-pricing.server.ts](file:///Volumes/Personal/TeraNova/src/lib/geo-pricing.server.ts) — Hardened server geo resolution aligned with `proxy.ts`.
- [src/app/api/pricing/preference/route.ts](file:///Volumes/Personal/TeraNova/src/app/api/pricing/preference/route.ts) — Rate limiting, `private, no-store`, and `Vary` isolation.
- [next.config.ts](file:///Volumes/Personal/TeraNova/next.config.ts) — Route-specific `Cache-Control: private, no-store` and `Referrer-Policy: no-referrer` headers.
- [src/config/pricing-engine.ts](file:///Volumes/Personal/TeraNova/src/config/pricing-engine.ts) & [src/components/sections/PricingSection.tsx](file:///Volumes/Personal/TeraNova/src/components/sections/PricingSection.tsx) — Refined indicative tax disclaimers (all 40 prices preserved unchanged).
- [src/lib/lead-delivery.ts](file:///Volumes/Personal/TeraNova/src/lib/lead-delivery.ts) — Durable pre-delivery persistence in `lead_submissions` with deduplication.
- [src/app/seo-dashboard/page.tsx](file:///Volumes/Personal/TeraNova/src/app/seo-dashboard/page.tsx) — Non-secret Security Readiness panel.
- [.env.example](file:///Volumes/Personal/TeraNova/.env.example) — Complete placeholder documentation for all required and optional variables.
- [package.json](file:///Volumes/Personal/TeraNova/package.json) & [package-lock.json](file:///Volumes/Personal/TeraNova/package-lock.json) — Added `pg`, `@types/pg`, `"security:concurrency"` script; upgraded `nodemailer` to `10.6.3`.
- [src/config/pricing-engine.test.ts](file:///Volumes/Personal/TeraNova/src/config/pricing-engine.test.ts), [src/lib/razorpay.test.ts](file:///Volumes/Personal/TeraNova/src/lib/razorpay.test.ts), [scripts/pricing/simulate-countries.mjs](file:///Volumes/Personal/TeraNova/scripts/pricing/simulate-countries.mjs) — Updated & expanded security and simulation tests.

---

## 7. Database Migrations & Legacy Quotation Preservation

### Migration Script
- Apply [db/migrations/001_pricing_payment_security.sql](file:///Volumes/Personal/TeraNova/db/migrations/001_pricing_payment_security.sql) against the provisioned production PostgreSQL 14+ database (`psql "$DATABASE_URL" -f db/migrations/001_pricing_payment_security.sql`).
- All DDL statements use `CREATE TABLE IF NOT EXISTS` and `CREATE UNIQUE INDEX IF NOT EXISTS`, making re-execution idempotent.
- Partial unique index `idx_payment_obligations_active_unique` guarantees at most one active (`non-cancelled`, `non-superseded`) obligation per `(quote_id, installment_type)`.

### Legacy Accepted Quotation Preservation Strategy
- Existing legitimately accepted quotations issued before this remediation are **never silently invalidated or repriced**.
- `migrateLegacyAcceptedQuotation()` in [src/lib/quotation.server.ts](file:///Volumes/Personal/TeraNova/src/lib/quotation.server.ts) verifies historical signed tokens using `QUOTATION_SIGNING_SECRET_PREVIOUS` (if rotated) or the founder-supplied legacy verification secret, imports the immutable accepted terms into `quotations` (`status = 'customer_accepted'`, `accepted_snapshot_json` populated), creates the corresponding `deposit_50` obligation in `payment_obligations`, and issues a fresh opaque `#access=` token with zero PII in URLs.

---

## 8. Environment Variable Requirements

> **Note:** No production Vercel environment variables were modified during this remediation. Values below are placeholders only.

| Variable | Category | Requirement & Security Rule |
|---|---|---|
| `DATABASE_URL` | **Mandatory (Production)** | PostgreSQL connection string (SSL enabled). Quotation, payment, RBAC audit, and durable lead APIs fail closed (`503`) if missing in production. |
| `QUOTATION_SIGNING_SECRET` | **Mandatory (Production)** | Dedicated random hex/base64 secret (≥ 32 chars). **Must NOT equal `RAZORPAY_KEY_SECRET`.** |
| `COMMERCIAL_AUTH_SECRET` | **Mandatory (Production)** | Dedicated random secret (≥ 32 chars) for signing RBAC commercial sessions. |
| `COMMERCIAL_USERS_JSON` | **Mandatory (Production)** | JSON array of authorized commercial users (`id`, `email`, `role`: `sales_ops` \| `commercial_manager` \| `founder`, `passwordHash`: `scrypt$salt$hash`). |
| `RAZORPAY_KEY_ID` | **Mandatory (Payments)** | Live/Test Razorpay key ID (already configured on Vercel). |
| `RAZORPAY_KEY_SECRET` | **Mandatory (Payments)** | Live/Test Razorpay key secret (already configured on Vercel). Never reused for quotation signing. |
| `RAZORPAY_WEBHOOK_SECRET` | **Mandatory (Payments)** | Razorpay webhook HMAC secret (already configured on Vercel). |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | **Mandatory (Payments)** | Public Razorpay checkout key ID (already configured on Vercel). |
| `RESEND_API_KEY` *or* `SMTP_HOST`/`SMTP_USER`/`SMTP_PASS` | **Mandatory (Lead & Receipt Email)** | Required for live email notifications to `LEAD_NOTIFICATION_TO`. Leads are preserved in `lead_submissions` if absent, but live email delivery is blocked. |
| `LEAD_NOTIFICATION_TO` | **Mandatory (Lead & Receipt Email)** | Recipient inbox (`Teranova.infotech@gmail.com`). |
| `QUOTATION_SIGNING_SECRET_PREVIOUS` | **Optional (Key Rotation)** | Previous dedicated signing secret during zero-downtime rotation window. |
| `RAZORPAY_ENABLED_CURRENCIES` | **Optional (Feature-Dependent)** | Comma-separated Razorpay-activated ISO currencies (defaults to `INR` only — do not expand until enabled in Razorpay Dashboard). |
| `TRUSTED_GEO_PROVIDER` | **Optional (Non-Vercel Hosting)** | Set to `cloudflare` only if deployed behind Cloudflare Proxy; leave unset on Vercel (`VERCEL=1` uses `x-vercel-ip-country` exclusively). |
| `SECURITY_DB_SQLITE_PATH` | **Test/Local Only** | Local SQLite DB path for automated tests; strictly ignored/disallowed on Vercel production (`VERCEL=1`). |
| `ALLOW_SIMULATED_GEO_HEADERS` | **Test/Local Only** | Must **never** be set in production. Used only by local `pricing:simulate`. |

---

## 9. Automated Test Results & Security Testing Matrix

### Verification Command Summary (All 8 Local Gates Passed)
| Gate | Command | Result | Evidence |
|---|---|---|---|
| TypeScript | `npm run typecheck` | **VERIFIED PASS** | Exit 0, 0 errors |
| ESLint | `npm run lint` | **VERIFIED PASS** | Exit 0, 0 errors, 0 warnings |
| Unit & Security Tests | `npm test` | **VERIFIED PASS** | 7 test files, **34/34 tests passed** (`1.52s`) |
| Production Build | `npm run build` | **VERIFIED PASS** | Next.js 16.5.0 Turbopack, **90/90 routes** + `proxy.ts` compiled cleanly |
| 40-Country & Cache Sim | `npm run pricing:simulate` | **VERIFIED PASS** | **40/40 countries** + `FJ` fallback + cookie override + forged geo rejection + `401` fail-closed + CDN/privacy headers |
| Multi-Process Concurrency | `npm run security:concurrency` | **VERIFIED PASS** | 2 live Next.js processes sharing 1 DB: cross-instance lifecycle, 8 concurrent accepts → 1 obligation, 10 concurrent webhooks → 1 processed / 9 deduped |
| International SEO Audit | `npm run seo:audit` | **VERIFIED PASS** | **67/67 sitemap URLs**, `0` errors, `0` warnings |
| Dependency & Secret Scan | `npm audit` + regex scan | **VERIFIED PASS** | `found 0 vulnerabilities`; `CLEAN: 0 live secrets found` |

### Mandatory 30-Scenario Security Testing Matrix (Honest Classification)
| # | Scenario | Status | Evidence / Notes |
|---|---|---|---|
| 1 | Unauthenticated discounted quotation rejected even if no admin key env is set | **VERIFIED PASS** | `security-remediation.test.ts` + `pricing:simulate` (`401`/`503` fail-closed) |
| 2 | Unauthorized role (`sales_ops`) cannot approve founder-tier 15% discount | **VERIFIED PASS** | `security-remediation.test.ts` (`403 INSUFFICIENT_ROLE`) |
| 3 | Discount exceeding country `maxDiscountPercent` or below profitability floor rejected | **VERIFIED PASS** | `security-remediation.test.ts` + `pricing-engine.test.ts` |
| 4 | Newly created quotation starts in `draft` (never auto-`accepted`) | **VERIFIED PASS** | `security-remediation.test.ts` + `test-multiprocess-concurrency.mjs` |
| 5 | Cannot pay a `draft` or `approved` (unissued/unaccepted) quotation | **VERIFIED PASS** | `security-remediation.test.ts` (`409`) |
| 6 | Commercial approval and customer acceptance enforced as separate operations | **VERIFIED PASS** | `security-remediation.test.ts` + `test-multiprocess-concurrency.mjs` |
| 7 | Customer access requires opaque `#access=` token + email verification (wrong email rejected) | **VERIFIED PASS** | `security-remediation.test.ts` (`401`) |
| 8 | Zero customer PII (`customerName`, `customerEmail`) encoded in quotation share URLs | **VERIFIED PASS** | `security-remediation.test.ts` (asserts opaque `#access=tnq_...` only) |
| 9 | `GET /api/quotations` disabled (`405`) so tokens never appear in query strings/logs | **VERIFIED PASS** | `src/app/api/quotations/route.ts` + `security-remediation.test.ts` |
| 10 | Immutable accepted snapshot prevents silent price mutation after customer acceptance | **VERIFIED PASS** | `security-remediation.test.ts` (`accepted_snapshot_json` locked) |
| 11 | Revoked, cancelled, expired, or superseded quotations rejected for access & payment | **VERIFIED PASS** | `security-remediation.test.ts` |
| 12 | Client-supplied `customAmount`, `amount`, `exchangeRate`, or `approvedAlternativeSettlement` rejected (`400`) | **VERIFIED PASS** | `security-remediation.test.ts` (`CLIENT_AMOUNT_MANIPULATION_REJECTED`) |
| 13 | Unsupported Razorpay currency (e.g., `GBP` when only `INR` enabled) blocked server-side before gateway call | **VERIFIED PASS** | `security-remediation.test.ts` + `pricing:simulate` |
| 14 | Server-approved alternative settlement (`GBP -> INR` with recorded FX rate) settles exact server minor units | **VERIFIED PASS** | `security-remediation.test.ts` |
| 15 | 3-decimal currency (`KWD`, `BHD`, `OMR`) converted at ×1000 minor units; 0-decimal (`JPY`, `KRW`) at ×1 | **VERIFIED PASS** | `src/lib/razorpay.test.ts` |
| 16 | Concurrent duplicate order creation reuses 1 single Razorpay order (zero double charges) | **VERIFIED PASS** | `security-remediation.test.ts` (8 concurrent callers → 1 gateway call) |
| 17 | Ambiguous Razorpay timeout reconciles via `fetchOrdersByReceipt` instead of creating duplicate order | **VERIFIED PASS** | `security-remediation.test.ts` |
| 18 | Tampered HMAC signature on `/api/payments/razorpay/verify` rejected (`400`) | **VERIFIED PASS** | `security-remediation.test.ts` |
| 19 | Gateway mismatch (wrong amount, wrong currency, wrong `order_id`, or non-`captured` status) rejected | **VERIFIED PASS** | `security-remediation.test.ts` (mocked Razorpay `GET /v1/payments/:id`) |
| 20 | Replay of already-settled `razorpay_payment_id` is idempotent (no duplicate receipts or balance obligations) | **VERIFIED PASS** | `security-remediation.test.ts` (`UNIQUE (gateway_payment_id)`) |
| 21 | Duplicate webhooks across concurrent processes processed once, rest deduplicated | **VERIFIED PASS** | `test-multiprocess-concurrency.mjs` (10 concurrent webhooks → 1 processed, 9 deduped) |
| 22 | Out-of-order `payment.failed` webhook never downgrades an already `paid` obligation | **VERIFIED PASS** | `security-remediation.test.ts` |
| 23 | Dedicated `QUOTATION_SIGNING_SECRET` rejects reuse of `RAZORPAY_KEY_SECRET` | **VERIFIED PASS** | `security-remediation.test.ts` |
| 24 | Signing secret rotation (`QUOTATION_SIGNING_SECRET_PREVIOUS`) & legacy quotation migration preserve valid quotes | **VERIFIED PASS** | `security-remediation.test.ts` |
| 25 | Forged `x-geo-country`, `x-country-code`, `cf-ipcountry`, and `x-tn-*` headers ignored | **VERIFIED PASS** | `security-remediation.test.ts` + `pricing:simulate` |
| 26 | Local `Cache-Control: private, no-store`, `Vercel-CDN-Cache-Control: private, no-store`, `Referrer-Policy: no-referrer` emitted | **VERIFIED PASS** | `pricing:simulate` + header inspection |
| 27 | Real Vercel Edge CDN cross-country cache isolation under live traffic | **FIXED BUT NOT VERIFIED** | Requires pushing to a Vercel Preview deployment and testing from multiple edge PoPs/headers (no live deployment initiated per Section 2) |
| 28 | Lead submission & payment receipt durably preserved in `lead_submissions` when email transport fails | **VERIFIED PASS** | `security-remediation.test.ts` (`notification_status = 'failed_preserved'`) |
| 29 | Live email delivery to `Teranova.infotech@gmail.com` via Resend/SMTP | **BLOCKED** | `RESEND_API_KEY` / `SMTP_*` and `LEAD_NOTIFICATION_TO` are not yet provisioned in Vercel environment |
| 30 | Live end-to-end Razorpay Sandbox/Live checkout & PostgreSQL production connection | **BLOCKED** | `DATABASE_URL` (PostgreSQL) is not yet provisioned on Vercel; live Razorpay/Vercel settings intentionally untouched per Section 2 |

---

## 10. All 40 Country Simulation Results

Executed via `npm run pricing:simulate` against production `next start` (`Next.js 16.5.0`): **40/40 countries PASSED** with zero USD flash on first-byte SSR HTML, exact package tiers, distinct EUR-zone pricing (`DE`, `FR`, `IE`, `NL`, `IT`, `ES`, `AT`, `BE`, `PT`, `FI`), `FJ → INTL` fallback, `US geo + GB cookie → GB` override, and Free Personalised Homepage Demo CTA intact.

| ISO | Currency | Business Launch | Business Accelerator | Digital Transformation | Status |
|---|---|---|---|---|---|
| `US` | USD | `$999 USD` | `$2,499 USD` | `$4,999 USD+` | PASS |
| `GB` | GBP | `£799 GBP` | `£1,799 GBP` | `£3,999 GBP+` | PASS |
| `CA` | CAD | `$1,399 CAD` | `$3,299 CAD` | `$6,999 CAD+` | PASS |
| `AU` | AUD | `$1,499 AUD` | `$3,499 AUD` | `$7,499 AUD+` | PASS |
| `NZ` | NZD | `$1,599 NZD` | `$3,799 NZD` | `$7,999 NZD+` | PASS |
| `AE` | AED | `AED 3,499` | `AED 8,999` | `AED 17,999+` | PASS |
| `SA` | SAR | `SAR 3,999` | `SAR 9,499` | `SAR 19,999+` | PASS |
| `SG` | SGD | `$1,499 SGD` | `$3,499 SGD` | `$6,999 SGD+` | PASS |
| `DE` | EUR | `999 € EUR` | `2.499 € EUR` | `4.999 € EUR+` | PASS |
| `FR` | EUR | `999 € EUR` | `2 299 € EUR` | `4 999 € EUR+` | PASS |
| `IE` | EUR | `€999 EUR` | `€2,499 EUR` | `€4,999 EUR+` | PASS |
| `NL` | EUR | `€ 1.099 EUR` | `€ 2.499 EUR` | `€ 5.499 EUR+` | PASS |
| `IT` | EUR | `849 € EUR` | `1999 € EUR` | `4299 € EUR+` | PASS |
| `ES` | EUR | `899 € EUR` | `2099 € EUR` | `4499 € EUR+` | PASS |
| `AT` | EUR | `€ 1.049 EUR` | `€ 2.499 EUR` | `€ 5.199 EUR+` | PASS |
| `BE` | EUR | `€ 1.049 EUR` | `€ 2.399 EUR` | `€ 5.199 EUR+` | PASS |
| `PT` | EUR | `799 € EUR` | `1899 € EUR` | `3999 € EUR+` | PASS |
| `FI` | EUR | `1 099 € EUR` | `2 599 € EUR` | `5 499 € EUR+` | PASS |
| `CH` | CHF | `CHF 1'299` | `CHF 2'999` | `CHF 6'499+` | PASS |
| `IN` | INR | `₹49,999 INR` | `₹1,19,999 INR` | `₹2,49,999 INR+` | PASS |
| `SE` | SEK | `11 499 kr SEK` | `27 999 kr SEK` | `58 999 kr SEK+` | PASS |
| `NO` | NOK | `11 999 kr NOK` | `28 999 kr NOK` | `62 999 kr NOK+` | PASS |
| `DK` | DKK | `7.499 kr. DKK` | `17.999 kr. DKK` | `38.999 kr. DKK+` | PASS |
| `PL` | PLN | `3699 zł PLN` | `8999 zł PLN` | `18 999 zł PLN+` | PASS |
| `QA` | QAR | `QAR 3,799` | `QAR 9,299` | `QAR 18,999+` | PASS |
| `KW` | KWD | `KWD 319` | `KWD 779` | `KWD 1,599+` | PASS |
| `BH` | BHD | `BHD 379` | `BHD 929` | `BHD 1,899+` | PASS |
| `OM` | OMR | `OMR 369` | `OMR 899` | `OMR 1,849+` | PASS |
| `IL` | ILS | `3,899 ₪ ILS` | `9,499 ₪ ILS` | `19,499 ₪ ILS+` | PASS |
| `JP` | JPY | `￥159,000 JPY` | `￥389,000 JPY` | `￥799,000 JPY+` | PASS |
| `KR` | KRW | `₩1,390,000 KRW` | `₩3,390,000 KRW` | `₩6,990,000 KRW+` | PASS |
| `HK` | HKD | `HK$8,499 HKD` | `HK$19,999 HKD` | `HK$39,999 HKD+` | PASS |
| `MY` | MYR | `RM 3,499 MYR` | `RM 8,499 MYR` | `RM 17,999 MYR+` | PASS |
| `ZA` | ZAR | `R 14 999 ZAR` | `R 36 999 ZAR` | `R 74 999 ZAR+` | PASS |
| `KE` | KES | `Ksh 99,999 KES` | `Ksh 249,999 KES` | `Ksh 529,999 KES+` | PASS |
| `NG` | USD | `$799 USD` | `$1,999 USD` | `$4,199 USD+` | PASS |
| `MX` | MXN | `$16,999 MXN` | `$39,999 MXN` | `$84,999 MXN+` | PASS |
| `BR` | BRL | `R$ 4.499 BRL` | `R$ 10.999 BRL` | `R$ 22.999 BRL+` | PASS |
| `CL` | USD | `$849 USD` | `$2.099 USD` | `$4.399 USD+` | PASS |
| `CO` | USD | `$799 USD` | `$1.899 USD` | `$3.999 USD+` | PASS |

---

## 11. Payment Idempotency & Multi-Instance Concurrency Evidence

Executed via `npm run security:concurrency` (`scripts/security/test-multiprocess-concurrency.mjs`), which launched **two independent production `next start` server processes** (ports `3095` and `3096`) backed by one shared transactional database:

- **Cross-Instance Quotation Lifecycle (Instance A ↔ Instance B):** Instance A authenticated via `/api/commercial/auth/session`, created `TN-Q-20261206-2E6C7D2C` in `draft`, approved and issued it; Instance B independently verified customer email and accepted the quotation via `/api/quotations/access` — **PASS**.
- **Concurrent Acceptance Race (8 Parallel Requests Across 2 Processes):** 8 simultaneous `accept` calls across Instance A & Instance B produced exactly **1 atomic `deposit_50` obligation** (`OBL-6414805BD3A1`) with zero duplicate obligations or 500 errors — **PASS**.
- **Concurrent Duplicate Webhooks (10 Parallel Identical Deliveries Across 2 Processes):** 10 simultaneous signed `payment.captured` webhooks with identical `x-razorpay-event-id` across Instance A & Instance B resulted in exactly **1 processed** and **9 deduplicated** — **PASS**.
- **In-Process Order Creation & Reconciliation (`security-remediation.test.ts`):** 8 concurrent order creation requests invoked the Razorpay order API **once**; simulated gateway timeout reconciled cleanly via `fetchOrdersByReceipt` without issuing a duplicate order — **PASS**.

---

## 12. Security Regression Test Results

- `src/lib/security-remediation.test.ts`: **7/7 suites passed** (`1115ms`).
- `src/config/pricing-engine.test.ts`: **8/8 tests passed** (verifying all 40 country prices, profitability floors, discount caps, and EUR independence remain intact).
- `src/lib/razorpay.test.ts`: **4/4 tests passed** (including `KWD`/`BHD`/`OMR` 3-decimal minor units and `JPY`/`KRW` 0-decimal minor units).
- `src/lib/lead-delivery.test.ts`, `src/lib/validation.test.ts`, `src/lib/roi.test.ts`, `src/data/integrity.test.ts`: **15/15 tests passed**.
- `npm audit`: **0 vulnerabilities**.
- Static secret scan across `src/`, `scripts/`, `db/`, `.env.example`, `next.config.ts`: **0 live secrets found**.

---

## 13. SEO & Visual Regression Results

- **International SEO Audit (`npm run seo:audit`):** **VERIFIED PASS** — 67/67 sitemap URLs crawled, `0` errors, `0` warnings; canonical URLs, `hreflang`, structured data, and `robots.txt` preserved intact.
- **Visual / 3D / Design Preservation:**
  - Zero modifications to homepage (`src/app/page.tsx`), 3D portal scenes/GLB/particles/cameras, GSAP choreography, CSS themes, navigation, footer, or country selector styling.
  - **Honest Verification Note:** Automated SSR HTML and 90-route production compilation were verified (`VERIFIED PASS`), while live desktop/mobile browser screenshot inspection of the updated `/pay` email-verification modal and `/seo-dashboard` security panel was **not executed in a headless browser during this pass** (`FIXED BUT NOT VERIFIED` visually — recommended during Preview Branch review before merging to `main`).

---

## 14. Remaining Blockers & Unresolved Risks

| Blocker / Risk | Severity | Why It Blocks Live Payment Go-Live |
|---|---|---|
| **Production PostgreSQL (`DATABASE_URL`) not provisioned on Vercel** | **P0 Blocker** | Quotation, payment, RBAC audit, and durable lead storage intentionally fail closed (`503`) without a durable PostgreSQL database on Vercel (`VERCEL=1`). |
| **Dedicated secrets (`QUOTATION_SIGNING_SECRET`, `COMMERCIAL_AUTH_SECRET`, `COMMERCIAL_USERS_JSON`) not yet set on Vercel** | **P0 Blocker** | Commercial quotation creation/approval/issuance and customer token verification fail closed until configured. |
| **Email delivery credentials (`RESEND_API_KEY` or `SMTP_*`, `LEAD_NOTIFICATION_TO`) not yet set on Vercel** | **P1 Blocker** | Leads and receipts are safely preserved in `lead_submissions`, but real-time email alerts to `Teranova.infotech@gmail.com` will not transmit until configured. |
| **Live Vercel Edge CDN multi-region caching not yet tested on Preview deployment** | **P1 Verification Gap** | Local Next.js headers (`Cache-Control: private, no-store`, `Vercel-CDN-Cache-Control: private, no-store`) are verified, but real Vercel Edge PoP behavior must be tested on a Preview URL before merging to `main`. |
| **Production currently still serves vulnerable commit `42697f8`** | **P0 Operational Risk** | Because `42697f8` auto-deployed to `https://teranovainfotech.com`, the live site currently exposes the pre-remediation fail-open `/api/quotations` and client-amount `/api/payments/razorpay/order` endpoints until this branch is reviewed, provisioned, and deployed (or rolled back). |

---

## 15. Founder Actions Required Before Flipping GO

1. **Immediate Risk Mitigation on Production:** Decide whether to temporarily roll back production (`teranovainfotech.com`) to pre-pricing commit `7bc7c04` OR expedite Preview validation & deployment of `fix/pricing-payment-security-hardening`.
2. **Provision PostgreSQL Database:** Provision Vercel Postgres / Neon / Supabase PostgreSQL and run `db/migrations/001_pricing_payment_security.sql`.
3. **Configure Production & Preview Environment Variables on Vercel:**
   - `DATABASE_URL`
   - `QUOTATION_SIGNING_SECRET` (new 64-hex random string, strictly different from `RAZORPAY_KEY_SECRET`)
   - `COMMERCIAL_AUTH_SECRET` (new 64-hex random string)
   - `COMMERCIAL_USERS_JSON` (founder & manager RBAC accounts with `scrypt` password hashes)
   - `RESEND_API_KEY` (or `SMTP_*`) + `LEAD_NOTIFICATION_TO=Teranova.infotech@gmail.com`
   - Verify `RAZORPAY_ENABLED_CURRENCIES=INR` (unless additional currencies are explicitly enabled in Razorpay Dashboard).
4. **Validate Vercel Preview Deployment of `fix/pricing-payment-security-hardening`:**
   - Verify `/pricing`, `/pay`, and `/seo-dashboard` visually on desktop & mobile.
   - Verify real Vercel Edge CDN headers (`Cache-Control: private, no-store`, `Vercel-CDN-Cache-Control: private, no-store`, `Referrer-Policy: no-referrer`) across two regions/cookies.
   - Run one end-to-end Razorpay test-mode deposit + webhook + email receipt flow against the Preview URL and PostgreSQL DB.
5. **Migrate Any Existing Legitimately Accepted Quotations:** If any live quotations were issued on `42697f8`, import them via `migrateLegacyAcceptedQuotation()` before removing `QUOTATION_SIGNING_SECRET_PREVIOUS`.
6. **Merge & Deploy:** Only after steps 2–5 succeed, merge `fix/pricing-payment-security-hardening` into `main` via Pull Request.

---

## 16. Rollback Procedure

- **Immediate Vercel Rollback (Zero Git Rewrite):** In Vercel Dashboard → Project `tera-nova` → Deployments, promote the last known-good pre-pricing deployment (or the previous verified deployment once this branch is merged) to Production (`Instant Rollback`).
- **Git Rollback (Safe Revert):** Never force-push `main`. If a revert is ever required after merging, run `git revert <merge-commit-sha>` on `main` and push.
- **Emergency Payment Kill-Switch:** Clearing `QUOTATION_SIGNING_SECRET` or `DATABASE_URL` immediately causes all quotation and payment endpoints to fail closed (`503`) while keeping the public marketing website, 40-country pricing display, and Free Demo funnel accessible.

---

## 17. GitHub Branch & Commit Details

- **Remediation Branch:** `fix/pricing-payment-security-hardening`
- **GitHub Branch URL:** `https://github.com/Aries-HealthCare/TeraNova/tree/fix/pricing-payment-security-hardening`
- **Baseline Audited Commit:** `42697f8b8ab9fe0a85e23c5eaf0ac6400bee9c2d`
- **Main Branch Status:** Untouched (`main` remains at `42697f8b8ab9fe0a85e23c5eaf0ac6400bee9c2d`; no merge or production deployment performed).
- **Latest Remediation Commit SHA:** Recorded in the final delivery summary immediately after committing and pushing this report.

---

## 18. Final GO / NO-GO Recommendation

- **Code Review & Vercel Preview Branch Testing:** **GO** — All 8 automated verification gates (`typecheck`, `lint`, 34/34 unit & security tests, 90-route `next build`, 40-country simulation, 2-process concurrency/webhook deduplication test, 67-URL SEO audit, and `0`-vulnerability `npm audit`) passed cleanly.
- **Live Production Payment Processing:** **NO-GO** — Remains strictly blocked until the founder completes Section 15 (provisions production PostgreSQL `DATABASE_URL`, runs `001_pricing_payment_security.sql`, configures dedicated `QUOTATION_SIGNING_SECRET`, `COMMERCIAL_AUTH_SECRET`, `COMMERCIAL_USERS_JSON`, and `RESEND_API_KEY`/`SMTP_*` on Vercel, and verifies live Preview CDN caching and Razorpay test-mode settlement).
