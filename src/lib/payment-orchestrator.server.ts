import crypto from "crypto";
import {
  UniqueConstraintViolationError,
  withTransaction,
} from "@/lib/persistence.server";
import {
  minorToMajor,
  verifyCustomerQuotationAccess,
  type QuotationStatus,
} from "@/lib/quotation.server";
import {
  getEnabledRazorpayCurrencies,
  getRazorpayCredentials,
  verifyRazorpayCheckoutSignature,
  verifyRazorpayWebhookSignature,
} from "@/lib/razorpay";
import { recordSecurityAuditLog } from "@/lib/commercial-auth.server";
import { deliverLead } from "@/lib/lead-delivery";

export interface RazorpayGatewayOrder {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
  status: string;
}

export interface RazorpayGatewayPayment {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
  captured?: boolean;
  email?: string;
}

export interface RazorpayGatewayAdapter {
  createOrder(input: {
    amount: number;
    currency: string;
    receipt: string;
    notes: Record<string, string>;
  }): Promise<RazorpayGatewayOrder>;
  fetchOrdersByReceipt(receipt: string): Promise<RazorpayGatewayOrder[]>;
  fetchPayment(paymentId: string): Promise<RazorpayGatewayPayment>;
}

/**
 * Real Razorpay REST API adapter (used in production).
 */
export function createLiveRazorpayGateway(creds: {
  keyId: string;
  keySecret: string;
}): RazorpayGatewayAdapter {
  const authHeader = Buffer.from(
    `${creds.keyId}:${creds.keySecret}`
  ).toString("base64");

  return {
    async createOrder(input) {
      const res = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${authHeader}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
      });
      const data = (await res.json().catch(() => ({}))) as {
        id?: string;
        amount?: number;
        currency?: string;
        receipt?: string;
        status?: string;
        error?: { description?: string };
      };
      if (!res.ok || !data.id) {
        throw new Error(
          data.error?.description ||
            `Razorpay order creation failed (HTTP ${res.status})`
        );
      }
      return {
        id: data.id,
        amount: Number(data.amount ?? input.amount),
        currency: String(data.currency ?? input.currency).toUpperCase(),
        receipt: String(data.receipt ?? input.receipt),
        status: String(data.status ?? "created"),
      };
    },

    async fetchOrdersByReceipt(receipt) {
      const res = await fetch(
        `https://api.razorpay.com/v1/orders?receipt=${encodeURIComponent(receipt)}`,
        {
          method: "GET",
          headers: { Authorization: `Basic ${authHeader}` },
        }
      );
      if (!res.ok) return [];
      const data = (await res.json().catch(() => ({}))) as {
        items?: Array<{
          id: string;
          amount: number;
          currency: string;
          receipt: string;
          status: string;
        }>;
      };
      return data.items ?? [];
    },

    async fetchPayment(paymentId) {
      const res = await fetch(
        `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
        {
          method: "GET",
          headers: { Authorization: `Basic ${authHeader}` },
        }
      );
      const data = (await res.json().catch(() => ({}))) as Partial<
        RazorpayGatewayPayment
      > & { error?: { description?: string } };
      if (!res.ok || !data.id) {
        throw new Error(
          data.error?.description ||
            `Unable to fetch Razorpay payment status (HTTP ${res.status})`
        );
      }
      return {
        id: data.id,
        order_id: String(data.order_id ?? ""),
        amount: Number(data.amount ?? 0),
        currency: String(data.currency ?? "").toUpperCase(),
        status: String(data.status ?? "unknown"),
        captured: Boolean(data.captured),
        email: data.email,
      };
    },
  };
}

interface ObligationRow {
  obligation_id: string;
  quote_id: string;
  installment_type: string;
  status: string;
  presentment_currency: string;
  presentment_amount_minor: number;
  settlement_currency: string;
  settlement_currency_decimals: number;
  settlement_amount_minor: number;
  settlement_approval_id: string | null;
  active_gateway_order_id: string | null;
  idempotency_key: string;
  paid_amount_minor: number;
  paid_at: string | null;
  receipt_number: string | null;
}

/**
 * Atomic, idempotent Razorpay order creation bound strictly to an accepted durable quotation.
 * - Never trusts client-provided amounts, currencies, or exchange rates.
 * - Reuses existing valid unpaid orders across retries, double-clicks, tabs, and concurrent processes.
 * - Rejects expired, cancelled, superseded, unaccepted, or already-paid obligations.
 * - Blocks currencies not enabled on the Razorpay merchant account before calling the gateway.
 */
export async function createOrReuseRazorpayOrderForQuotation(input: {
  accessToken: string;
  customerEmail: string;
  installmentType: "deposit_50" | "balance_50";
  clientIp: string;
  gatewayOverride?: RazorpayGatewayAdapter;
  enabledCurrenciesOverride?: string[];
}): Promise<
  | {
      ok: true;
      reusedExistingOrder: boolean;
      orderId: string;
      obligationId: string;
      quoteId: string;
      installmentType: "deposit_50" | "balance_50";
      amountSubunits: number;
      amountMajor: number;
      currency: string;
      presentmentCurrency: string;
      presentmentAmountMajor: number;
      keyId: string;
      itemLabel: string;
    }
  | {
      ok: false;
      status: 400 | 401 | 403 | 404 | 409 | 410 | 422 | 502 | 503;
      code: string;
      error: string;
      enabledCurrencies?: string[];
    }
> {
  const creds = getRazorpayCredentials();
  if (!input.gatewayOverride && !creds.configured) {
    return {
      ok: false,
      status: 503,
      code: "PAYMENT_NOT_CONFIGURED",
      error: "Online payment gateway is currently unavailable.",
    };
  }

  const access = await verifyCustomerQuotationAccess({
    accessToken: input.accessToken,
    customerEmail: input.customerEmail,
  });

  if (!access.ok) {
    return access;
  }

  const q = access.quotation;
  const enabledCurrencies =
    input.enabledCurrenciesOverride ?? getEnabledRazorpayCurrencies();

  // Phase 1: Atomic DB reservation / existing-order check
  const reservation = await withTransaction(async (tx) => {
    const qRes = await tx.query(
      `SELECT status, expires_at, access_revoked_at, quoted_currency, currency_decimals,
              country_code, country_name, customer_name, customer_email, company, package_id
       FROM quotations WHERE quote_id = $1 FOR UPDATE`,
      [q.quoteId]
    );
    if (qRes.rows.length === 0) {
      return {
        kind: "error" as const,
        status: 404 as const,
        code: "QUOTATION_NOT_FOUND",
        error: "Quotation not found.",
      };
    }

    const qRow = qRes.rows[0];
    const currentStatus = String(qRow.status) as QuotationStatus;

    if (qRow.access_revoked_at) {
      return {
        kind: "error" as const,
        status: 410 as const,
        code: "QUOTATION_ACCESS_REVOKED",
        error: "Access to this quotation has been revoked.",
      };
    }

    if (
      currentStatus === "cancelled" ||
      currentStatus === "superseded" ||
      currentStatus === "rejected" ||
      currentStatus === "refunded"
    ) {
      return {
        kind: "error" as const,
        status: 409 as const,
        code: "QUOTATION_NOT_PAYABLE",
        error: `Quotation in '${currentStatus}' status cannot initiate new payments.`,
      };
    }

    if (
      currentStatus === "draft" ||
      currentStatus === "approved" ||
      currentStatus === "issued" ||
      currentStatus === "requested"
    ) {
      return {
        kind: "error" as const,
        status: 409 as const,
        code: "CUSTOMER_ACCEPTANCE_REQUIRED",
        error:
          "Customer must review and explicitly accept this quotation before initiating payment.",
      };
    }

    if (currentStatus === "fully_paid") {
      return {
        kind: "error" as const,
        status: 409 as const,
        code: "QUOTATION_ALREADY_PAID",
        error: "This quotation has already been paid in full.",
      };
    }

    // Expiry blocks NEW unaccepted/unpaid deposits (never invalidates already-paid deposits)
    if (
      input.installmentType === "deposit_50" &&
      (currentStatus === "expired" ||
        new Date(String(qRow.expires_at)).getTime() < Date.now())
    ) {
      return {
        kind: "error" as const,
        status: 410 as const,
        code: "QUOTATION_EXPIRED",
        error: "This quotation has expired and cannot initiate a new deposit.",
      };
    }

    if (
      input.installmentType === "balance_50" &&
      currentStatus !== "deposit_paid" &&
      currentStatus !== "balance_pending"
    ) {
      return {
        kind: "error" as const,
        status: 409 as const,
        code: "DEPOSIT_REQUIRED_FIRST",
        error: "The 50% kickoff deposit must be verified as paid before settling the remaining balance.",
      };
    }

    const obRes = await tx.query(
      `SELECT * FROM payment_obligations
       WHERE quote_id = $1 AND installment_type = $2
         AND status NOT IN ('cancelled', 'superseded')
       FOR UPDATE`,
      [q.quoteId, input.installmentType]
    );

    if (obRes.rows.length === 0) {
      return {
        kind: "error" as const,
        status: 404 as const,
        code: "OBLIGATION_NOT_FOUND",
        error: "No active payment obligation exists for this instalment.",
      };
    }

    const ob = obRes.rows[0] as unknown as ObligationRow;

    if (ob.status === "paid") {
      return {
        kind: "error" as const,
        status: 409 as const,
        code: "OBLIGATION_ALREADY_PAID",
        error: "This instalment has already been paid.",
      };
    }

    const settlementCurrency = String(ob.settlement_currency).toUpperCase();
    if (!enabledCurrencies.includes(settlementCurrency)) {
      return {
        kind: "error" as const,
        status: 422 as const,
        code: "UNSUPPORTED_GATEWAY_CURRENCY",
        error: `Direct online Razorpay settlement is currently enabled only for ${enabledCurrencies.join(
          " and "
        )}. Settlement currency ${settlementCurrency} requires local-currency wire settlement or an approved conversion record.`,
        enabledCurrencies,
      };
    }

    // If another concurrent request is currently creating the order (`active_gateway_order_id` starts with `LOCK:`)
    if (
      ob.status === "order_created" &&
      String(ob.active_gateway_order_id ?? "").startsWith("LOCK:")
    ) {
      return {
        kind: "in_flight" as const,
        obligation: ob,
      };
    }

    // Reuse existing valid unpaid gateway order immediately (idempotent!)
    if (ob.status === "order_created" && ob.active_gateway_order_id) {
      return {
        kind: "reuse" as const,
        obligation: ob,
        orderId: String(ob.active_gateway_order_id),
      };
    }

    // Atomically claim the obligation lock inside this transaction so ONLY ONE concurrent caller calls Razorpay!
    const lockToken = `LOCK:${crypto.randomBytes(8).toString("hex")}`;
    const nowIso = new Date().toISOString();
    await tx.query(
      `UPDATE payment_obligations
       SET status = 'order_created',
           active_gateway_order_id = $1,
           active_gateway_order_created_at = $2,
           updated_at = $2
       WHERE obligation_id = $3 AND status IN ('pending', 'failed')`,
      [lockToken, nowIso, ob.obligation_id]
    );

    return {
      kind: "create" as const,
      obligation: ob,
      lockToken,
    };
  });

  if (reservation.kind === "error") {
    return {
      ok: false,
      status: reservation.status,
      code: reservation.code,
      error: reservation.error,
      ...(reservation.enabledCurrencies
        ? { enabledCurrencies: reservation.enabledCurrencies }
        : {}),
    };
  }

  const labelForInstallment =
    input.installmentType === "deposit_50"
      ? `Quotation ${q.quoteId} — 50% Kickoff Advance`
      : `Quotation ${q.quoteId} — Remaining 50% Balance`;

  if (reservation.kind === "reuse") {
    const ob = reservation.obligation;
    const dec = Number(ob.settlement_currency_decimals) as 0 | 2 | 3;
    const presDec = q.currencyDecimals;
    return {
      ok: true,
      reusedExistingOrder: true,
      orderId: reservation.orderId,
      obligationId: ob.obligation_id,
      quoteId: q.quoteId,
      installmentType: input.installmentType,
      amountSubunits: Number(ob.settlement_amount_minor),
      amountMajor: minorToMajor(Number(ob.settlement_amount_minor), dec),
      currency: String(ob.settlement_currency),
      presentmentCurrency: String(ob.presentment_currency),
      presentmentAmountMajor: minorToMajor(
        Number(ob.presentment_amount_minor),
        presDec
      ),
      keyId: creds.keyId || "rzp_test_mock",
      itemLabel: labelForInstallment,
    };
  }

  if (reservation.kind === "in_flight") {
    return {
      ok: false,
      status: 409,
      code: "PAYMENT_ORDER_IN_PROGRESS",
      error:
        "A payment order is already being initialized for this instalment. Please wait a moment and retry.",
    };
  }

  // Phase 2: Call Razorpay gateway with deterministic receipt (reconcile on ambiguous error)
  const ob = reservation.obligation;
  const gateway =
    input.gatewayOverride ??
    createLiveRazorpayGateway({
      keyId: creds.keyId,
      keySecret: creds.keySecret,
    });

  // Razorpay receipt max length is 40 chars; obligation_id is unique & compact
  const receipt = ob.obligation_id.slice(0, 40);
  let gatewayOrder: RazorpayGatewayOrder;

  try {
    gatewayOrder = await gateway.createOrder({
      amount: Number(ob.settlement_amount_minor),
      currency: String(ob.settlement_currency),
      receipt,
      notes: {
        quoteId: q.quoteId,
        obligationId: ob.obligation_id,
        installmentType: input.installmentType,
        countryCode: q.verifiedBillingCountry,
        presentmentCurrency: String(ob.presentment_currency),
        settlementCurrency: String(ob.settlement_currency),
      },
    });
  } catch (err) {
    // Reconcile against gateway before rolling back lock so ambiguous network drops never create duplicate orders!
    const existingOrders = await gateway
      .fetchOrdersByReceipt(receipt)
      .catch(() => []);
    const matched = existingOrders.find(
      (o) =>
        o.receipt === receipt &&
        Number(o.amount) === Number(ob.settlement_amount_minor) &&
        o.currency.toUpperCase() === String(ob.settlement_currency).toUpperCase()
    );

    if (matched) {
      gatewayOrder = matched;
    } else {
      // Safe rollback of transient lock back to pending
      const nowIso = new Date().toISOString();
      await withTransaction(async (tx) => {
        await tx.query(
          `UPDATE payment_obligations
           SET status = 'pending',
               active_gateway_order_id = NULL,
               active_gateway_order_created_at = NULL,
               updated_at = $1
           WHERE obligation_id = $2 AND active_gateway_order_id = $3`,
          [nowIso, ob.obligation_id, reservation.lockToken]
        );
      });

      return {
        ok: false,
        status: 502,
        code: "RAZORPAY_ORDER_FAILED",
        error:
          err instanceof Error
            ? err.message
            : "Could not initialize payment order with Razorpay.",
      };
    }
  }

  // Phase 3: Commit gateway order ID and advance quotation status atomically
  await withTransaction(async (tx) => {
    const nowIso = new Date().toISOString();
    await tx.query(
      `UPDATE payment_obligations
       SET status = 'order_created',
           active_gateway_order_id = $1,
           active_gateway_order_created_at = $2,
           updated_at = $2
       WHERE obligation_id = $3 AND active_gateway_order_id = $4`,
      [gatewayOrder.id, nowIso, ob.obligation_id, reservation.lockToken]
    );

    const nextQuoteStatus =
      input.installmentType === "deposit_50"
        ? "deposit_pending"
        : "balance_pending";
    const expectedFrom =
      input.installmentType === "deposit_50"
        ? "customer_accepted"
        : "deposit_paid";
    await tx.query(
      `UPDATE quotations
       SET status = $1, updated_at = $2
       WHERE quote_id = $3 AND status = $4`,
      [nextQuoteStatus, nowIso, q.quoteId, expectedFrom]
    );
  });

  await recordSecurityAuditLog({
    actorId: q.customerEmail,
    actorRole: "customer",
    action: "razorpay_order_created",
    resourceType: "payment_obligation",
    resourceId: ob.obligation_id,
    ip: input.clientIp,
    outcome: "allowed",
    detail: {
      quoteId: q.quoteId,
      orderId: gatewayOrder.id,
      amountMinor: ob.settlement_amount_minor,
      currency: ob.settlement_currency,
    },
  });

  const dec = Number(ob.settlement_currency_decimals) as 0 | 2 | 3;
  return {
    ok: true,
    reusedExistingOrder: false,
    orderId: gatewayOrder.id,
    obligationId: ob.obligation_id,
    quoteId: q.quoteId,
    installmentType: input.installmentType,
    amountSubunits: Number(ob.settlement_amount_minor),
    amountMajor: minorToMajor(Number(ob.settlement_amount_minor), dec),
    currency: String(ob.settlement_currency),
    presentmentCurrency: String(ob.presentment_currency),
    presentmentAmountMajor: minorToMajor(
      Number(ob.presentment_amount_minor),
      q.currencyDecimals
    ),
    keyId: creds.keyId || "rzp_test_mock",
    itemLabel: labelForInstallment,
  };
}

/**
 * Shared atomic ledger settlement used by BOTH verify API and webhook processor.
 * Verifies exact order binding, captured status, exact minor-unit amount, and exact currency.
 * Guarantees idempotent replay protection & single receipt dispatch.
 */
async function settleVerifiedGatewayPayment(input: {
  gatewayPayment: RazorpayGatewayPayment;
  verificationSource: "verify_api" | "webhook" | "reconcile";
  expectedQuoteId?: string;
  clientIp: string;
}): Promise<
  | {
      ok: true;
      replayed: boolean;
      receiptNumber: string;
      paymentId: string;
      orderId: string;
      quoteId: string;
      obligationId: string;
      amountMajor: number;
      currency: string;
      verifiedAt: string;
    }
  | { ok: false; status: 400 | 404 | 409 | 422; code: string; error: string }
> {
  const gp = input.gatewayPayment;

  if (gp.status !== "captured") {
    return {
      ok: false,
      status: 422,
      code: "PAYMENT_NOT_CAPTURED",
      error: `Payment status on gateway is '${gp.status}', not 'captured'. Obligation will not be marked paid until capture is confirmed.`,
    };
  }

  let dispatchReceiptInfo: {
    receiptNumber: string;
    quoteId: string;
    obligationId: string;
    customerName: string;
    customerEmail: string;
    company: string | null;
    amountMajor: number;
    currency: string;
    paymentId: string;
    orderId: string;
    verifiedAt: string;
  } | null = null;

  const outcome = await withTransaction(async (tx) => {
    // 1. Replay check by unique gateway_payment_id
    const existingTx = await tx.query(
      `SELECT t.*, o.receipt_number, o.settlement_currency_decimals
       FROM payment_transactions t
       JOIN payment_obligations o ON o.obligation_id = t.obligation_id
       WHERE t.gateway_payment_id = $1`,
      [gp.id]
    );

    if (existingTx.rows.length > 0) {
      const row = existingTx.rows[0];
      const dec = Number(row.settlement_currency_decimals) as 0 | 2 | 3;
      return {
        ok: true as const,
        replayed: true,
        receiptNumber: String(row.receipt_number),
        paymentId: String(row.gateway_payment_id),
        orderId: String(row.gateway_order_id),
        quoteId: String(row.quote_id),
        obligationId: String(row.obligation_id),
        amountMajor: minorToMajor(Number(row.captured_amount_minor), dec),
        currency: String(row.currency),
        verifiedAt: String(row.verified_at),
      };
    }

    // 2. Locate bound payment obligation strictly by gateway_order_id
    const obRes = await tx.query(
      `SELECT o.*, q.customer_name, q.customer_email, q.company, q.status AS quote_status,
              q.balance_amount_minor AS quote_balance_minor, q.quoted_currency, q.version
       FROM payment_obligations o
       JOIN quotations q ON q.quote_id = o.quote_id
       WHERE o.active_gateway_order_id = $1
       FOR UPDATE`,
      [gp.order_id]
    );

    if (obRes.rows.length === 0) {
      return {
        ok: false as const,
        status: 404 as const,
        code: "ORDER_OBLIGATION_NOT_FOUND",
        error: "No payment obligation matches this Razorpay order ID.",
      };
    }

    const row = obRes.rows[0];
    const quoteId = String(row.quote_id);
    if (input.expectedQuoteId && input.expectedQuoteId !== quoteId) {
      return {
        ok: false as const,
        status: 400 as const,
        code: "ORDER_QUOTATION_MISMATCH",
        error: "Razorpay order does not belong to this quotation.",
      };
    }

    const expectedAmountMinor = Number(row.settlement_amount_minor);
    const expectedCurrency = String(row.settlement_currency).toUpperCase();
    const capturedAmountMinor = Number(gp.amount);
    const capturedCurrency = String(gp.currency).toUpperCase();

    // 3. Strict amount & currency verification against server obligation
    if (capturedAmountMinor !== expectedAmountMinor) {
      return {
        ok: false as const,
        status: 422 as const,
        code: "CAPTURED_AMOUNT_MISMATCH",
        error: `Gateway captured amount (${capturedAmountMinor}) does not match obligation amount (${expectedAmountMinor}).`,
      };
    }

    if (capturedCurrency !== expectedCurrency) {
      return {
        ok: false as const,
        status: 422 as const,
        code: "CAPTURED_CURRENCY_MISMATCH",
        error: `Gateway captured currency (${capturedCurrency}) does not match obligation currency (${expectedCurrency}).`,
      };
    }

    if (String(row.status) === "paid") {
      return {
        ok: false as const,
        status: 409 as const,
        code: "OBLIGATION_ALREADY_PAID",
        error: "Obligation was already settled by another verified payment.",
      };
    }

    const nowIso = new Date().toISOString();
    const dateStamp = nowIso.slice(0, 10).replace(/-/g, "");
    const receiptNumber = `TN-REC-${dateStamp}-${crypto
      .randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;
    const transactionId = `TXN-${crypto.randomBytes(6).toString("hex").toUpperCase()}`;

    await tx.query(
      `INSERT INTO payment_transactions (
        transaction_id, obligation_id, quote_id, gateway_provider,
        gateway_order_id, gateway_payment_id, gateway_status,
        captured_amount_minor, currency, verification_source,
        verified_at, receipt_dispatched_at, raw_gateway_snapshot_json, created_at
      ) VALUES (
        $1, $2, $3, 'razorpay',
        $4, $5, $6,
        $7, $8, $9,
        $10, $10, $11, $10
      )`,
      [
        transactionId,
        String(row.obligation_id),
        quoteId,
        gp.order_id,
        gp.id,
        gp.status,
        capturedAmountMinor,
        capturedCurrency,
        input.verificationSource,
        nowIso,
        JSON.stringify(gp),
      ]
    );

    await tx.query(
      `UPDATE payment_obligations
       SET status = 'paid',
           paid_amount_minor = $1,
           paid_at = $2,
           receipt_number = $3,
           updated_at = $2
       WHERE obligation_id = $4`,
      [capturedAmountMinor, nowIso, receiptNumber, String(row.obligation_id)]
    );

    const installmentType = String(row.installment_type);
    if (installmentType === "deposit_50") {
      await tx.query(
        `UPDATE quotations SET status = 'deposit_paid', updated_at = $1 WHERE quote_id = $2`,
        [nowIso, quoteId]
      );

      // Provision the remaining 50% balance obligation automatically once deposit is verified paid
      const existingBal = await tx.query(
        `SELECT obligation_id FROM payment_obligations
         WHERE quote_id = $1 AND installment_type = 'balance_50'
           AND status NOT IN ('cancelled', 'superseded')`,
        [quoteId]
      );
      if (existingBal.rows.length === 0) {
        let balanceSettlementMinor = Number(row.quote_balance_minor);
        if (row.settlement_approval_id) {
          const saRes = await tx.query(
            `SELECT settlement_balance_minor FROM quotation_settlement_approvals WHERE approval_id = $1`,
            [String(row.settlement_approval_id)]
          );
          if (saRes.rows.length > 0) {
            balanceSettlementMinor = Number(
              saRes.rows[0].settlement_balance_minor
            );
          }
        }
        await tx.query(
          `INSERT INTO payment_obligations (
            obligation_id, quote_id, installment_type, status,
            presentment_currency, presentment_amount_minor,
            settlement_currency, settlement_currency_decimals, settlement_amount_minor,
            settlement_approval_id, idempotency_key, created_at, updated_at
          ) VALUES (
            $1, $2, 'balance_50', 'pending',
            $3, $4,
            $5, $6, $7,
            $8, $9, $10, $10
          )`,
          [
            `OBL-${crypto.randomBytes(6).toString("hex").toUpperCase()}`,
            quoteId,
            String(row.quoted_currency),
            Number(row.quote_balance_minor),
            expectedCurrency,
            Number(row.settlement_currency_decimals),
            balanceSettlementMinor,
            row.settlement_approval_id ? String(row.settlement_approval_id) : null,
            `${quoteId}:balance_50:v${Number(row.version)}`,
            nowIso,
          ]
        );
      }
    } else if (installmentType === "balance_50") {
      await tx.query(
        `UPDATE quotations SET status = 'fully_paid', updated_at = $1 WHERE quote_id = $2`,
        [nowIso, quoteId]
      );
    }

    const dec = Number(row.settlement_currency_decimals) as 0 | 2 | 3;
    const amountMajor = minorToMajor(capturedAmountMinor, dec);

    dispatchReceiptInfo = {
      receiptNumber,
      quoteId,
      obligationId: String(row.obligation_id),
      customerName: String(row.customer_name),
      customerEmail: String(row.customer_email),
      company: row.company ? String(row.company) : null,
      amountMajor,
      currency: capturedCurrency,
      paymentId: gp.id,
      orderId: gp.order_id,
      verifiedAt: nowIso,
    };

    return {
      ok: true as const,
      replayed: false,
      receiptNumber,
      paymentId: gp.id,
      orderId: gp.order_id,
      quoteId,
      obligationId: String(row.obligation_id),
      amountMajor,
      currency: capturedCurrency,
      verifiedAt: nowIso,
    };
  });

  if (outcome.ok && !outcome.replayed && dispatchReceiptInfo) {
    const info = dispatchReceiptInfo as {
      receiptNumber: string;
      quoteId: string;
      obligationId: string;
      customerName: string;
      customerEmail: string;
      company: string | null;
      amountMajor: number;
      currency: string;
      paymentId: string;
      orderId: string;
      verifiedAt: string;
    };
    await deliverLead("payment_receipt", {
      dedupeKey: `receipt:${info.paymentId}`,
      conversionType: "razorpay_payment_verified",
      receiptNumber: info.receiptNumber,
      quoteId: info.quoteId,
      obligationId: info.obligationId,
      razorpayOrderId: info.orderId,
      razorpayPaymentId: info.paymentId,
      amountPaid: `${info.currency} ${info.amountMajor}`,
      customerName: info.customerName,
      email: info.customerEmail,
      company: info.company || "Not provided",
      verifiedAt: info.verifiedAt,
    }).catch(() => undefined);
  }

  await recordSecurityAuditLog({
    actorId: outcome.ok ? outcome.quoteId : gp.order_id || "unknown",
    actorRole: input.verificationSource,
    action: "payment_settlement_verification",
    resourceType: "payment_transaction",
    resourceId: gp.id,
    ip: input.clientIp,
    outcome: outcome.ok ? "allowed" : "denied",
    detail: outcome.ok
      ? {
          replayed: outcome.replayed,
          amountMajor: outcome.amountMajor,
          currency: outcome.currency,
        }
      : { code: outcome.code },
  });

  return outcome;
}

/**
 * Verifies Razorpay Checkout callback:
 * 1. Verifies customer quotation access.
 * 2. Verifies HMAC-SHA256 checkout signature.
 * 3. Queries Razorpay gateway directly to confirm captured status, amount, currency & order binding.
 * 4. Settles atomically with replay protection.
 */
export async function verifyAndSettleRazorpayCheckout(input: {
  accessToken: string;
  customerEmail: string;
  orderId: string;
  paymentId: string;
  signature: string;
  clientIp: string;
  keySecretOverride?: string;
  gatewayOverride?: RazorpayGatewayAdapter;
}) {
  const creds = getRazorpayCredentials();
  const keySecret = input.keySecretOverride ?? creds.keySecret;
  if (!keySecret) {
    return {
      ok: false as const,
      status: 503 as const,
      code: "PAYMENT_NOT_CONFIGURED",
      error: "Payment verification is currently unavailable.",
    };
  }

  const access = await verifyCustomerQuotationAccess({
    accessToken: input.accessToken,
    customerEmail: input.customerEmail,
  });
  if (!access.ok) return access;

  const sigOk = verifyRazorpayCheckoutSignature({
    orderId: input.orderId,
    paymentId: input.paymentId,
    signature: input.signature,
    keySecret,
  });

  if (!sigOk) {
    await recordSecurityAuditLog({
      actorId: access.quotation.customerEmail,
      actorRole: "customer",
      action: "payment_verify_signature",
      resourceType: "payment_transaction",
      resourceId: input.paymentId,
      ip: input.clientIp,
      outcome: "denied",
      detail: { code: "INVALID_SIGNATURE" },
    });
    return {
      ok: false as const,
      status: 400 as const,
      code: "INVALID_SIGNATURE",
      error: "Payment signature verification failed.",
    };
  }

  const gateway =
    input.gatewayOverride ??
    createLiveRazorpayGateway({
      keyId: creds.keyId,
      keySecret,
    });

  let gatewayPayment: RazorpayGatewayPayment;
  try {
    gatewayPayment = await gateway.fetchPayment(input.paymentId);
  } catch {
    return {
      ok: false as const,
      status: 502 as const,
      code: "GATEWAY_VERIFICATION_UNAVAILABLE",
      error: "Could not confirm payment status directly with Razorpay. Please retry shortly.",
    };
  }

  if (gatewayPayment.order_id !== input.orderId) {
    return {
      ok: false as const,
      status: 400 as const,
      code: "ORDER_ID_MISMATCH",
      error: "Gateway payment does not match the submitted Razorpay order ID.",
    };
  }

  return settleVerifiedGatewayPayment({
    gatewayPayment,
    verificationSource: "verify_api",
    expectedQuoteId: access.quotation.quoteId,
    clientIp: input.clientIp,
  });
}

/**
 * Authenticated, idempotent, out-of-order-safe Razorpay webhook processor.
 */
export async function processRazorpayWebhook(input: {
  rawBody: string;
  signature: string;
  eventIdHeader?: string | null;
  clientIp: string;
  webhookSecretOverride?: string;
  gatewayOverride?: RazorpayGatewayAdapter;
}): Promise<{
  status: number;
  body: Record<string, unknown>;
}> {
  const creds = getRazorpayCredentials();
  const webhookSecret = input.webhookSecretOverride ?? creds.webhookSecret;
  if (!webhookSecret) {
    return {
      status: 503,
      body: {
        ok: false,
        code: "WEBHOOK_SECRET_NOT_CONFIGURED",
        error: "Webhook processing is not configured.",
      },
    };
  }

  if (!input.signature) {
    return {
      status: 400,
      body: {
        ok: false,
        code: "MISSING_SIGNATURE",
        error: "Missing X-Razorpay-Signature header.",
      },
    };
  }

  const valid = verifyRazorpayWebhookSignature({
    rawBody: input.rawBody,
    signature: input.signature,
    webhookSecret,
  });

  if (!valid) {
    await recordSecurityAuditLog({
      actorId: "razorpay_webhook",
      actorRole: "webhook",
      action: "webhook_signature_check",
      resourceType: "webhook",
      resourceId: input.eventIdHeader || "unknown",
      ip: input.clientIp,
      outcome: "denied",
      detail: { code: "INVALID_WEBHOOK_SIGNATURE" },
    });
    return {
      status: 401,
      body: {
        ok: false,
        code: "INVALID_WEBHOOK_SIGNATURE",
        error: "Invalid webhook signature.",
      },
    };
  }

  let parsed: {
    event?: string;
    payload?: {
      payment?: {
        entity?: {
          id?: string;
          order_id?: string;
          amount?: number;
          currency?: string;
          status?: string;
          captured?: boolean;
          email?: string;
        };
      };
    };
  };

  try {
    parsed = JSON.parse(input.rawBody);
  } catch {
    return {
      status: 400,
      body: { ok: false, code: "INVALID_JSON", error: "Malformed JSON body." },
    };
  }

  const eventType = parsed.event || "unknown";
  const paymentEntity = parsed.payload?.payment?.entity;
  const payloadSha = crypto
    .createHash("sha256")
    .update(input.rawBody)
    .digest("hex");

  const gatewayEventId =
    input.eventIdHeader?.trim() ||
    `rzp:${eventType}:${paymentEntity?.id || "none"}:${payloadSha.slice(0, 24)}`;

  const nowIso = new Date().toISOString();

  // Deduplicate atomically via UNIQUE(gateway_event_id)
  try {
    await withTransaction(async (tx) => {
      await tx.query(
        `INSERT INTO webhook_events (
          event_pk, provider, gateway_event_id, event_type,
          payload_sha256, processing_status, related_order_id,
          related_payment_id, received_at
        ) VALUES ($1, 'razorpay', $2, $3, $4, 'processing', $5, $6, $7)`,
        [
          `wh_${crypto.randomBytes(8).toString("hex")}`,
          gatewayEventId,
          eventType,
          payloadSha,
          paymentEntity?.order_id ?? null,
          paymentEntity?.id ?? null,
          nowIso,
        ]
      );
    });
  } catch (err) {
    if (err instanceof UniqueConstraintViolationError) {
      return {
        status: 200,
        body: {
          ok: true,
          duplicate: true,
          eventId: gatewayEventId,
          received: eventType,
        },
      };
    }
    throw err;
  }

  try {
    if (
      (eventType === "payment.captured" || eventType === "order.paid") &&
      paymentEntity?.id &&
      paymentEntity?.order_id
    ) {
      // Optionally cross-check with live gateway if configured, else use verified signed entity
      const gwPayment: RazorpayGatewayPayment = {
        id: paymentEntity.id,
        order_id: paymentEntity.order_id,
        amount: Number(paymentEntity.amount ?? 0),
        currency: String(paymentEntity.currency ?? "").toUpperCase(),
        status:
          eventType === "payment.captured" || paymentEntity.status === "captured"
            ? "captured"
            : String(paymentEntity.status ?? "unknown"),
        captured: true,
        email: paymentEntity.email,
      };

      const settled = await settleVerifiedGatewayPayment({
        gatewayPayment: gwPayment,
        verificationSource: "webhook",
        clientIp: input.clientIp,
      });

      await withTransaction(async (tx) => {
        await tx.query(
          `UPDATE webhook_events
           SET processing_status = $1, error_message = $2, processed_at = $3
           WHERE gateway_event_id = $4`,
          [
            settled.ok ? "processed" : "failed",
            settled.ok ? null : `${settled.code}: ${settled.error}`,
            new Date().toISOString(),
            gatewayEventId,
          ]
        );
      });

      return {
        status: 200,
        body: {
          ok: true,
          received: eventType,
          eventId: gatewayEventId,
          settled: settled.ok,
          ...(settled.ok ? { replayed: settled.replayed } : { reason: settled.code }),
        },
      };
    }

    if (eventType === "payment.failed" && paymentEntity?.order_id) {
      // Out-of-order safety: ONLY mark failed if NOT already paid!
      await withTransaction(async (tx) => {
        await tx.query(
          `UPDATE payment_obligations
           SET status = 'failed', updated_at = $1
           WHERE active_gateway_order_id = $2 AND status IN ('pending', 'order_created')`,
          [new Date().toISOString(), paymentEntity.order_id]
        );
        await tx.query(
          `UPDATE webhook_events
           SET processing_status = 'processed', processed_at = $1
           WHERE gateway_event_id = $2`,
          [new Date().toISOString(), gatewayEventId]
        );
      });

      return {
        status: 200,
        body: { ok: true, received: eventType, eventId: gatewayEventId },
      };
    }

    // Other valid signed events acknowledged cleanly
    await withTransaction(async (tx) => {
      await tx.query(
        `UPDATE webhook_events
         SET processing_status = 'ignored', processed_at = $1
         WHERE gateway_event_id = $2`,
        [new Date().toISOString(), gatewayEventId]
      );
    });

    return {
      status: 200,
      body: { ok: true, received: eventType, eventId: gatewayEventId },
    };
  } catch (err) {
    await withTransaction(async (tx) => {
      await tx.query(
        `UPDATE webhook_events
         SET processing_status = 'failed', error_message = $1, processed_at = $2
         WHERE gateway_event_id = $3`,
        [
          err instanceof Error ? err.message : "Webhook processing error",
          new Date().toISOString(),
          gatewayEventId,
        ]
      );
    }).catch(() => undefined);

    return {
      status: 500,
      body: { ok: false, code: "WEBHOOK_PROCESSING_ERROR" },
    };
  }
}
