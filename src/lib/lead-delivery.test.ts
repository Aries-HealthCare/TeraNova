import { afterEach, describe, expect, it } from "vitest";
import { readFile, rm } from "fs/promises";
import path from "path";
import os from "os";
import { deliverLead } from "@/lib/lead-delivery";
import { checkRateLimit, resetRateLimitStore } from "@/lib/rate-limit";

const savedEnv = { ...process.env };

afterEach(() => {
  process.env = { ...savedEnv };
  resetRateLimitStore();
});

describe("lead delivery & rate limiting", () => {
  it("never simulates success when backend storage and email are unconfigured", async () => {
    delete process.env.LEAD_STORAGE_MODE;
    delete process.env.LEAD_WEBHOOK_URL;
    delete process.env.RESEND_API_KEY;
    delete process.env.SMTP_HOST;
    delete process.env.LEAD_NOTIFICATION_TO;

    const result = await deliverLead("audit", {
      name: "Test User",
      email: "test@example.com",
    });

    expect(result.configured).toBe(false);
    expect(result.delivered).toBe(false);
    expect(result.error).toContain("not configured");
  });

  it("persists leads cleanly when LEAD_STORAGE_MODE=file is configured", async () => {
    const tmpFile = path.join(
      os.tmpdir(),
      `teranova-leads-test-${Date.now()}.ndjson`
    );
    process.env.LEAD_STORAGE_MODE = "file";
    process.env.LEAD_STORAGE_FILE = tmpFile;
    delete process.env.RESEND_API_KEY;
    delete process.env.SMTP_HOST;

    const result = await deliverLead("contact", {
      name: "Jordan Taylor",
      email: "jordan@example.com",
    });

    expect(result.configured).toBe(true);
    expect(result.delivered).toBe(true);
    expect(result.leadId).toMatch(/^TN-CON-/);

    const content = await readFile(tmpFile, "utf8");
    const parsed = JSON.parse(content.trim()) as { id: string; kind: string };
    expect(parsed.id).toBe(result.leadId);
    expect(parsed.kind).toBe("contact");

    await rm(tmpFile, { force: true });
  });

  it("enforces per-key rate limits", () => {
    for (let i = 0; i < 3; i++) {
      expect(checkRateLimit("test-ip", 3, 60_000).allowed).toBe(true);
    }
    const blocked = checkRateLimit("test-ip", 3, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });
});
