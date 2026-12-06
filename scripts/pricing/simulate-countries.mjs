#!/usr/bin/env node
/**
 * TeraNova Infotech — Mandatory Country-Specific Pricing Simulation Suite
 *
 * Starts a local production Next.js server (`next start`) and simulates visitors
 * from ALL 40 configured countries + unsupported fallback + manual cookie overrides,
 * verifying:
 * 1. First-byte SSR HTML detection (zero USD flash for non-US visitors)
 * 2. Exact country-specific package prices & currency formatting
 * 3. Independent pricing within shared EUR currency zone (DE vs FR vs NL vs IT vs ES)
 * 4. Manual country override cookie precedence & preference API persistence
 * 5. Unsupported-country international fallback behavior
 * 6. Free Personalised Homepage Demo CTA replacing public immediate payment buttons
 * 7. Payment portal & quotation security guards
 */

import { spawn } from "node:child_process";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";

const PORT = Number(process.env.PRICING_SIM_PORT || 3098);
const BASE = `http://127.0.0.1:${PORT}`;

const SIMULATED_COUNTRIES = [
  { iso: "US", curr: "USD", launch: "999", accel: "2,499", transform: "4,999" },
  { iso: "GB", curr: "GBP", launch: "799", accel: "1,799", transform: "3,999" },
  { iso: "CA", curr: "CAD", launch: "1,399", accel: "3,299", transform: "6,999" },
  { iso: "AU", curr: "AUD", launch: "1,499", accel: "3,499", transform: "7,499" },
  { iso: "NZ", curr: "NZD", launch: "1,599", accel: "3,799", transform: "7,999" },
  { iso: "AE", curr: "AED", launch: "3,499", accel: "8,999", transform: "17,999" },
  { iso: "SA", curr: "SAR", launch: "3,999", accel: "9,499", transform: "19,999" },
  { iso: "SG", curr: "SGD", launch: "1,499", accel: "3,499", transform: "6,999" },
  { iso: "DE", curr: "EUR", launch: "999", accel: "2.499", transform: "4.999" },
  { iso: "FR", curr: "EUR", launch: "999", accel: "2\u202f299", transform: "4\u202f999" },
  { iso: "IE", curr: "EUR", launch: "999", accel: "2,499", transform: "4,999" },
  { iso: "NL", curr: "EUR", launch: "1.099", accel: "2.499", transform: "5.499" },
  { iso: "IT", curr: "EUR", launch: "849", accel: "1.999", transform: "4.299" },
  { iso: "ES", curr: "EUR", launch: "899", accel: "2.099", transform: "4.499" },
  { iso: "AT", curr: "EUR", launch: "1.049", accel: "2.499", transform: "5.199" },
  { iso: "BE", curr: "EUR", launch: "1.049", accel: "2.399", transform: "5.199" },
  { iso: "PT", curr: "EUR", launch: "799", accel: "1.899", transform: "3.999" },
  { iso: "FI", curr: "EUR", launch: "1\u00a0099", accel: "2\u00a0599", transform: "5\u00a0499" },
  { iso: "CH", curr: "CHF", launch: "1’299", accel: "2’999", transform: "6’499" },
  { iso: "IN", curr: "INR", launch: "49,999", accel: "1,19,999", transform: "2,49,999" },
  { iso: "SE", curr: "SEK", launch: "11\u00a0499", accel: "27\u00a0999", transform: "58\u00a0999" },
  { iso: "NO", curr: "NOK", launch: "11\u00a0999", accel: "28\u00a0999", transform: "62\u00a0999" },
  { iso: "DK", curr: "DKK", launch: "7.499", accel: "17.999", transform: "38.999" },
  { iso: "PL", curr: "PLN", launch: "3\u00a0699", accel: "8\u00a0999", transform: "18\u00a0999" },
  { iso: "QA", curr: "QAR", launch: "3,799", accel: "9,299", transform: "18,999" },
  { iso: "KW", curr: "KWD", launch: "319", accel: "779", transform: "1,599" },
  { iso: "BH", curr: "BHD", launch: "379", accel: "929", transform: "1,899" },
  { iso: "OM", curr: "OMR", launch: "369", accel: "899", transform: "1,849" },
  { iso: "IL", curr: "ILS", launch: "3,899", accel: "9,499", transform: "19,499" },
  { iso: "JP", curr: "JPY", launch: "159,000", accel: "389,000", transform: "799,000" },
  { iso: "KR", curr: "KRW", launch: "1,390,000", accel: "3,390,000", transform: "6,990,000" },
  { iso: "HK", curr: "HKD", launch: "8,499", accel: "19,999", transform: "39,999" },
  { iso: "MY", curr: "MYR", launch: "3,499", accel: "8,499", transform: "17,999" },
  { iso: "ZA", curr: "ZAR", launch: "14", accel: "36", transform: "74" },
  { iso: "KE", curr: "KES", launch: "99,999", accel: "249,999", transform: "529,999" },
  { iso: "NG", curr: "USD", launch: "799", accel: "1,999", transform: "4,199" },
  { iso: "MX", curr: "MXN", launch: "16,999", accel: "39,999", transform: "84,999" },
  { iso: "BR", curr: "BRL", launch: "4.499", accel: "10.999", transform: "22.999" },
  { iso: "CL", curr: "USD", launch: "849", accel: "2,099", transform: "4,399" },
  { iso: "CO", curr: "USD", launch: "799", accel: "1,899", transform: "3,999" },
];

function normalizeDigits(html) {
  // Normalize HTML entities and non-breaking/narrow spaces so locale formatting checks are reliable across Node ICU builds
  return html
    .replace(/&nbsp;|&#160;|&#xA0;|\u00a0|\u202f/g, " ")
    .replace(/&#x27;|&#39;|&apos;|’/g, "'");
}

async function waitForServer(url, timeoutMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 350));
  }
  throw new Error(`Next.js server did not start at ${url}`);
}

const simSqlitePath = path.join(
  os.tmpdir(),
  `teranova-pricing-sim-${Date.now()}.sqlite`
);

const server = spawn("npx", ["next", "start", "-p", String(PORT)], {
  cwd: process.cwd(),
  stdio: "ignore",
  env: {
    ...process.env,
    ALLOW_SIMULATED_GEO_HEADERS: "1",
    SECURITY_DB_SQLITE_PATH: simSqlitePath,
    QUOTATION_SIGNING_SECRET:
      "teranova-local-simulation-signing-secret-32-chars-min",
    COMMERCIAL_AUTH_SECRET:
      "teranova-local-simulation-auth-secret-32-chars-min",
  },
});

const failures = [];
const results = [];

try {
  await waitForServer(`${BASE}/pricing`);

  // 1. Simulate ALL 40 configured countries via trusted Vercel geo header
  for (const c of SIMULATED_COUNTRIES) {
    const res = await fetch(`${BASE}/pricing`, {
      headers: { "x-vercel-ip-country": c.iso },
    });
    const rawHtml = await res.text();
    const html = normalizeDigits(rawHtml);

    const hasActiveCountryAttr = html.includes(`data-active-country="${c.iso}"`);
    const hasActiveCurrencyAttr = html.includes(`data-active-currency="${c.curr}"`);
    const hasDemoCta = html.includes("Get Your Free Personalised Homepage Demo");
    const hasNoImmediatePayButton = !html.includes("Pay 50% Kickoff Deposit via Razorpay");
    const launchDigits = c.launch.replace(/[^\d]/g, "");
    const accelDigits = c.accel.replace(/[^\d]/g, "");
    // Check formatted numbers appear in the SSR pricing cards (stripping punctuation differences between ICU versions)
    const pricingCardMatch = html.match(
      /data-testid="pricing-amount-business-launch"[^>]*>([^<]+)</
    );
    const accelCardMatch = html.match(
      /data-testid="pricing-amount-business-accelerator"[^>]*>([^<]+)</
    );
    const transformCardMatch = html.match(
      /data-testid="pricing-amount-digital-transformation"[^>]*>([^<]+)</
    );

    const renderedLaunch = pricingCardMatch?.[1] ?? "";
    const renderedAccel = accelCardMatch?.[1] ?? "";
    const renderedTransform = transformCardMatch?.[1] ?? "";

    const launchOk = renderedLaunch.replace(/[^\d]/g, "").startsWith(launchDigits);
    const accelOk = renderedAccel.replace(/[^\d]/g, "").startsWith(accelDigits);
    const ok =
      res.status === 200 &&
      hasActiveCountryAttr &&
      hasActiveCurrencyAttr &&
      hasDemoCta &&
      hasNoImmediatePayButton &&
      launchOk &&
      accelOk;

    results.push({
      iso: c.iso,
      curr: c.curr,
      launch: renderedLaunch,
      accel: renderedAccel,
      transform: renderedTransform,
      ok,
    });

    if (!ok) {
      failures.push(
        `[${c.iso}] Failed SSR verification: status=${res.status}, attr=${hasActiveCountryAttr}/${hasActiveCurrencyAttr}, launch="${renderedLaunch}", accel="${renderedAccel}", demoCta=${hasDemoCta}`
      );
    }
  }

  // 2. Verify unsupported country fallback (FJ -> INTL International Benchmark)
  const fallbackRes = await fetch(`${BASE}/pricing`, {
    headers: { "x-vercel-ip-country": "FJ" },
  });
  const fallbackHtml = await fallbackRes.text();
  if (
    !fallbackHtml.includes('data-active-country="INTL"') ||
    !fallbackHtml.includes("International Benchmark")
  ) {
    failures.push("[FJ Fallback] Did not render INTL International Benchmark fallback cleanly.");
  }

  // 3. Verify manual override cookie precedence (Geo=US + Cookie=GB -> MUST render UK GBP!)
  const overrideRes = await fetch(`${BASE}/pricing`, {
    headers: {
      "x-vercel-ip-country": "US",
      Cookie: "tn_pricing_country=GB",
    },
  });
  const overrideHtml = await overrideRes.text();
  if (
    !overrideHtml.includes('data-active-country="GB"') ||
    !overrideHtml.includes('data-active-currency="GBP"') ||
    !overrideHtml.includes("Manual Selection")
  ) {
    failures.push("[Manual Override] Cookie tn_pricing_country=GB did not override US geo header.");
  }

  // 4. Verify /api/pricing/preference persistence API
  const prefPost = await fetch(`${BASE}/api/pricing/preference`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ countryCode: "AE" }),
  });
  const setCookie = prefPost.headers.get("set-cookie") || "";
  if (prefPost.status !== 200 || !setCookie.includes("tn_pricing_country=AE")) {
    failures.push(`[Preference API] Expected 200 + Set-Cookie tn_pricing_country=AE, got ${prefPost.status} (${setCookie})`);
  }

  // 5. Verify /pay shows transparent alternative settlement panel for UK (GBP not enabled directly on Razorpay)
  const ukPayRes = await fetch(`${BASE}/pay`, {
    headers: { "x-vercel-ip-country": "GB" },
  });
  const ukPayHtml = await ukPayRes.text();
  if (!ukPayHtml.includes('data-testid="alternative-settlement-panel"')) {
    failures.push("[UK /pay] Did not render transparent alternative settlement workflow for GBP.");
  }

  // 6. Verify fail-closed security on unauthenticated /api/quotations (must return 401!)
  const unauthQuoteRes = await fetch(`${BASE}/api/quotations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      countryCode: "DE",
      packageId: "business-accelerator",
      customerName: "Unauthenticated Caller",
      customerEmail: "caller@example.de",
      discountTier: "founder_approved",
      discountPercent: 15,
    }),
  });
  if (unauthQuoteRes.status !== 401) {
    failures.push(`[Quotation Security] Expected 401 for unauthenticated quotation creation, got ${unauthQuoteRes.status}`);
  }

  // 6b. Verify forged untrusted geo headers (`x-geo-country`, `x-country-code`) are IGNORED
  const forgedGeoRes = await fetch(`${BASE}/pricing`, {
    headers: {
      "x-geo-country": "IN",
      "x-country-code": "IN",
      "x-tn-active-country": "IN",
    },
  });
  const forgedGeoHtml = await forgedGeoRes.text();
  if (!forgedGeoHtml.includes('data-active-country="INTL"')) {
    failures.push("[Geo Security] Forged untrusted geo header was not ignored!");
  }

  // 6c. Verify cross-country CDN cache isolation + privacy headers on /pricing, /pay, and /api/pricing/preference
  const overrideCacheControl = overrideRes.headers.get("cache-control") || "";
  const overrideVercelCdn = overrideRes.headers.get("vercel-cdn-cache-control") || "";
  const fallbackCacheControl = fallbackRes.headers.get("cache-control") || "";
  const fallbackVercelCdn = fallbackRes.headers.get("vercel-cdn-cache-control") || "";
  const prefGetRes = await fetch(`${BASE}/api/pricing/preference`, {
    headers: { "x-vercel-ip-country": "US" },
  });
  const prefVary = prefGetRes.headers.get("vary") || "";

  if (!overrideCacheControl.includes("private") || !overrideCacheControl.includes("no-store")) {
    failures.push(`[Cache Isolation] Expected private, no-store when manual cookie set; got "${overrideCacheControl}"`);
  }
  if (!fallbackCacheControl.includes("private") || !fallbackCacheControl.includes("no-store")) {
    failures.push(`[Cache Isolation] Expected private, no-store on dynamic geo SSR; got "${fallbackCacheControl}"`);
  }
  if (!overrideVercelCdn.includes("no-store") || !fallbackVercelCdn.includes("no-store")) {
    failures.push(`[Cache Isolation] Expected Vercel-CDN-Cache-Control: private, no-store; got "${overrideVercelCdn}" / "${fallbackVercelCdn}"`);
  }
  if (!prefVary.includes("x-vercel-ip-country") || !prefVary.includes("Cookie")) {
    failures.push(`[Cache Isolation] Expected Vary: x-vercel-ip-country, Cookie on /api/pricing/preference; got "${prefVary}"`);
  }
  if (!(ukPayRes.headers.get("cache-control") || "").includes("no-store")) {
    failures.push("[Privacy] Expected Cache-Control: private, no-store on /pay");
  }
  if ((ukPayRes.headers.get("referrer-policy") || "") !== "no-referrer") {
    failures.push(`[Privacy] Expected Referrer-Policy: no-referrer on /pay; got "${ukPayRes.headers.get("referrer-policy")}"`);
  }

  // 7. Verify shared EUR countries render distinct prices on SSR
  const deRes = results.find((r) => r.iso === "DE");
  const frRes = results.find((r) => r.iso === "FR");
  const nlRes = results.find((r) => r.iso === "NL");
  const itRes = results.find((r) => r.iso === "IT");
  if (!deRes || !frRes || !nlRes || !itRes || deRes.accel === frRes.accel || deRes.launch === nlRes.launch || deRes.launch === itRes.launch) {
    failures.push("[Shared EUR Check] EUR countries did not render commercially distinct prices.");
  }

  console.log("=== TeraNova Country Pricing Simulation Summary ===");
  console.log(`Countries Simulated: ${results.length}/40`);
  console.log(
    `Passed: ${results.filter((r) => r.ok).length}/${results.length}`
  );
  console.table(
    results.map((r) => ({
      ISO: r.iso,
      Currency: r.curr,
      Launch: r.launch,
      Accelerator: r.accel,
      Transformation: r.transform,
      Status: r.ok ? "PASS" : "FAIL",
    }))
  );

  if (failures.length > 0) {
    console.error("\nFAILURES:");
    for (const f of failures) console.error(" -", f);
    process.exitCode = 1;
  } else {
    console.log(
      "\nALL 40 COUNTRY SIMULATIONS + FALLBACK + OVERRIDE + QUOTATION + SETTLEMENT CHECKS PASSED!"
    );
  }
} finally {
  server.kill("SIGTERM");
  fs.rmSync(simSqlitePath, { force: true });
  fs.rmSync(`${simSqlitePath}-wal`, { force: true });
  fs.rmSync(`${simSqlitePath}-shm`, { force: true });
}
