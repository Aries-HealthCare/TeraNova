import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import {
  COMMERCIAL_SESSION_COOKIE,
  authenticateCommercialCredentials,
  recordSecurityAuditLog,
} from "@/lib/commercial-auth.server";

const loginSchema = z.object({
  email: z.string().trim().email().max(150),
  password: z.string().min(8).max(200),
});

export async function POST(request: Request) {
  const clientIp = extractClientIp(request);
  const limit = checkRateLimit(`commercial-auth:${clientIp}`, 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, code: "RATE_LIMITED", error: "Too many login attempts. Please wait." },
      {
        status: 429,
        headers: {
          "Retry-After": String(limit.retryAfterSeconds),
          "Cache-Control": "private, no-store, max-age=0",
        },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, code: "INVALID_JSON", error: "Invalid request payload." },
      { status: 400, headers: { "Cache-Control": "private, no-store, max-age=0" } }
    );
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, code: "VALIDATION_ERROR", error: "Invalid credentials format." },
      { status: 400, headers: { "Cache-Control": "private, no-store, max-age=0" } }
    );
  }

  const auth = authenticateCommercialCredentials(parsed.data);
  if (!auth.ok) {
    await recordSecurityAuditLog({
      actorId: parsed.data.email.toLowerCase(),
      actorRole: "anonymous",
      action: "commercial_login",
      resourceType: "session",
      resourceId: "login",
      ip: clientIp,
      outcome: "denied",
      detail: { code: auth.code },
    });
    return NextResponse.json(
      { ok: false, code: auth.code, error: auth.error },
      {
        status: auth.status,
        headers: { "Cache-Control": "private, no-store, max-age=0" },
      }
    );
  }

  await recordSecurityAuditLog({
    actorId: auth.actor.userId,
    actorRole: auth.actor.role,
    action: "commercial_login",
    resourceType: "session",
    resourceId: auth.actor.sessionId,
    ip: clientIp,
    outcome: "allowed",
  });

  const response = NextResponse.json(
    {
      ok: true,
      actor: {
        userId: auth.actor.userId,
        email: auth.actor.email,
        role: auth.actor.role,
        expiresAt: new Date(auth.actor.expiresAt).toISOString(),
      },
      token: auth.token,
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "private, no-store, max-age=0",
        "Referrer-Policy": "no-referrer",
      },
    }
  );

  response.cookies.set(COMMERCIAL_SESSION_COOKIE, auth.token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 14_400,
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json(
    { ok: true },
    { status: 200, headers: { "Cache-Control": "private, no-store, max-age=0" } }
  );
  response.cookies.set(COMMERCIAL_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
