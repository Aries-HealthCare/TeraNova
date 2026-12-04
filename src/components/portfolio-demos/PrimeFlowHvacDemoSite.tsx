"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  Gauge,
  Leaf,
  Minus,
  Plus,
  Snowflake,
  Wind,
} from "lucide-react";

const CARE_PLANS = [
  {
    name: "Essential Seasonal",
    price: "$24 / mo",
    features: ["Spring AC & Fall Heating Tune-Up", "Filter & Coil Efficiency Audit", "Priority 24-Hr Booking Window"],
  },
  {
    name: "Whole-Home Smart Care",
    price: "$49 / mo",
    popular: true,
    features: ["Bi-Annual Full Thermal Diagnostics", "Zero Emergency Callout Fees", "15% Off Parts & Heat-Pump Upgrades", "Smart Thermostat Telemetry Sync"],
  },
  {
    name: "Commercial Climate SLA",
    price: "Custom",
    features: ["Quarterly Multi-Zone VRF Servicing", "Guaranteed 4-Hour Response SLA", "Energy Consumption Compliance Reports"],
  },
];

export function PrimeFlowHvacDemoSite() {
  const [tempF, setTempF] = useState(70);
  const [mode, setMode] = useState<"cool" | "heat" | "eco">("cool");
  const [intent, setIntent] = useState<"upgrade" | "repair">("upgrade");
  const [zones, setZones] = useState("3 – 4 Zones");
  const [dispatched, setDispatched] = useState(false);

  return (
    <div className="min-h-screen bg-[#060B15] font-sans text-[#F1F5F9]">
      {/* Climate Engineering Navbar */}
      <header className="sticky top-[49px] z-30 border-b border-cyan-400/15 bg-[#060B15]/94 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-500/15 text-[#00D9FF]">
              <Wind className="h-5 w-5" />
            </span>
            <div>
              <div className="font-display text-base font-bold text-white">
                PrimeFlow <span className="text-[#00D9FF]">HVAC</span>
              </div>
              <div className="font-mono text-[9px] tracking-[0.2em] text-[#94A3B8] uppercase">
                Smart Climate Engineering
              </div>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-xs font-medium text-[#CBD5E1] md:flex">
            <a href="#pf-dispatch" className="hover:text-[#00D9FF]">Service &amp; Quotes</a>
            <a href="#pf-plans" className="hover:text-[#00D9FF]">Care Plans</a>
            <a
              href="#pf-dispatch"
              className="rounded-full bg-[#00D9FF] px-5 py-2.5 text-xs font-bold text-[#060B15] hover:brightness-110"
            >
              Request System Quote
            </a>
          </nav>
        </div>
      </header>

      {/* Hero with Interactive Smart Thermostat Control */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3.5 py-1 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#00D9FF] uppercase">
              <Gauge className="h-3.5 w-3.5" />
              Whisper-Quiet Inverter &amp; Heat-Pump Systems
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-5xl lg:leading-[1.06]">
              Silent, Intelligent Climate Engineering for{" "}
              <span className="text-[#00D9FF]">Modern Spaces.</span>
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#94A3B8] sm:text-base">
              High-efficiency architectural ducted systems, smart zoning and
              rapid diagnostic servicing — engineered for lower energy bills and
              effortless year-round comfort.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#pf-dispatch"
                className="inline-flex items-center gap-2 rounded-full bg-[#00D9FF] px-6 py-3.5 text-sm font-bold text-[#060B15] hover:brightness-110"
              >
                Get Custom System Quote
                <ArrowRight className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => {
                  setIntent("repair");
                  document.getElementById("pf-dispatch")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="inline-flex items-center rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white hover:border-[#00D9FF]"
              >
                Urgent Repair Dispatch
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-cyan-400/25 bg-[#0C1426] p-2.5 shadow-2xl">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl">
                <Image
                  src="/images/portfolio/primeflow-hvac.jpg"
                  alt="PrimeFlow HVAC minimalist interior with smart thermostat"
                  fill
                  priority
                  sizes="(max-width: 1024px) 96vw, 560px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060B15]/85 via-transparent to-transparent" />
              </div>

              {/* Interactive Smart Thermostat Preview Widget */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-400/20 bg-[#060B15]/90 px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="font-mono text-2xl font-bold text-[#00D9FF]">
                    {tempF}°F
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label="Decrease target temperature"
                      onClick={() => setTempF((t) => Math.max(62, t - 1))}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white hover:border-[#00D9FF]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label="Increase target temperature"
                      onClick={() => setTempF((t) => Math.min(78, t + 1))}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white hover:border-[#00D9FF]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: "cool", label: "Cool", icon: Snowflake },
                      { id: "heat", label: "Heat", icon: Flame },
                      { id: "eco", label: "Eco", icon: Leaf },
                    ] as const
                  ).map((m) => {
                    const Icon = m.icon;
                    const active = mode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMode(m.id)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-all ${
                          active
                            ? "bg-[#00D9FF] text-[#060B15]"
                            : "border border-white/10 text-[#94A3B8] hover:text-white"
                        }`}
                      >
                        <Icon className="h-3 w-3" />
                        {m.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dual-Intent Service Dispatch & System Quote Module */}
      <section id="pf-dispatch" className="border-t border-white/10 bg-[#0A1121] py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="font-mono text-xs font-semibold tracking-[0.2em] text-[#00D9FF] uppercase">
                Smart Service Routing
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold text-white">
                How Can Our Engineers Help Today?
              </h2>
            </div>

            <div className="inline-flex rounded-full border border-white/15 bg-[#060B15] p-1">
              <button
                type="button"
                onClick={() => setIntent("upgrade")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                  intent === "upgrade" ? "bg-[#00D9FF] text-[#060B15]" : "text-[#94A3B8]"
                }`}
              >
                New System Quote
              </button>
              <button
                type="button"
                onClick={() => setIntent("repair")}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                  intent === "repair" ? "bg-[#00D9FF] text-[#060B15]" : "text-[#94A3B8]"
                }`}
              >
                Urgent Repair
              </button>
            </div>
          </div>

          <div className="mt-7 rounded-3xl border border-cyan-400/25 bg-[#060B15] p-6 sm:p-8">
            {dispatched ? (
              <div className="py-4 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#00D9FF]" />
                <h3 className="mt-2 font-display text-xl font-bold text-white">
                  Demo {intent === "repair" ? "Dispatch Ticket" : "System Proposal"} Created
                </h3>
                <p className="mt-1 text-xs text-[#94A3B8]">
                  Scope: {zones} · Target Mode: {mode.toUpperCase()} ({tempF}°F). (Interactive showcase demo.)
                </p>
                <button
                  type="button"
                  onClick={() => setDispatched(false)}
                  className="mt-4 rounded-full border border-white/20 px-4 py-1.5 text-xs text-white"
                >
                  New Simulation
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setDispatched(true);
                }}
                className="space-y-4"
              >
                <div className="flex flex-wrap gap-2">
                  {["1 – 2 Zones", "3 – 4 Zones", "5+ Zones Luxury Home", "Commercial Multi-Zone"].map((z) => (
                    <button
                      key={z}
                      type="button"
                      onClick={() => setZones(z)}
                      className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                        zones === z
                          ? "border border-[#00D9FF] bg-[#00D9FF]/20 text-white"
                          : "border border-white/10 text-[#94A3B8]"
                      }`}
                    >
                      {z}
                    </button>
                  ))}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="Your Name"
                    className="rounded-xl border border-white/15 bg-[#0C1426] px-4 py-3 text-sm text-white placeholder-[#94A3B8] focus:border-[#00D9FF] focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Phone or Email"
                    className="rounded-xl border border-white/15 bg-[#0C1426] px-4 py-3 text-sm text-white placeholder-[#94A3B8] focus:border-[#00D9FF] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#00D9FF] px-6 py-3.5 text-sm font-bold text-[#060B15]"
                >
                  {intent === "repair"
                    ? "Dispatch Certified Technician"
                    : "Request Fixed System Proposal"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Annual Preventive Maintenance Plans */}
      <section id="pf-plans" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="font-display text-3xl font-bold text-white">
          Predictable Annual Comfort Plans
        </h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {CARE_PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl border p-6 ${
                plan.popular
                  ? "border-[#00D9FF] bg-[#0C172D]"
                  : "border-white/10 bg-[#0A1121]"
              }`}
            >
              <div className="font-display text-lg font-bold text-white">{plan.name}</div>
              <div className="mt-2 font-display text-2xl font-bold text-[#00D9FF]">{plan.price}</div>
              <ul className="mt-4 space-y-2 text-xs text-[#CBD5E1]">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00D9FF]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#04070E] py-8 text-center text-xs text-[#64748B]">
        PrimeFlow HVAC — Original Interactive Website Concept Designed &amp; Engineered by TeraNova Infotech.
      </footer>
    </div>
  );
}
