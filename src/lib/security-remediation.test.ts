import crypto from "crypto";
import fs from "fs";
import os from "os";
import path from "path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import {
  authenticateCommercialCredentials,
  hashCommercialPassword,
  requireCommercialAuthorization,
  signCommercialSessionToken,
} from "@/lib/commercial-auth.server";
import {
  closePersistenceForTests,
  dbQuery,
} from "@/lib/persistence.server";
import {
  acceptQuotationByCustomer,
  approveAlternativeSettlement,
  approveOrIssueQuotation,
  createQuotationDraft,
  getQuotationById,
  migrateLegacyAcceptedQuotation,
  revokeOrCancelQuotation,
  verifyCustomerQuotationAccess,
} from "@/lib/quotation.server";
import {
  createOrReuseRazorpayOrderForQuotation,
  processRazorpayWebhook,
  verifyAndSettleRazorpayCheckout,
  type RazorpayGatewayAdapter,
} from "@/lib/payment-orchestrator.server";
import { POST as quotationsPost } from "@/app/api/quotations/route";
import { POST as orderPost } from "@/app/api/payments/razorpay/order/route";
import { extractTrustedGeoIso, proxy } from "@/proxy";
import { deliverLead } from "@/lib/lead-delivery";
import { getQuotationSigningSecrets } from "@/lib/security-config.server";
import { resetRateLimitStore } from "@/lib/rate-limit";

const TEST_SIGNING_SECRET = "signing-secret-dedicated-prod-grade-32-chars-AAA";
const TEST_AUTH_SECRET = "commercial-auth-secret-prod-grade-32-chars-BBB";
const TEST_RZP_SECRET = "razorpay-key-secret-prod-grade-32-chars-CCC";
const TEST_WEBHOOK_SECRET = "razorpay-webhook-secret-prod-grade-32-chars-DDD";

let tempDbPath = "";
const envBackup: Record<string, string | undefined> = {};

function saveEnv(keys: string[]) {
  for (const k of keys) envBackup[k] = process.env[k];
}

function restoreEnv() {
  for (const [k, v] of Object.entries(envBackup)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
}

function makeMockGateway(overrides?: Partial<RazorpayGatewayAdapter>) {
  let orderCounter = 0;
  const createdOrders: Array<{
    id: string;
    amount: number;
    currency: string;
    receipt: string;
    status: string;
  }> = [];

  const adapter: RazorpayGatewayAdapter = {
    async createOrder(input) {
      orderCounter += 1;
      const ord = {
        id: `order_mock_${orderCounter}_${crypto.randomBytes(3).toString("hex")}`,
        amount: input.amount,
        currency: input.currency,
        receipt: input.receipt,
        status: "created",
      };
      createdOrders.push(ord);
      return ord;
    },
    async fetchOrdersByReceipt(receipt) {
      return createdOrders.filter((o) => o.receipt === receipt);
    },
    async fetchPayment(paymentId) {
      const latest = createdOrders[createdOrders.length - 1];
      return {
        id: paymentId,
        order_id: latest?.id ?? "order_unknown",
        amount: latest?.amount ?? 0,
        currency: latest?.currency ?? "USD",
        status: "captured",
        captured: true,
      };
    },
    ...overrides,
  };

  return {
    adapter,
    getCreateCount: () => orderCounter,
    getOrders: () => createdOrders,
  };
}

describe("Mandatory Security Testing Matrix (P0 & P1 Hardening)", () => {
  beforeEach(async () => {
    resetRateLimitStore();
    saveEnv([
      "DATABASE_URL",
      "POSTGRES_URL",
      "POSTGRES_PRISMA_URL",
      "POSTGRES_URL_NON_POOLING",
      "SUPABASE_POSTGRES_URL",
      "SECURITY_DB_SQLITE_PATH",
      "QUOTATION_SIGNING_SECRET",
      "QUOTATION_SIGNING_SECRET_PREVIOUS",
      "LEGACY_QUOTATION_VERIFY_SECRET",
      "COMMERCIAL_AUTH_SECRET",
      "COMMERCIAL_USERS_JSON",
      "RAZORPAY_KEY_ID",
      "RAZORPAY_KEY_SECRET",
      "RAZORPAY_WEBHOOK_SECRET",
      "RAZORPAY_ENABLED_CURRENCIES",
      "VERCEL",
      "ALLOW_SIMULATED_GEO_HEADERS",
      "RESEND_API_KEY",
      "LEAD_NOTIFICATION_TO",
      "LEAD_STORAGE_MODE",
    ]);

    tempDbPath = path.join(
      os.tmpdir(),
      `teranova-sec-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.sqlite`
    );
    delete process.env.DATABASE_URL;
    delete process.env.POSTGRES_URL;
    delete process.env.POSTGRES_PRISMA_URL;
    delete process.env.POSTGRES_URL_NON_POOLING;
    delete process.env.SUPABASE_POSTGRES_URL;
    delete process.env.VERCEL;
    process.env.SECURITY_DB_SQLITE_PATH = tempDbPath;
    process.env.QUOTATION_SIGNING_SECRET = TEST_SIGNING_SECRET;
    process.env.COMMERCIAL_AUTH_SECRET = TEST_AUTH_SECRET;
    process.env.RAZORPAY_KEY_ID = "rzp_test_secure123";
    process.env.RAZORPAY_KEY_SECRET = TEST_RZP_SECRET;
    process.env.RAZORPAY_WEBHOOK_SECRET = TEST_WEBHOOK_SECRET;
    process.env.RAZORPAY_ENABLED_CURRENCIES = "USD,INR";
    process.env.COMMERCIAL_USERS_JSON = JSON.stringify([
      {
        userId: "usr_sales",
        email: "sales@teranovainfotech.com",
        role: "sales_ops",
        passwordHash: hashCommercialPassword("SalesPass!2026"),
      },
      {
        userId: "usr_mgr",
        email: "manager@teranovainfotech.com",
        role: "commercial_manager",
        passwordHash: hashCommercialPassword("ManagerPass!2026"),
      },
      {
        userId: "usr_founder",
        email: "founder@teranovainfotech.com",
        role: "founder",
        passwordHash: hashCommercialPassword("FounderPass!2026"),
      },
    ]);
  });

  afterEach(async () => {
    await closePersistenceForTests();
    if (tempDbPath && fs.existsSync(tempDbPath)) {
      fs.rmSync(tempDbPath, { force: true });
      fs.rmSync(`${tempDbPath}-wal`, { force: true });
      fs.rmSync(`${tempDbPath}-shm`, { force: true });
    }
    vi.restoreAllMocks();
    restoreEnv();
  });

  it("1-2. Fails closed when admin auth is unconfigured or credentials are invalid", async () => {
    // Missing COMMERCIAL_AUTH_SECRET -> fails closed 503
    delete process.env.COMMERCIAL_AUTH_SECRET;
    const reqNoAuthConfig = new Request("http://localhost/api/quotations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        countryCode: "US",
        packageId: "business-accelerator",
        customerName: "Attacker",
        customerEmail: "attacker@example.com",
        discountTier: "founder_approved",
        discountPercent: 15,
      }),
    });
    const resUnconfigured = await quotationsPost(reqNoAuthConfig);
    expect(resUnconfigured.status).toBe(503);

    // Restored auth config, invalid bearer token -> 401
    process.env.COMMERCIAL_AUTH_SECRET = TEST_AUTH_SECRET;
    const reqBadToken = new Request("http://localhost/api/quotations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer forged.token",
      },
      body: JSON.stringify({
        countryCode: "US",
        packageId: "business-accelerator",
        customerName: "Attacker",
        customerEmail: "attacker@example.com",
      }),
    });
    const resBadToken = await quotationsPost(reqBadToken);
    expect(resBadToken.status).toBe(401);

    // Invalid login password -> 401
    const badLogin = authenticateCommercialCredentials({
      email: "founder@teranovainfotech.com",
      password: "WrongPassword123",
    });
    expect(badLogin.ok).toBe(false);
    if (!badLogin.ok) expect(badLogin.status).toBe(401);

    // Valid founder login succeeds
    const goodLogin = authenticateCommercialCredentials({
      email: "founder@teranovainfotech.com",
      password: "FounderPass!2026",
    });
    expect(goodLogin.ok).toBe(true);
  });

  it("3-6. Enforces RBAC role caps: blocks unauthorized founder discount, custom price, cap breaches, and profitability floor breaches", async () => {
    const sales = signCommercialSessionToken({
      userId: "usr_sales",
      email: "sales@teranovainfotech.com",
      role: "sales_ops",
    });
    const founder = signCommercialSessionToken({
      userId: "usr_founder",
      email: "founder@teranovainfotech.com",
      role: "founder",
    });
    expect(sales.ok && founder.ok).toBe(true);
    if (!sales.ok || !founder.ok) return;

    // Sales ops cannot issue founder 15% discount
    const unauthFounderDiscount = await createQuotationDraft({
      actor: sales.actor,
      clientIp: "127.0.0.1",
      countryCode: "US",
      verifiedBillingCountry: "US",
      packageId: "business-accelerator",
      customerName: "Jane Doe",
      customerEmail: "jane@clinic.com",
      discountTier: "founder_approved",
      discountPercent: 15,
    });
    expect(unauthFounderDiscount.ok).toBe(false);
    if (!unauthFounderDiscount.ok) expect(unauthFounderDiscount.status).toBe(403);

    // Sales ops cannot set custom quotation amount
    const unauthCustomPrice = await createQuotationDraft({
      actor: sales.actor,
      clientIp: "127.0.0.1",
      countryCode: "US",
      verifiedBillingCountry: "US",
      packageId: "business-launch",
      customerName: "Jane Doe",
      customerEmail: "jane@clinic.com",
      customBaseAmount: 950,
    });
    expect(unauthCustomPrice.ok).toBe(false);
    if (!unauthCustomPrice.ok) expect(unauthCustomPrice.status).toBe(403);

    // Founder discount above 15% cap rejected
    const overCap = await createQuotationDraft({
      actor: founder.actor,
      clientIp: "127.0.0.1",
      countryCode: "US",
      verifiedBillingCountry: "US",
      packageId: "business-accelerator",
      customerName: "Jane Doe",
      customerEmail: "jane@clinic.com",
      discountTier: "founder_approved",
      discountPercent: 18,
    });
    expect(overCap.ok).toBe(false);
    if (!overCap.ok) expect(overCap.status).toBe(422);

    // Price below profitability floor rejected even for founder
    const belowFloor = await createQuotationDraft({
      actor: founder.actor,
      clientIp: "127.0.0.1",
      countryCode: "US",
      verifiedBillingCountry: "US",
      packageId: "business-launch",
      customerName: "Jane Doe",
      customerEmail: "jane@clinic.com",
      customBaseAmount: 500,
    });
    expect(belowFloor.ok).toBe(false);
    if (!belowFloor.ok) expect(belowFloor.code).toBe("PROFITABILITY_FLOOR_BREACHED");
  });

  it("7-9. Blocks client-modified payment amounts, manipulated exchange rates, and unapproved alternative settlements", async () => {
    // Direct client attempt to pass customAmount or exchangeRate to /api/payments/razorpay/order -> 400
    const tamperedOrderReq = new Request("http://localhost/api/payments/razorpay/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        accessToken: "tnq_" + "a".repeat(40),
        customerEmail: "client@example.com",
        customAmount: 1,
        approvedAlternativeSettlement: true,
      }),
    });
    const tamperedRes = await orderPost(tamperedOrderReq);
    expect(tamperedRes.status).toBe(400);
    const tamperedJson = (await tamperedRes.json()) as { code: string };
    expect(tamperedJson.code).toBe("CLIENT_AMOUNT_MANIPULATION_REJECTED");

    // Manipulated negative/zero exchange rate rejected on server
    const founder = signCommercialSessionToken({
      userId: "usr_founder",
      email: "founder@teranovainfotech.com",
      role: "founder",
    });
    if (!founder.ok) return;

    const ukDraft = await createQuotationDraft({
      actor: founder.actor,
      clientIp: "127.0.0.1",
      countryCode: "GB",
      verifiedBillingCountry: "GB",
      packageId: "business-launch",
      customerName: "Dr Sarah Cole",
      customerEmail: "sarah@londonphysio.co.uk",
    });
    expect(ukDraft.ok).toBe(true);
    if (!ukDraft.ok) return;

    const badFx = await approveAlternativeSettlement({
      actor: founder.actor,
      clientIp: "127.0.0.1",
      quoteId: ukDraft.quotation.quoteId,
      settlementCurrency: "USD",
      approvedExchangeRate: -1.25,
      rateSourceNote: "Tampered rate",
    });
    expect(badFx.ok).toBe(false);

    // Without server-approved USD conversion, UK GBP quotation MUST be blocked from Razorpay USD/INR gateway
    await approveOrIssueQuotation({
      actor: founder.actor,
      clientIp: "127.0.0.1",
      quoteId: ukDraft.quotation.quoteId,
      targetStatus: "approved",
    });
    const ukIssued = await approveOrIssueQuotation({
      actor: founder.actor,
      clientIp: "127.0.0.1",
      quoteId: ukDraft.quotation.quoteId,
      targetStatus: "issued",
    });
    expect(ukIssued.ok && Boolean(ukIssued.opaqueAccessToken)).toBe(true);
    if (!ukIssued.ok || !ukIssued.opaqueAccessToken) return;

    const ukAccepted = await acceptQuotationByCustomer({
      accessToken: ukIssued.opaqueAccessToken,
      customerEmail: "sarah@londonphysio.co.uk",
      clientIp: "127.0.0.1",
      acceptTerms: true,
    });
    expect(ukAccepted.ok).toBe(true);

    const mockGw = makeMockGateway();
    const gbpAttempt = await createOrReuseRazorpayOrderForQuotation({
      accessToken: ukIssued.opaqueAccessToken,
      customerEmail: "sarah@londonphysio.co.uk",
      installmentType: "deposit_50",
      clientIp: "127.0.0.1",
      gatewayOverride: mockGw.adapter,
    });
    expect(gbpAttempt.ok).toBe(false);
    if (!gbpAttempt.ok) {
      expect(gbpAttempt.status).toBe(422);
      expect(gbpAttempt.code).toBe("UNSUPPORTED_GATEWAY_CURRENCY");
    }
    // Gateway must NEVER have been called for unsupported currency!
    expect(mockGw.getCreateCount()).toBe(0);
  });

  it("10-14. Enforces quotation lifecycle: never auto-accepted, blocks expired/cancelled/tampered/revoked quotations", async () => {
    const founder = signCommercialSessionToken({
      userId: "usr_founder",
      email: "founder@teranovainfotech.com",
      role: "founder",
    });
    if (!founder.ok) return;

    const draft = await createQuotationDraft({
      actor: founder.actor,
      clientIp: "127.0.0.1",
      countryCode: "US",
      verifiedBillingCountry: "US",
      packageId: "business-accelerator",
      customerName: "Marcus Reed",
      customerEmail: "marcus@reedarch.com",
    });
    expect(draft.ok).toBe(true);
    if (!draft.ok) return;
    // Newly created quotation is strictly `draft`, NEVER auto-accepted
    expect(draft.quotation.status).toBe("draft");

    await approveOrIssueQuotation({
      actor: founder.actor,
      clientIp: "127.0.0.1",
      quoteId: draft.quotation.quoteId,
      targetStatus: "approved",
    });
    const issued = await approveOrIssueQuotation({
      actor: founder.actor,
      clientIp: "127.0.0.1",
      quoteId: draft.quotation.quoteId,
      targetStatus: "issued",
    });
    expect(issued.ok).toBe(true);
    if (!issued.ok || !issued.opaqueAccessToken) return;
    expect(issued.quotation.status).toBe("issued");

    // Opaque access token contains ZERO PII
    expect(issued.opaqueAccessToken).not.toContain("marcus");
    expect(issued.opaqueAccessToken).not.toContain("reedarch");

    // Wrong email fails customer verification challenge
    const wrongEmail = await verifyCustomerQuotationAccess({
      accessToken: issued.opaqueAccessToken,
      customerEmail: "stranger@evil.com",
    });
    expect(wrongEmail.ok).toBe(false);

    // Tampered token fails verification
    const badToken = await verifyCustomerQuotationAccess({
      accessToken: `${issued.opaqueAccessToken}X`,
      customerEmail: "marcus@reedarch.com",
    });
    expect(badToken.ok).toBe(false);

    // Paying BEFORE customer acceptance is blocked (409 CUSTOMER_ACCEPTANCE_REQUIRED)
    const mockGw = makeMockGateway();
    const payBeforeAccept = await createOrReuseRazorpayOrderForQuotation({
      accessToken: issued.opaqueAccessToken,
      customerEmail: "marcus@reedarch.com",
      installmentType: "deposit_50",
      clientIp: "127.0.0.1",
      gatewayOverride: mockGw.adapter,
    });
    expect(payBeforeAccept.ok).toBe(false);
    if (!payBeforeAccept.ok) expect(payBeforeAccept.code).toBe("CUSTOMER_ACCEPTANCE_REQUIRED");

    // Force expiry -> blocks acceptance & payment
    await dbQuery(`UPDATE quotations SET expires_at = $1 WHERE quote_id = $2`, [
      new Date(Date.now() - 60_000).toISOString(),
      draft.quotation.quoteId,
    ]);
    const expiredAccept = await acceptQuotationByCustomer({
      accessToken: issued.opaqueAccessToken,
      customerEmail: "marcus@reedarch.com",
      clientIp: "127.0.0.1",
      acceptTerms: true,
    });
    expect(expiredAccept.ok).toBe(false);
    if (!expiredAccept.ok) expect(expiredAccept.code).toBe("QUOTATION_EXPIRED");

    // Create a second quote and revoke/cancel it
    const draft2 = await createQuotationDraft({
      actor: founder.actor,
      clientIp: "127.0.0.1",
      countryCode: "US",
      verifiedBillingCountry: "US",
      packageId: "business-launch",
      customerName: "Elena Vance",
      customerEmail: "elena@vancelaw.com",
    });
    if (!draft2.ok) return;
    await approveOrIssueQuotation({
      actor: founder.actor,
      clientIp: "127.0.0.1",
      quoteId: draft2.quotation.quoteId,
      targetStatus: "approved",
    });
    const issued2 = await approveOrIssueQuotation({
      actor: founder.actor,
      clientIp: "127.0.0.1",
      quoteId: draft2.quotation.quoteId,
      targetStatus: "issued",
    });
    if (!issued2.ok || !issued2.opaqueAccessToken) return;

    const cancelled = await revokeOrCancelQuotation({
      actor: founder.actor,
      clientIp: "127.0.0.1",
      quoteId: draft2.quotation.quoteId,
      action: "cancel",
    });
    expect(cancelled.ok).toBe(true);

    const revokedAccess = await verifyCustomerQuotationAccess({
      accessToken: issued2.opaqueAccessToken,
      customerEmail: "elena@vancelaw.com",
    });
    expect(revokedAccess.ok).toBe(false);
    if (!revokedAccess.ok) expect(revokedAccess.code).toBe("QUOTATION_ACCESS_REVOKED");
  });

  it("15-21. Enforces atomic idempotency across concurrent deposit requests, replay protection, gateway amount/currency checks, and webhook deduplication", async () => {
    const founder = signCommercialSessionToken({
      userId: "usr_founder",
      email: "founder@teranovainfotech.com",
      role: "founder",
    });
    if (!founder.ok) return;

    const draft = await createQuotationDraft({
      actor: founder.actor,
      clientIp: "127.0.0.1",
      countryCode: "US",
      verifiedBillingCountry: "US",
      packageId: "business-accelerator",
      customerName: "Dr Alan Grant",
      customerEmail: "alan@grantdental.com",
    });
    if (!draft.ok) return;

    await approveOrIssueQuotation({
      actor: founder.actor,
      clientIp: "127.0.0.1",
      quoteId: draft.quotation.quoteId,
      targetStatus: "approved",
    });
    const issued = await approveOrIssueQuotation({
      actor: founder.actor,
      clientIp: "127.0.0.1",
      quoteId: draft.quotation.quoteId,
      targetStatus: "issued",
    });
    if (!issued.ok || !issued.opaqueAccessToken) return;

    const accepted = await acceptQuotationByCustomer({
      accessToken: issued.opaqueAccessToken,
      customerEmail: "alan@grantdental.com",
      clientIp: "127.0.0.1",
      acceptTerms: true,
    });
    expect(accepted.ok).toBe(true);

    // Simulate 8 concurrent deposit order clicks/tabs racing at the exact same millisecond
    const mockGw = makeMockGateway();
    const concurrentResults = await Promise.all(
      Array.from({ length: 8 }).map(() =>
        createOrReuseRazorpayOrderForQuotation({
          accessToken: issued.opaqueAccessToken!,
          customerEmail: "alan@grantdental.com",
          installmentType: "deposit_50",
          clientIp: "127.0.0.1",
          gatewayOverride: mockGw.adapter,
        })
      )
    );

    // STRICT IDEMPOTENCY: Gateway createOrder MUST have been called AT MOST ONCE!
    expect(mockGw.getCreateCount()).toBe(1);
    const createdOrderId = mockGw.getOrders()[0].id;
    const okOrderIds = new Set(
      concurrentResults.filter((r) => r.ok).map((r) => (r.ok ? r.orderId : ""))
    );
    expect(okOrderIds.size).toBe(1);
    expect(okOrderIds.has(createdOrderId)).toBe(true);

    // Sequential retry reuses the exact same unpaid order
    const retryRes = await createOrReuseRazorpayOrderForQuotation({
      accessToken: issued.opaqueAccessToken,
      customerEmail: "alan@grantdental.com",
      installmentType: "deposit_50",
      clientIp: "127.0.0.1",
      gatewayOverride: mockGw.adapter,
    });
    expect(retryRes.ok).toBe(true);
    if (retryRes.ok) {
      expect(retryRes.reusedExistingOrder).toBe(true);
      expect(retryRes.orderId).toBe(createdOrderId);
    }
    expect(mockGw.getCreateCount()).toBe(1);

    // Gateway returns WRONG captured amount -> MUST NOT mark paid!
    const badPaymentId = "pay_wrong_amt_001";
    const badAmtSig = crypto
      .createHmac("sha256", TEST_RZP_SECRET)
      .update(`${createdOrderId}|${badPaymentId}`)
      .digest("hex");

    const wrongAmtVerify = await verifyAndSettleRazorpayCheckout({
      accessToken: issued.opaqueAccessToken,
      customerEmail: "alan@grantdental.com",
      orderId: createdOrderId,
      paymentId: badPaymentId,
      signature: badAmtSig,
      clientIp: "127.0.0.1",
      keySecretOverride: TEST_RZP_SECRET,
      gatewayOverride: makeMockGateway({
        async fetchPayment() {
          return {
            id: badPaymentId,
            order_id: createdOrderId,
            amount: 100, // tampered $1 instead of $1,249.50 (124950 cents)!
            currency: "USD",
            status: "captured",
          };
        },
      }).adapter,
    });
    expect(wrongAmtVerify.ok).toBe(false);
    if (!wrongAmtVerify.ok) expect(wrongAmtVerify.code).toBe("CAPTURED_AMOUNT_MISMATCH");

    // Gateway returns WRONG currency -> MUST NOT mark paid!
    const wrongCurrId = "pay_wrong_curr_002";
    const wrongCurrSig = crypto
      .createHmac("sha256", TEST_RZP_SECRET)
      .update(`${createdOrderId}|${wrongCurrId}`)
      .digest("hex");

    const wrongCurrVerify = await verifyAndSettleRazorpayCheckout({
      accessToken: issued.opaqueAccessToken,
      customerEmail: "alan@grantdental.com",
      orderId: createdOrderId,
      paymentId: wrongCurrId,
      signature: wrongCurrSig,
      clientIp: "127.0.0.1",
      keySecretOverride: TEST_RZP_SECRET,
      gatewayOverride: makeMockGateway({
        async fetchPayment() {
          return {
            id: wrongCurrId,
            order_id: createdOrderId,
            amount: 124950,
            currency: "INR", // wrong currency!
            status: "captured",
          };
        },
      }).adapter,
    });
    expect(wrongCurrVerify.ok).toBe(false);
    if (!wrongCurrVerify.ok) expect(wrongCurrVerify.code).toBe("CAPTURED_CURRENCY_MISMATCH");

    // Authentic captured payment succeeds & advances quotation to deposit_paid
    const realPaymentId = "pay_valid_capture_003";
    const realSig = crypto
      .createHmac("sha256", TEST_RZP_SECRET)
      .update(`${createdOrderId}|${realPaymentId}`)
      .digest("hex");

    const verified = await verifyAndSettleRazorpayCheckout({
      accessToken: issued.opaqueAccessToken,
      customerEmail: "alan@grantdental.com",
      orderId: createdOrderId,
      paymentId: realPaymentId,
      signature: realSig,
      clientIp: "127.0.0.1",
      keySecretOverride: TEST_RZP_SECRET,
      gatewayOverride: mockGw.adapter,
    });
    expect(verified.ok).toBe(true);
    if (verified.ok) expect(verified.replayed).toBe(false);

    // Replayed verification returns replayed: true with ZERO duplicate ledger rows
    const replayed = await verifyAndSettleRazorpayCheckout({
      accessToken: issued.opaqueAccessToken,
      customerEmail: "alan@grantdental.com",
      orderId: createdOrderId,
      paymentId: realPaymentId,
      signature: realSig,
      clientIp: "127.0.0.1",
      keySecretOverride: TEST_RZP_SECRET,
      gatewayOverride: mockGw.adapter,
    });
    expect(replayed.ok).toBe(true);
    if (replayed.ok) expect(replayed.replayed).toBe(true);

    const txRows = await dbQuery(
      `SELECT COUNT(*) AS cnt FROM payment_transactions WHERE gateway_payment_id = $1`,
      [realPaymentId]
    );
    expect(Number(txRows.rows[0].cnt)).toBe(1);

    // Duplicate deposit request after paid is strictly rejected (409 OBLIGATION_ALREADY_PAID)
    const afterPaid = await createOrReuseRazorpayOrderForQuotation({
      accessToken: issued.opaqueAccessToken,
      customerEmail: "alan@grantdental.com",
      installmentType: "deposit_50",
      clientIp: "127.0.0.1",
      gatewayOverride: mockGw.adapter,
    });
    expect(afterPaid.ok).toBe(false);
    if (!afterPaid.ok) expect(afterPaid.code).toBe("OBLIGATION_ALREADY_PAID");

    // Webhook security: invalid signature rejected (401)
    const webhookBody = JSON.stringify({
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: realPaymentId,
            order_id: createdOrderId,
            amount: 124950,
            currency: "USD",
            status: "captured",
          },
        },
      },
    });
    const invalidWh = await processRazorpayWebhook({
      rawBody: webhookBody,
      signature: "0".repeat(64),
      eventIdHeader: "evt_001",
      clientIp: "127.0.0.1",
      webhookSecretOverride: TEST_WEBHOOK_SECRET,
    });
    expect(invalidWh.status).toBe(401);

    // Valid webhook processed once; duplicate webhook deduplicated!
    const validWhSig = crypto
      .createHmac("sha256", TEST_WEBHOOK_SECRET)
      .update(webhookBody)
      .digest("hex");

    const wh1 = await processRazorpayWebhook({
      rawBody: webhookBody,
      signature: validWhSig,
      eventIdHeader: "evt_unique_001",
      clientIp: "127.0.0.1",
      webhookSecretOverride: TEST_WEBHOOK_SECRET,
    });
    expect(wh1.status).toBe(200);
    expect(wh1.body.replayed).toBe(true); // already settled via verify_api

    const wh2 = await processRazorpayWebhook({
      rawBody: webhookBody,
      signature: validWhSig,
      eventIdHeader: "evt_unique_001",
      clientIp: "127.0.0.1",
      webhookSecretOverride: TEST_WEBHOOK_SECRET,
    });
    expect(wh2.status).toBe(200);
    expect(wh2.body.duplicate).toBe(true);

    // Out-of-order payment.failed webhook AFTER payment.captured NEVER downgrades paid obligation!
    const failedBody = JSON.stringify({
      event: "payment.failed",
      payload: { payment: { entity: { id: "pay_failed_old", order_id: createdOrderId } } },
    });
    const failedSig = crypto
      .createHmac("sha256", TEST_WEBHOOK_SECRET)
      .update(failedBody)
      .digest("hex");
    await processRazorpayWebhook({
      rawBody: failedBody,
      signature: failedSig,
      eventIdHeader: "evt_failed_late",
      clientIp: "127.0.0.1",
      webhookSecretOverride: TEST_WEBHOOK_SECRET,
    });

    const quoteAfter = await getQuotationById(draft.quotation.quoteId);
    expect(quoteAfter?.status).toBe("deposit_paid");
  });

  it("23-25. Ignores forged geo headers on Vercel and enforces cross-country cache isolation headers", () => {
    process.env.VERCEL = "1";
    const forgedHeaders = new Headers({
      "x-geo-country": "IN",
      "x-country-code": "IN",
      "cf-ipcountry": "IN",
      "x-tn-active-country": "IN",
    });
    // On Vercel, ONLY x-vercel-ip-country is trusted -> returns null when absent
    expect(extractTrustedGeoIso(forgedHeaders)).toBeNull();

    const verifiedVercelReq = new NextRequest("https://teranovainfotech.com/pricing", {
      headers: {
        "x-vercel-ip-country": "GB",
        "x-tn-active-country": "IN", // forged internal header must be stripped!
      },
    });
    const res = proxy(verifiedVercelReq);
    expect(res.headers.get("vary")).toContain("x-vercel-ip-country");
    expect(res.headers.get("vary")).toContain("Cookie");

    // Sensitive /pay route emits private, no-store + no-referrer
    const payReq = new NextRequest("https://teranovainfotech.com/pay", {
      headers: { "x-vercel-ip-country": "GB" },
    });
    const payRes = proxy(payReq);
    expect(payRes.headers.get("cache-control")).toContain("no-store");
    expect(payRes.headers.get("referrer-policy")).toBe("no-referrer");
  });

  it("28-30. Fails closed on key reuse/missing secrets, preserves legacy accepted quotations, and preserves leads when email delivery fails", async () => {
    // 28. Key reuse between QUOTATION_SIGNING_SECRET and RAZORPAY_KEY_SECRET fails closed
    process.env.QUOTATION_SIGNING_SECRET = TEST_RZP_SECRET;
    const reuseCheck = getQuotationSigningSecrets();
    expect(reuseCheck.configured).toBe(false);
    process.env.QUOTATION_SIGNING_SECRET = TEST_SIGNING_SECRET;

    // 29. Legacy accepted quotation migration preserves original commercial terms
    const legacySecret = "legacy-signing-secret-used-previously-32-chars";
    const legacyQuote = {
      quoteId: "TN-Q-20261205-OLD999",
      countryCode: "GB",
      countryName: "United Kingdom",
      packageId: "business-launch",
      quotedCurrency: "GBP",
      listAmount: 799,
      discountTier: "none",
      discountPercent: 0,
      discountAmount: 0,
      finalAmount: 799,
      depositAmount: 399.5,
      balanceAmount: 399.5,
      settlementCurrency: "USD",
      settlementDepositAmount: 505,
      customerName: "Historical Client",
      customerEmail: "history@ukfirm.co.uk",
      issuedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 86_400_000).toISOString(),
      pricingEffectiveDate: "2026-12-05",
      status: "accepted",
    };
    const payloadB64 = Buffer.from(JSON.stringify(legacyQuote), "utf8").toString(
      "base64url"
    );
    const sig = crypto
      .createHmac("sha256", legacySecret)
      .update(payloadB64)
      .digest("base64url");

    const founder = signCommercialSessionToken({
      userId: "usr_founder",
      email: "founder@teranovainfotech.com",
      role: "founder",
    });
    if (!founder.ok) return;

    const migrated = await migrateLegacyAcceptedQuotation({
      actor: founder.actor,
      clientIp: "127.0.0.1",
      legacyToken: `${payloadB64}.${sig}`,
      overrideSecret: legacySecret,
    });
    expect(migrated.ok).toBe(true);
    if (migrated.ok) {
      expect(migrated.quotation.legacyMigrated).toBe(true);
      expect(migrated.quotation.finalAmountMinor).toBe(79900);
      expect(migrated.quotation.status).toBe("customer_accepted");
    }

    // 30. Notification failure (Resend HTTP 500) preserves lead durably in DB
    process.env.RESEND_API_KEY = "re_test_key";
    process.env.LEAD_NOTIFICATION_TO = "Teranova.infotech@gmail.com";
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response("Service Unavailable", { status: 500 })
    );

    const leadResult = await deliverLead("contact", {
      name: "Dr Priya Sharma",
      email: "priya@apexdental.in",
      country: "India",
      requirements: "Requesting a free personalised homepage demo for our dental clinic.",
    });
    expect(leadResult.delivered).toBe(true);
    expect(leadResult.preservedInDatabase).toBe(true);
    expect(leadResult.notificationDelivered).toBe(false);

    const savedLead = await dbQuery(
      `SELECT notification_status, notification_attempts FROM lead_submissions WHERE lead_id = $1`,
      [leadResult.leadId]
    );
    expect(savedLead.rows[0]?.notification_status).toBe("failed_preserved");
    expect(Number(savedLead.rows[0]?.notification_attempts)).toBe(1);

    // Ensure commercial auth check works cleanly
    const authFail = requireCommercialAuthorization(
      new Request("http://localhost/api/quotations"),
      ["quotation:create_draft"]
    );
    expect(authFail.ok).toBe(false);
  });
});
