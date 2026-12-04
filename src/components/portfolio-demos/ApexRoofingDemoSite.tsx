"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  CloudLightning,
  HardHat,
  ShieldCheck,
  Wrench,
} from "lucide-react";

const MATERIALS = [
  {
    id: "metal",
    name: "Standing-Seam Metal",
    lifespan: "50+ Years",
    wind: "160 mph Rated",
    ratePerSqFt: 11.5,
    fit: "Contemporary homes, alpine builds & low-maintenance luxury residences.",
  },
  {
    id: "slate",
    name: "Architectural Natural Slate",
    lifespan: "75+ Years",
    wind: "150 mph Rated",
    ratePerSqFt: 14.5,
    fit: "Heritage estates, prestige properties & enduring stone architecture.",
  },
  {
    id: "shingle",
    name: "Class-4 Impact Shingle",
    lifespan: "30–35 Years",
    wind: "130 mph Rated",
    ratePerSqFt: 6.5,
    fit: "Fast turnaround residential replacements with hail-resistant protection.",
  },
  {
    id: "tpo",
    name: "Commercial TPO Membrane",
    lifespan: "25–30 Years",
    wind: "Commercial Spec",
    ratePerSqFt: 8.0,
    fit: "Flat commercial warehouses, retail plazas & reflective energy savings.",
  },
];

export function ApexRoofingDemoSite() {
  const [material, setMaterial] = useState(MATERIALS[0]);
  const [sqft, setSqft] = useState(2400);
  const [urgency, setUrgency] = useState<"replacement" | "storm">("replacement");
  const [submitted, setSubmitted] = useState(false);

  const lowEst = Math.round((sqft * material.ratePerSqFt * 0.9) / 100) * 100;
  const highEst = Math.round((sqft * material.ratePerSqFt * 1.15) / 100) * 100;

  return (
    <div className="min-h-screen bg-[#0B111E] font-sans text-[#F8FAFC]">
      {/* Contractor Navbar */}
      <header className="sticky top-[49px] z-30 border-b border-white/10 bg-[#0B111E]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#2563EB] text-white">
              <HardHat className="h-5 w-5" />
            </span>
            <div>
              <div className="font-display text-base font-bold tracking-tight text-white">
                APEX ROOFING
              </div>
              <div className="font-mono text-[9px] tracking-[0.2em] text-[#94A3B8] uppercase">
                Architectural &amp; Commercial Systems
              </div>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-xs font-medium text-[#CBD5E1] md:flex">
            <a href="#ar-materials" className="hover:text-[#F59E0B]">Roof Systems</a>
            <a href="#ar-estimator" className="hover:text-[#F59E0B]">Instant Estimator</a>
            <a
              href="#ar-estimator"
              className="rounded-full bg-[#F59E0B] px-5 py-2.5 text-xs font-bold text-[#0B111E] hover:brightness-110"
            >
              Schedule Inspection
            </a>
          </nav>
        </div>
      </header>

      {/* Twilight Architectural Roofing Hero */}
      <section className="relative overflow-hidden py-14 lg:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-3.5 py-1 font-mono text-[10px] font-semibold tracking-[0.18em] text-[#FCD34D] uppercase">
              <ShieldCheck className="h-3.5 w-3.5" />
              Licensed · Structural Warranty · Photo-Documented Inspections
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold tracking-[-0.03em] text-white sm:text-5xl lg:leading-[1.06]">
              Architectural Roofing Built for{" "}
              <span className="text-[#60A5FA]">Decades of Protection.</span>
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
              Standing-seam metal, natural slate and high-wind commercial
              roofing installed by master crews — backed by drone roof reports
              and itemized fixed-price proposals.
            </p>

            {/* Dual-Intent Hero Switcher */}
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setUrgency("replacement");
                  document.getElementById("ar-estimator")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="flex items-center justify-between rounded-2xl border border-[#2563EB] bg-[#2563EB]/20 p-4 text-left transition-all hover:bg-[#2563EB]/30"
              >
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                    <Building2 className="h-4 w-4 text-[#60A5FA]" />
                    Full Roof Replacement
                  </div>
                  <div className="mt-1 text-[11px] text-[#CBD5E1]">
                    Instant sq-ft scope &amp; material comparison
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-[#60A5FA]" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setUrgency("storm");
                  document.getElementById("ar-estimator")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="flex items-center justify-between rounded-2xl border border-[#F59E0B]/55 bg-[#F59E0B]/12 p-4 text-left transition-all hover:bg-[#F59E0B]/20"
              >
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#FCD34D]">
                    <CloudLightning className="h-4 w-4 text-[#F59E0B]" />
                    Urgent Storm / Leak Repair
                  </div>
                  <div className="mt-1 text-[11px] text-[#CBD5E1]">
                    Priority 24-hr inspection dispatch
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-[#F59E0B]" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-white/15 bg-[#11192B] p-2 shadow-2xl">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl">
                <Image
                  src="/images/portfolio/apex-roofing-solutions.jpg"
                  alt="Apex Roofing standing-seam architectural metal roof at twilight"
                  fill
                  priority
                  sizes="(max-width: 1024px) 96vw, 560px"
                  className="object-cover"
                />
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 px-2 pb-2 text-center">
                <div className="rounded-xl bg-[#0B111E] py-2">
                  <div className="font-display text-sm font-bold text-[#60A5FA]">50+ Yrs</div>
                  <div className="text-[10px] text-[#94A3B8]">Metal Lifespan</div>
                </div>
                <div className="rounded-xl bg-[#0B111E] py-2">
                  <div className="font-display text-sm font-bold text-[#F59E0B]">160 mph</div>
                  <div className="text-[10px] text-[#94A3B8]">Wind Uplift Spec</div>
                </div>
                <div className="rounded-xl bg-[#0B111E] py-2">
                  <div className="font-display text-sm font-bold text-emerald-400">Drone QA</div>
                  <div className="text-[10px] text-[#94A3B8]">Photo Inspection</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Material Comparison Grid */}
      <section id="ar-materials" className="border-t border-white/10 bg-[#0F172A] py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <span className="font-mono text-xs font-semibold tracking-[0.2em] text-[#60A5FA] uppercase">
            Roofing Systems Comparison
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold text-white">
            Compare Structural Lifespan &amp; Architectural Fit
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MATERIALS.map((mat) => {
              const active = mat.id === material.id;
              return (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => setMaterial(mat)}
                  className={`rounded-2xl border p-5 text-left transition-all ${
                    active
                      ? "border-[#F59E0B] bg-[#1E293B] shadow-lg"
                      : "border-white/10 bg-[#0B111E] hover:border-[#60A5FA]/60"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Wrench className="h-4 w-4 text-[#F59E0B]" />
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px] text-[#60A5FA]">
                      {mat.lifespan}
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-white">{mat.name}</h3>
                  <div className="mt-1 font-mono text-[10px] text-[#FCD34D]">{mat.wind}</div>
                  <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">{mat.fit}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Instant Roof Scope Estimator */}
      <section id="ar-estimator" className="py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="rounded-3xl border border-[#2563EB]/40 bg-[#11192B] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="font-mono text-xs font-semibold tracking-[0.2em] text-[#F59E0B] uppercase">
                  Interactive Roof Scope Estimator
                </span>
                <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
                  {urgency === "storm"
                    ? "Priority Storm Inspection Dispatch"
                    : "Estimate Your Roof Replacement Range"}
                </h2>
              </div>
              <div className="rounded-2xl border border-[#F59E0B]/40 bg-[#0B111E] px-4 py-2 text-right">
                <div className="font-mono text-[10px] text-[#94A3B8] uppercase">
                  Indicative Range ({material.name})
                </div>
                <div className="font-display text-xl font-bold text-[#F59E0B]">
                  ${lowEst.toLocaleString()} – ${highEst.toLocaleString()}
                </div>
              </div>
            </div>

            {submitted ? (
              <div className="mt-6 rounded-2xl border border-emerald-500/35 bg-emerald-950/30 p-6 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
                <h3 className="mt-2 font-display text-xl font-bold text-white">
                  Demo Inspection Request Logged
                </h3>
                <p className="mt-1 text-xs text-[#CBD5E1]">
                  {sqft.toLocaleString()} sq ft · {material.name} ({urgency === "storm" ? "Urgent Storm Dispatch" : "Planned Replacement"}).
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-4 rounded-full border border-white/20 px-4 py-1.5 text-xs text-white"
                >
                  Adjust Estimate
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSubmitted(true);
                }}
                className="mt-6 space-y-5"
              >
                <div>
                  <div className="flex justify-between text-xs font-semibold text-[#E2E8F0]">
                    <span>Approximate Roof Area</span>
                    <span className="font-mono text-[#60A5FA]">{sqft.toLocaleString()} sq ft</span>
                  </div>
                  <input
                    type="range"
                    min={1200}
                    max={6000}
                    step={200}
                    value={sqft}
                    onChange={(e) => setSqft(Number(e.target.value))}
                    className="mt-2 w-full accent-[#F59E0B]"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="Property Postcode / ZIP Code"
                    className="rounded-xl border border-white/15 bg-[#0B111E] px-4 py-3 text-sm text-white placeholder-[#94A3B8] focus:border-[#F59E0B] focus:outline-none"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email or Mobile Number"
                    className="rounded-xl border border-white/15 bg-[#0B111E] px-4 py-3 text-sm text-white placeholder-[#94A3B8] focus:border-[#F59E0B] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#F59E0B] px-6 py-3.5 text-sm font-bold text-[#0B111E] hover:brightness-110"
                >
                  Schedule Free Drone Roof Inspection
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#070B14] py-8 text-center text-xs text-[#94A3B8]">
        Apex Roofing Solutions — Original Interactive Website Concept Designed &amp; Engineered by TeraNova Infotech.
      </footer>
    </div>
  );
}
