#!/usr/bin/env node
/**
 * TeraNova Infotech — Multi-Instance Concurrency & Webhook Deduplication Test
 *
 * Spawns TWO independent production Next.js server processes (ports 3095 & 3096)
 * backed by the same shared transactional database file to prove that payment
 * idempotency and webhook deduplication do NOT rely on in-memory locks.
 */

import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const PORT_A = 3095;
const PORT_B = 3096;
const BASE_A = `http://127.0.0.1:${PORT_A}`;
const BASE_B = `http://127.0.0.1:${PORT_B}`;

const sharedDbPath = path.join(
  os.tmpdir(),
  `teranova-multiproc-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.sqlite`
);

const SIGNING_SECRET = "multiproc-dedicated-quotation-signing-secret-32-chars";
const AUTH_SECRET = "multiproc-dedicated-commercial-auth-secret-32-chars";
const WEBHOOK_SECRET = "multiproc-razorpay-webhook-secret-32-chars-minimum";

const salt = crypto.randomBytes(16).toString("hex");
const founderHash = `scrypt:${salt}:${crypto.scryptSync("FounderTest!2026", salt, 64).toString("hex")}`;

const sharedEnv = {
  ...process.env,
  SECURITY_DB_SQLITE_PATH: sharedDbPath,
  QUOTATION_SIGNING_SECRET: SIGNING_SECRET,
  COMMERCIAL_AUTH_SECRET: AUTH_SECRET,
  RAZORPAY_WEBHOOK_SECRET: WEBHOOK_SECRET,
  RAZORPAY_ENABLED_CURRENCIES: "USD,INR",
  COMMERCIAL_USERS_JSON: JSON.stringify([
    {
      userId: "usr_founder",
      email: "founder@teranovainfotech.com",
      role: "founder",
      passwordHash: founderHash,
    },
  ]),
};

async function waitForServer(url, timeoutMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status < 500) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Server did not become ready at ${url}`);
}

const serverA = spawn("npx", ["next", "start", "-p", String(PORT_A)], {
  cwd: process.cwd(),
  stdio: "ignore",
  env: sharedEnv,
});
const serverB = spawn("npx", ["next", "start", "-p", String(PORT_B)], {
  cwd: process.cwd(),
  stdio: "ignore",
  env: sharedEnv,
});

try {
  await Promise.all([
    waitForServer(`${BASE_A}/pricing`),
    waitForServer(`${BASE_B}/pricing`),
  ]);

  // 1. Authenticate Founder on Instance A
  const loginRes = await fetch(`${BASE_A}/api/commercial/auth/session`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "founder@teranovainfotech.com",
      password: "FounderTest!2026",
    }),
  });
  const loginData = await loginRes.json();
  if (loginRes.status !== 200 || !loginData.token) {
    throw new Error(`Founder login failed: ${JSON.stringify(loginData)}`);
  }

  // 2. Create Draft Quotation on Instance A
  const draftRes = await fetch(`${BASE_A}/api/quotations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${loginData.token}`,
    },
    body: JSON.stringify({
      countryCode: "US",
      verifiedBillingCountry: "US",
      packageId: "business-accelerator",
      customerName: "Concurrent Test Client",
      customerEmail: "concurrent@example.com",
      discountTier: "founder_approved",
      discountPercent: 10,
    }),
  });
  const draftData = await draftRes.json();
  if (draftRes.status !== 201 || draftData.quotation.status !== "draft") {
    throw new Error(`Draft creation failed: ${JSON.stringify(draftData)}`);
  }
  const quoteId = draftData.quotation.quoteId;

  // 3. Approve on Instance B & Issue on Instance A (proving cross-instance durable state!)
  const approveRes = await fetch(`${BASE_B}/api/quotations/${quoteId}/actions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${loginData.token}`,
    },
    body: JSON.stringify({ action: "approve" }),
  });
  if (approveRes.status !== 200) {
    throw new Error(`Cross-instance approve failed: ${approveRes.status}`);
  }

  const issueRes = await fetch(`${BASE_A}/api/quotations/${quoteId}/actions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${loginData.token}`,
    },
    body: JSON.stringify({ action: "issue" }),
  });
  const issueData = await issueRes.json();
  if (issueRes.status !== 200 || !issueData.accessToken) {
    throw new Error(`Issue failed: ${JSON.stringify(issueData)}`);
  }

  // 4. Fire 8 concurrent Customer Accept requests simultaneously across BOTH instances A & B!
  const acceptCalls = await Promise.all(
    Array.from({ length: 8 }).map((_, i) =>
      fetch(`${i % 2 === 0 ? BASE_A : BASE_B}/api/quotations/access`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "accept",
          accessToken: issueData.accessToken,
          customerEmail: "concurrent@example.com",
          acceptTerms: true,
        }),
      }).then((r) => r.json())
    )
  );
  const obligationIds = new Set(
    acceptCalls.filter((c) => c.ok).map((c) => c.depositObligationId)
  );
  if (obligationIds.size !== 1) {
    throw new Error(
      `Expected exactly 1 unique deposit obligation across 8 concurrent multi-instance accepts, got ${obligationIds.size}`
    );
  }

  // 5. Fire 10 simultaneous duplicate Razorpay webhooks across BOTH instances A & B!
  const webhookPayload = JSON.stringify({
    event: "payment.captured",
    payload: {
      payment: {
        entity: {
          id: "pay_multiproc_001",
          order_id: "order_nonexistent_test",
          amount: 112455,
          currency: "USD",
          status: "captured",
        },
      },
    },
  });
  const whSig = crypto
    .createHmac("sha256", WEBHOOK_SECRET)
    .update(webhookPayload)
    .digest("hex");

  const whResults = await Promise.all(
    Array.from({ length: 10 }).map((_, i) =>
      fetch(`${i % 2 === 0 ? BASE_A : BASE_B}/api/payments/razorpay/webhook`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-razorpay-signature": whSig,
          "x-razorpay-event-id": "evt_multiproc_dedupe_001",
        },
        body: webhookPayload,
      }).then((r) => r.json())
    )
  );

  const nonDuplicates = whResults.filter((r) => r.ok && !r.duplicate);
  const duplicates = whResults.filter((r) => r.ok && r.duplicate);

  if (nonDuplicates.length !== 1 || duplicates.length !== 9) {
    throw new Error(
      `Expected 1 primary + 9 deduplicated webhooks across 2 instances, got ${nonDuplicates.length} primary / ${duplicates.length} duplicate`
    );
  }

  console.log("=== Multi-Instance Concurrency & Deduplication Verification PASSED ===");
  console.log(`- Cross-instance quotation workflow (Instance A <-> Instance B): PASS (${quoteId})`);
  console.log(`- 8 concurrent accepts across 2 instances -> 1 atomic obligation: PASS (${Array.from(obligationIds)[0]})`);
  console.log(`- 10 concurrent identical webhooks across 2 instances -> 1 processed, 9 deduplicated: PASS`);
} finally {
  serverA.kill("SIGTERM");
  serverB.kill("SIGTERM");
  fs.rmSync(sharedDbPath, { force: true });
  fs.rmSync(`${sharedDbPath}-wal`, { force: true });
  fs.rmSync(`${sharedDbPath}-shm`, { force: true });
}
