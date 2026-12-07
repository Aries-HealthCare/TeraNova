#!/usr/bin/env node
/**
 * TeraNova Infotech — Automated Production HTML Technical & International SEO Validator
 *
 * Usage:
 *   node scripts/seo/validate-seo.mjs --mode=audit|validate|metadata|links|sitemap|hreflang|schema
 *
 * Inspects real rendered Next.js production HTML (`next start` on an isolated port,
 * or targets process.env.SEO_BASE_URL if supplied).
 */

import { spawn } from "node:child_process";

const args = process.argv.slice(2);
const modeArg = args.find((a) => a.startsWith("--mode="))?.split("=")[1] ?? "validate";
const VALID_MODES = new Set([
  "audit",
  "validate",
  "metadata",
  "links",
  "sitemap",
  "hreflang",
  "schema",
]);

if (!VALID_MODES.has(modeArg)) {
  console.error(`Unknown mode: ${modeArg}`);
  process.exit(2);
}

const PORT = Number(process.env.SEO_PORT || 3097);
const EXTERNAL_URL = process.env.SEO_BASE_URL?.trim()?.replace(/\/$/, "") || null;
const LOCAL_BASE = EXTERNAL_URL ?? `http://127.0.0.1:${PORT}`;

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
  throw new Error(`Next.js server did not become ready at ${url}`);
}

function decodeEntities(str = "") {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'");
}

function parseHtmlSeo(html) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeEntities(titleMatch[1].trim()) : "";

  const descMatch =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']description["']/i);
  const description = descMatch ? decodeEntities(descMatch[1].trim()) : "";

  const keywordsMatch = html.match(/<meta[^>]+name=["']keywords["'][^>]*>/i);
  const hasKeywordsMeta = Boolean(keywordsMatch);

  const robotsMatch =
    html.match(/<meta[^>]+name=["']robots["'][^>]+content=["']([^"']*)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']*)["'][^>]+name=["']robots["']/i);
  const robots = robotsMatch ? robotsMatch[1].toLowerCase() : "";

  const canonicalMatch =
    html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/i) ||
    html.match(/<link[^>]+href=["']([^"']*)["'][^>]+rel=["']canonical["']/i);
  const canonical = canonicalMatch ? canonicalMatch[1].trim() : "";

  const hreflangs = [];
  const linkTags = html.match(/<link\b[^>]*>/gi) ?? [];
  for (const tag of linkTags) {
    if (/rel=["']alternate["']/i.test(tag) && /hreflang=/i.test(tag)) {
      const hl = tag.match(/hreflang=["']([^"']+)["']/i)?.[1] ?? "";
      const href = tag.match(/href=["']([^"']+)["']/i)?.[1] ?? "";
      if (hl && href) hreflangs.push({ hreflang: hl, href });
    }
  }

  const h1Matches = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) ?? [];
  const h1Count = h1Matches.length;

  const jsonLdBlocks = [];
  const scriptRe = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = scriptRe.exec(html)) !== null) {
    jsonLdBlocks.push(m[1].trim());
  }

  const internalLinks = new Set();
  const aRe = /<a\b[^>]+href=["'](\/[^"'#?]*)/gi;
  let am;
  while ((am = aRe.exec(html)) !== null) {
    const clean = am[1].replace(/\/$/, "") || "/";
    if (!clean.startsWith("/_next") && !clean.startsWith("/images") && !clean.startsWith("/api")) {
      internalLinks.add(clean);
    }
  }

  return {
    title,
    description,
    hasKeywordsMeta,
    robots,
    canonical,
    hreflangs,
    h1Count,
    jsonLdBlocks,
    internalLinks: Array.from(internalLinks),
  };
}

let server = null;
if (!EXTERNAL_URL) {
  server = spawn("npx", ["next", "start", "-p", String(PORT)], {
    cwd: process.cwd(),
    stdio: "ignore",
  });
}

const errors = [];
const warnings = [];

try {
  await waitForServer(LOCAL_BASE);

  // 1. Fetch robots.txt and sitemap.xml
  const robotsRes = await fetch(`${LOCAL_BASE}/robots.txt`);
  const robotsTxt = await robotsRes.text();
  if (!robotsRes.ok || !robotsTxt.includes("Sitemap:")) {
    errors.push("robots.txt failed to return HTTP 200 or missing Sitemap directive.");
  }

  const llmsRes = await fetch(`${LOCAL_BASE}/llms.txt`);
  const llmsTxt = await llmsRes.text();
  if (!llmsRes.ok || !llmsTxt.includes("TeraNova Infotech")) {
    errors.push(`llms.txt failed to return HTTP 200 or brand summary (HTTP ${llmsRes.status}).`);
  }

  const sitemapRes = await fetch(`${LOCAL_BASE}/sitemap.xml`);
  const sitemapXml = await sitemapRes.text();
  if (!sitemapRes.ok) {
    errors.push(`sitemap.xml returned HTTP ${sitemapRes.status}`);
  }

  const locMatches = Array.from(sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((x) =>
    x[1].trim()
  );
  const lastmodMatches = Array.from(sitemapXml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)).map(
    (x) => x[1].trim()
  );

  if (locMatches.length === 0) {
    errors.push("sitemap.xml contains zero <loc> entries.");
  }

  const canonicalOrigin = locMatches[0] ? new URL(locMatches[0]).origin : "";
  const sitemapPaths = locMatches.map((u) => {
    const parsed = new URL(u);
    return parsed.pathname.replace(/\/$/, "") || "/";
  });

  // Check forbidden non-indexable paths in sitemap
  for (const p of sitemapPaths) {
    if (p.endsWith("/live")) {
      errors.push(`Sitemap should exclude non-indexable demo route: ${p}`);
    }
    if (p === "/seo-dashboard" || p === "/founder" || p === "/partnerships") {
      errors.push(`Sitemap should exclude internal/redirect route: ${p}`);
    }
  }

  // Crawl all sitemap pages
  const pageData = new Map();
  const inboundCounts = new Map(sitemapPaths.map((p) => [p, 0]));

  for (const p of sitemapPaths) {
    const res = await fetch(`${LOCAL_BASE}${p}`, { redirect: "manual" });
    if (res.status !== 200) {
      errors.push(`Sitemap URL ${p} returned HTTP ${res.status} (expected 200).`);
      continue;
    }
    const html = await res.text();
    const parsed = parseHtmlSeo(html);
    pageData.set(p, parsed);
    for (const target of parsed.internalLinks) {
      if (inboundCounts.has(target) && target !== p) {
        inboundCounts.set(target, (inboundCounts.get(target) ?? 0) + 1);
      }
    }
  }

  // Verify noindex protection on /portfolio/motionpeak-physiotherapy/live & /seo-dashboard
  const noindexExpectations = ["/portfolio/motionpeak-physiotherapy/live", "/seo-dashboard"];
  for (const np of noindexExpectations) {
    const res = await fetch(`${LOCAL_BASE}${np}`);
    if (res.ok) {
      const parsed = parseHtmlSeo(await res.text());
      if (!parsed.robots.includes("noindex")) {
        errors.push(`Expected noindex meta directive on ${np}, got "${parsed.robots}"`);
      }
    }
  }

  const runMetadata = modeArg === "metadata" || modeArg === "audit" || modeArg === "validate";
  const runHreflang = modeArg === "hreflang" || modeArg === "audit" || modeArg === "validate";
  const runSchema = modeArg === "schema" || modeArg === "audit" || modeArg === "validate";
  const runLinks = modeArg === "links" || modeArg === "audit" || modeArg === "validate";
  const runSitemap = modeArg === "sitemap" || modeArg === "audit" || modeArg === "validate";

  if (runSitemap) {
    const uniqueLocs = new Set(locMatches);
    if (uniqueLocs.size !== locMatches.length) {
      errors.push("Duplicate <loc> URLs found in sitemap.xml.");
    }
    if (lastmodMatches.length !== locMatches.length) {
      warnings.push("Some sitemap URLs are missing <lastmod> timestamps.");
    }
  }

  if (runMetadata) {
    const titlesSeen = new Map();
    const descsSeen = new Map();
    for (const [p, data] of pageData.entries()) {
      if (!data.title) {
        errors.push(`Missing <title> on ${p}`);
      } else if (titlesSeen.has(data.title)) {
        errors.push(`Duplicate <title> "${data.title}" on ${p} and ${titlesSeen.get(data.title)}`);
      } else {
        titlesSeen.set(data.title, p);
        if (data.title.length > 65) {
          errors.push(`Title too long (${data.title.length} chars > 65) on ${p}: "${data.title}"`);
        }
        if (/TeraNova Infotech.*TeraNova Infotech/i.test(data.title)) {
          errors.push(`Duplicate brand name in <title> on ${p}: "${data.title}"`);
        }
      }

      if (!data.description) {
        errors.push(`Missing meta description on ${p}`);
      } else if (descsSeen.has(data.description)) {
        errors.push(`Duplicate meta description on ${p} and ${descsSeen.get(data.description)}`);
      } else {
        descsSeen.set(data.description, p);
        if (data.description.length > 165) {
          errors.push(
            `Meta description too long (${data.description.length} chars > 165) on ${p}`
          );
        }
      }

      if (data.h1Count === 0) {
        errors.push(`Missing primary <h1> on ${p}`);
      } else if (data.h1Count > 1) {
        warnings.push(`Multiple <h1> elements (${data.h1Count}) on ${p}`);
      }

      const expectedCanonical = p === "/" ? canonicalOrigin : `${canonicalOrigin}${p}`;
      if (data.canonical.replace(/\/$/, "") !== expectedCanonical.replace(/\/$/, "")) {
        errors.push(
          `Canonical mismatch on ${p}: expected "${expectedCanonical}", got "${data.canonical}"`
        );
      }

      if (data.robots.includes("noindex")) {
        errors.push(`Indexable sitemap page ${p} unexpectedly has noindex.`);
      }

      if (data.hasKeywordsMeta) {
        warnings.push(`Obsolete meta keywords tag present on ${p}`);
      }
    }
  }

  if (runHreflang) {
    const marketPages = sitemapPaths.filter((p) => p === "/markets" || p.startsWith("/markets/"));
    const expectedXDefault = `${canonicalOrigin}/markets`;

    for (const [p, data] of pageData.entries()) {
      const isMarketCluster = p === "/markets" || p.startsWith("/markets/");
      if (!isMarketCluster && data.hreflangs.length > 0) {
        errors.push(
          `Hreflang leakage on non-localized route ${p} (${data.hreflangs.length} tags found).`
        );
      }

      if (isMarketCluster) {
        if (data.hreflangs.length < 2) {
          errors.push(`Market page ${p} missing reciprocal hreflang cluster.`);
          continue;
        }
        const map = new Map(data.hreflangs.map((h) => [h.hreflang, h.href]));
        if (map.get("x-default") !== expectedXDefault) {
          errors.push(
            `Market page ${p} x-default is "${map.get("x-default")}", expected "${expectedXDefault}".`
          );
        }

        const expectedSelfUrl = `${canonicalOrigin}${p}`;
        const hasSelf = Array.from(map.values()).includes(expectedSelfUrl);
        if (!hasSelf) {
          errors.push(`Market page ${p} missing self-referencing hreflang to ${expectedSelfUrl}.`);
        }

        for (const [code, href] of map.entries()) {
          if (code !== "x-default" && !/^en-[A-Z]{2}$/.test(code)) {
            errors.push(`Invalid or non-English hreflang "${code}" on ${p}`);
          }
          if (!href.startsWith("https://")) {
            errors.push(`Non-HTTPS hreflang target "${href}" on ${p}`);
          }
          const targetPath = new URL(href).pathname.replace(/\/$/, "") || "/";
          if (!marketPages.includes(targetPath)) {
            errors.push(`Hreflang target "${href}" on ${p} is not in valid market pages.`);
          }
        }
      }
    }
  }

  if (runSchema) {
    for (const [p, data] of pageData.entries()) {
      if (data.jsonLdBlocks.length === 0) {
        errors.push(`No JSON-LD structured data found on ${p}`);
        continue;
      }
      for (const raw of data.jsonLdBlocks) {
        let parsed;
        try {
          parsed = JSON.parse(raw);
        } catch (err) {
          errors.push(`Invalid JSON-LD syntax on ${p}: ${err.message}`);
          continue;
        }
        const serialized = JSON.stringify(parsed);
        if (serialized.includes('"ProfessionalService"') || serialized.includes('"LocalBusiness"')) {
          errors.push(
            `Disallowed LocalBusiness/ProfessionalService schema detected on ${p} (remote-first studio must not imply fake local offices).`
          );
        }
        if (serialized.includes('"AggregateRating"')) {
          errors.push(`Unexpected AggregateRating detected on ${p} (do not fabricate ratings).`);
        }
      }
    }
  }

  if (runLinks) {
    // Verify all internal links resolve to HTTP 200 or valid 307/308 redirect
    const allTargets = new Set();
    for (const data of pageData.values()) {
      for (const l of data.internalLinks) allTargets.add(l);
    }

    for (const target of allTargets) {
      if (pageData.has(target)) continue;
      const res = await fetch(`${LOCAL_BASE}${target}`, { redirect: "manual" });
      if (res.status >= 400) {
        errors.push(`Broken internal link "${target}" returned HTTP ${res.status}`);
      }
    }

    // Check orphan sitemap pages (0 inbound internal links, excluding "/")
    for (const [p, count] of inboundCounts.entries()) {
      if (p !== "/" && count === 0) {
        errors.push(`Orphan sitemap page with zero inbound internal links: ${p}`);
      }
    }
  }

  const summary = {
    mode: modeArg,
    baseUrl: canonicalOrigin || LOCAL_BASE,
    crawledSitemapUrls: sitemapPaths.length,
    errorCount: errors.length,
    warningCount: warnings.length,
    errors,
    warnings,
  };

  console.log(JSON.stringify(summary, null, 2));

  if (errors.length > 0) {
    process.exitCode = 1;
  }
} finally {
  if (server) server.kill("SIGTERM");
}
