import { NextResponse } from "next/server";
import { z } from "zod";
import {
  COUNTRY_PRICING_COOKIE_NAME,
  getCountryPricingByIso,
  isSupportedCountryIso,
} from "@/config/pricing-engine";
import { resolveServerPricingContext } from "@/lib/geo-pricing.server";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  Vary: "x-vercel-ip-country, Cookie",
} as const;

const preferenceSchema = z.object({
  countryCode: z.string().trim().min(2).max(4),
});

export async function GET() {
  const ctx = await resolveServerPricingContext();
  return NextResponse.json(
    {
      ok: true,
      activeIso: ctx.activeIso,
      detectedIso: ctx.detectedIso,
      detectedRawIso: ctx.detectedRawIso,
      source: ctx.source,
      isManualOverride: ctx.isManualOverride,
      isRestricted: ctx.isRestricted,
      enabledRazorpayCurrencies: ctx.enabledRazorpayCurrencies,
      pricing: ctx.pricing,
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}

export async function POST(request: Request) {
  const clientIp = extractClientIp(request);
  const limit = checkRateLimit(`pricing-pref:${clientIp}`, 60, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many preference updates." },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const parsed = preferenceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid ISO country code." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const normalized =
    parsed.data.countryCode.toUpperCase() === "UK"
      ? "GB"
      : parsed.data.countryCode.toUpperCase();

  if (!isSupportedCountryIso(normalized)) {
    return NextResponse.json(
      {
        ok: false,
        error: "Unsupported country code for manual pricing selection.",
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const pricing = getCountryPricingByIso(normalized);
  const response = NextResponse.json(
    {
      ok: true,
      activeIso: pricing.isoCode,
      pricing,
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );

  response.cookies.set(COUNTRY_PRICING_COOKIE_NAME, pricing.isoCode, {
    path: "/",
    maxAge: 60 * 60 * 24 * 180,
    sameSite: "lax",
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json(
    { ok: true, reset: true },
    { status: 200, headers: NO_STORE_HEADERS }
  );
  response.cookies.set(COUNTRY_PRICING_COOKIE_NAME, "", {
    path: "/",
    maxAge: 0,
    sameSite: "lax",
  });
  return response;
}
