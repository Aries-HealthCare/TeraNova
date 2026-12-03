interface BucketEntry {
  timestamps: number[];
}

const buckets = new Map<string, BucketEntry>();
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS_PER_WINDOW = 6;
const MIN_DWELL_MS = 1500; // Anti-bot minimum human interaction dwell time

export function extractClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

export function checkRateLimit(
  key: string,
  limit = MAX_REQUESTS_PER_WINDOW,
  windowMs = WINDOW_MS
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const entry = buckets.get(key) ?? { timestamps: [] };
  const active = entry.timestamps.filter((t) => now - t < windowMs);

  if (active.length >= limit) {
    const oldest = active[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    buckets.set(key, { timestamps: active });
    return { allowed: false, retryAfterSeconds };
  }

  active.push(now);
  buckets.set(key, { timestamps: active });

  // Prevent unbounded memory growth
  if (buckets.size > 2000) {
    for (const [k, v] of buckets.entries()) {
      if (v.timestamps.every((t) => now - t >= windowMs)) {
        buckets.delete(k);
      }
    }
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function resetRateLimitStore(): void {
  buckets.clear();
}

export async function verifyAntiSpam(params: {
  honeypot?: string;
  formRenderedAt?: number;
  turnstileToken?: string;
  clientIp: string;
}): Promise<{ ok: boolean; reason?: string }> {
  if (params.honeypot && params.honeypot.trim().length > 0) {
    return { ok: false, reason: "Submission rejected by spam filter." };
  }

  if (typeof params.formRenderedAt === "number") {
    const elapsed = Date.now() - params.formRenderedAt;
    if (elapsed >= 0 && elapsed < MIN_DWELL_MS) {
      return {
        ok: false,
        reason: "Submission arrived too quickly. Please review your details and try again.",
      };
    }
  }

  const secretKey = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (secretKey) {
    if (!params.turnstileToken) {
      return {
        ok: false,
        reason: "Please complete the human verification check before submitting.",
      };
    }
    try {
      const formBody = new URLSearchParams({
        secret: secretKey,
        response: params.turnstileToken,
        remoteip: params.clientIp,
      });

      const response = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: formBody,
        }
      );

      if (!response.ok) {
        return {
          ok: false,
          reason: "Verification service unavailable. Please try again shortly.",
        };
      }

      const data = (await response.json()) as { success?: boolean };
      if (!data.success) {
        return {
          ok: false,
          reason: "Verification check did not pass. Please retry.",
        };
      }
    } catch {
      return {
        ok: false,
        reason: "Could not reach verification service. Please try again shortly.",
      };
    }
  }

  return { ok: true };
}
