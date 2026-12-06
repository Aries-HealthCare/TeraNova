"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Clock, Lock, Search } from "lucide-react";
import { DEMO_STATUS_LABELS, type DemoRequestStatus } from "@/lib/demo-types";

interface TrackingData {
  requestId: string;
  status: DemoRequestStatus;
  companyName: string;
  packageName: string;
  countryName: string;
  formattedStartingPrice: string;
  submittedAt: string;
  milestones: { status: string; createdAt: string; note: string | null }[];
  activeVersion: {
    versionNumber: number;
    title: string;
    expiresAt: string;
    sharedAt: string | null;
  } | null;
}

export function DemoTrackingClient() {
  const [token, setToken] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<TrackingData | null>(null);

  useEffect(() => {
    const hash = window.location.hash || "";
    const match = hash.match(/token=([^&]+)/);
    if (match?.[1]) {
      const extracted = decodeURIComponent(match[1]);
      const timer = window.setTimeout(() => setToken(extracted), 0);
      // Scrub opaque token from browser URL bar immediately
      window.history.replaceState(null, "", window.location.pathname);
      return () => window.clearTimeout(timer);
    }
  }, []);

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/demo-requests/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trackingToken: token.trim(), email: email.trim() }),
      });
      const json = (await res.json()) as TrackingData & { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error || "Could not verify tracking credentials.");
        setData(null);
      } else {
        setData(json);
      }
    } catch {
      setError("Network error while checking request status.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mx-auto max-w-3xl px-4 pt-28 pb-24 sm:px-6">
      <div className="rounded-3xl border border-[#D4AF37]/38 bg-[#080F21]/92 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/12 px-3 py-1 font-mono text-[11px] font-semibold text-[#FFD36A] uppercase">
          <Lock className="h-3.5 w-3.5" /> Private Demo Status Portal
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold text-[#F5F7FF]">
          Track Your Free Personalised Homepage Demo
        </h1>
        <p className="mt-2 text-sm text-[#B8C2D8]">
          Verify your business email to view studio progress, qualification milestones, and demo
          availability.
        </p>

        <form onSubmit={handleVerify} className="mt-6 space-y-4">
          {!token && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#E5EBF7]">
                Private Tracking Token
              </label>
              <input
                type="text"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="tn_track_..."
                required
                className="w-full rounded-xl border border-white/15 bg-[#05070D] px-3.5 py-2.5 font-mono text-xs text-white"
              />
            </div>
          )}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#E5EBF7]">
              Business Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@yourcompany.com"
              required
              className="w-full rounded-xl border border-white/15 bg-[#05070D] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          {error && <p className="text-xs text-rose-400">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="btn-teranova-gradient inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-bold disabled:opacity-50"
          >
            <Search className="h-3.5 w-3.5" />
            {loading ? "Verifying..." : "View My Demo Status"}
          </button>
        </form>

        {data && (
          <div className="mt-8 space-y-5 border-t border-white/10 pt-6">
            <div className="grid gap-3 rounded-2xl border border-[#D4AF37]/25 bg-[#05070D]/80 p-4 sm:grid-cols-2">
              <div>
                <div className="text-[10px] font-mono text-[#94A3B8] uppercase">Reference</div>
                <div className="font-mono text-sm font-bold text-[#FFD36A]">{data.requestId}</div>
              </div>
              <div>
                <div className="text-[10px] font-mono text-[#94A3B8] uppercase">Current Status</div>
                <div className="text-sm font-semibold text-emerald-300">
                  {DEMO_STATUS_LABELS[data.status] || data.status}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-mono text-[#94A3B8] uppercase">Company</div>
                <div className="text-sm text-[#F5F7FF]">{data.companyName}</div>
              </div>
              <div>
                <div className="text-[10px] font-mono text-[#94A3B8] uppercase">Package Reference</div>
                <div className="text-sm text-[#E5EBF7]">
                  {data.packageName} · {data.countryName} ({data.formattedStartingPrice})
                </div>
              </div>
            </div>

            {data.activeVersion && (
              <div className="rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-4 text-xs text-emerald-100">
                <strong>
                  Demo v{data.activeVersion.versionNumber} ({data.activeVersion.title}) is live!
                </strong>{" "}
                Check your email for your private review link (expires{" "}
                {data.activeVersion.expiresAt.slice(0, 10)}).
              </div>
            )}

            <div>
              <div className="mb-3 text-xs font-semibold tracking-wide text-[#FFD36A] uppercase">
                Studio Activity Timeline
              </div>
              <div className="space-y-2.5">
                {data.milestones.map((m, i) => (
                  <div
                    key={`${m.status}-${i}`}
                    className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3 text-xs"
                  >
                    {i === data.milestones.length - 1 ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#FFD36A]" />
                    )}
                    <div>
                      <div className="font-semibold text-[#F5F7FF]">
                        {DEMO_STATUS_LABELS[m.status as DemoRequestStatus] || m.status}
                      </div>
                      {m.note && <div className="mt-0.5 text-[#B8C2D8]">{m.note}</div>}
                      <div className="mt-1 font-mono text-[10px] text-[#7F8BA3]">
                        {new Date(m.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
