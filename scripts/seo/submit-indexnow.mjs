#!/usr/bin/env node
/**
 * Submits all URLs from https://teranovainfotech.com/sitemap.xml to IndexNow
 * (notifies Bing, DuckDuckGo, Yandex, and AI search crawlers immediately).
 *
 * Usage: node scripts/seo/submit-indexnow.mjs
 */

const HOST = "teranovainfotech.com";
const KEY = "tn7c9e2a4b8f1d6c3e9a5b2d8f4a7c1e3";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_URL = `https://${HOST}/sitemap.xml`;

async function main() {
  const xmlRes = await fetch(SITEMAP_URL);
  if (!xmlRes.ok) {
    throw new Error(`Failed to fetch sitemap: HTTP ${xmlRes.status}`);
  }
  const xml = await xmlRes.text();
  const urlList = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g)).map((m) =>
    m[1].trim()
  );

  if (urlList.length === 0) {
    throw new Error("No URLs found in sitemap.xml");
  }

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList,
    }),
  });

  const body = await res.text().catch(() => "");
  console.log(`IndexNow response: HTTP ${res.status} for ${urlList.length} URLs`, body);
  if (!res.ok) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("IndexNow submission failed:", err);
  process.exit(1);
});
