"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ArrowRight, CheckCircle2, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";
import { DemoBrandFooter, DemoBrandLogo } from "@/components/portfolio-demos/DemoBrandChrome";

const TREATMENTS = [
  {
    id: "veneers",
    title: "Hand-Layered Porcelain Veneers",
    visits: "2–3 Studio Visits",
    finance: "0% Monthly Plans Available",
    description:
      "Ultra-thin, minimal-prep ceramic artistry digitally mocked up before a single tooth is touched so you preview your new smile first.",
    steps: ["3D Digital Smile Trial", "Master Ceramist Shade Matching", "Precision Bonding & Polish"],
  },
  {
    id: "aligners",
    title: "Invisible Clear Aligners",
    visits: "6–14 Months Average",
    finance: "Flexible Staged Payments",
    description:
      "Discreet orthodontic alignment paired with remote scan check-ins and complimentary post-treatment enamel whitening.",
    steps: ["iTero 3D Optical Scan", "Custom Aligner Roadmap", "Retainer & Whitening Finish"],
  },
  {
    id: "implants",
    title: "Restorative Dental Implants",
    visits: "Guided 3D Placement",
    finance: "Structured Treatment Plan",
    description:
      "Biocompatible titanium & zirconia restorations engineered with CBCT guided precision for lifelong natural function.",
    steps: ["CBCT Bone Mapping", "Gentle Guided Placement", "Custom Ceramic Crown"],
  },
  {
    id: "whitening",
    title: "Enamel-Safe Boutique Whitening",
    visits: "Single Visit + Home Kit",
    finance: "Fixed Transparent Fee",
    description:
      "Low-sensitivity brightening protocols formulated for natural luminosity without chalky artificial whiteness.",
    steps: ["Shade Assessment", "Desensitising Gel Protocol", "Custom Sculpted Trays"],
  },
];

export function IvoryDentalDemoSite() {
  const [selected, setSelected] = useState(TREATMENTS[0]);
  const [comfortMode, setComfortMode] = useState("Standard Calm Experience");
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="min-h-screen bg-[#FAF7F2] font-sans text-[#1C1917]">
      {/* Boutique Header */}
      <header className="sticky top-[var(--demo-ribbon-h,49px)] z-30 border-b border-[#E7DFD3] bg-[#FAF7F2]/94 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4">
          <DemoBrandLogo slug="ivory-dental-studio" size="md" theme="light" />
          <nav className="hidden items-center gap-7 text-xs font-medium text-[#57534E] md:flex">
            <a href="#id-treatments" className="hover:text-[#A17C48]">Treatments</a>
            <a href="#id-experience" className="hover:text-[#A17C48]">The Sanctuary</a>
            <a
              href="#id-consult"
              className="rounded-full bg-[#1C1917] px-5 py-2.5 text-xs font-semibold text-[#FAF7F2] hover:bg-[#A17C48]"
            >
              Request Consultation
            </a>
          </nav>
          <a
            href="#id-consult"
            className="shrink-0 whitespace-nowrap rounded-full bg-[#1C1917] px-3.5 py-2 text-[11px] font-semibold text-[#FAF7F2] md:hidden"
          >
            Consult
          </a>
        </div>
      </header>

      {/* Editorial Sanctuary Hero */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D9C8B0] bg-white px-3.5 py-1 font-mono text-[10px] font-semibold tracking-[0.2em] text-[#8E6B38] uppercase">
              <Sparkles className="h-3 w-3" />
              Cosmetic &amp; Restorative Sanctuary
            </span>
            <h1 className="mt-5 font-editorial text-4xl leading-[1.06] text-[#1C1917] sm:text-6xl">
              Quiet Precision in{" "}
              <span className="italic text-[#A17C48]">Cosmetic Dentistry.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-[#57534E]">
              Designed more like a calm architectural spa than a dental clinic.
              Experience unhurried digital smile design, bespoke porcelain artistry
              and gentle anxiety-free preventive care.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#id-consult"
                className="inline-flex items-center gap-2 rounded-full bg-[#1C1917] px-7 py-3.5 text-sm font-semibold text-[#FAF7F2] transition-colors hover:bg-[#A17C48]"
              >
                Book Private Consultation
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#id-treatments"
                className="inline-flex items-center rounded-full border border-[#D9C8B0] bg-white px-6 py-3.5 text-sm font-medium text-[#1C1917] hover:border-[#A17C48]"
              >
                Explore Treatments
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[2rem] border border-[#E7DFD3] bg-white p-2.5 shadow-2xl">
              <div className="relative aspect-[16/11] w-full overflow-hidden rounded-[1.5rem]">
                <Image
                  src="/images/portfolio/ivory-dental-studio.jpg"
                  alt="Ivory Dental Studio architectural sanctuary"
                  fill
                  priority
                  sizes="(max-width: 1024px) 96vw, 560px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Treatment Explorer */}
      <section id="id-treatments" className="border-t border-[#E7DFD3] bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <span className="font-mono text-xs font-semibold tracking-[0.22em] text-[#A17C48] uppercase">
            Bespoke Treatment Journeys
          </span>
          <h2 className="mt-2 font-editorial text-3xl text-[#1C1917] sm:text-4xl">
            Transparent Care, Step by Step
          </h2>

          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            <div className="space-y-2.5 lg:col-span-5">
              {TREATMENTS.map((tr) => {
                const active = tr.id === selected.id;
                return (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => setSelected(tr)}
                    className={`w-full rounded-2xl border p-4 text-left transition-all ${
                      active
                        ? "border-[#A17C48] bg-[#FAF7F2] shadow-sm"
                        : "border-[#E7DFD3] bg-white hover:border-[#D9C8B0]"
                    }`}
                  >
                    <div className="font-display text-sm font-bold text-[#1C1917]">
                      {tr.title}
                    </div>
                    <div className="mt-1 text-xs text-[#78716C]">{tr.visits}</div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-3xl border border-[#E7DFD3] bg-[#FAF7F2] p-7 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-[#A17C48]/15 px-3 py-1 font-mono text-[10px] font-semibold text-[#8E6B38] uppercase">
                  {selected.visits}
                </span>
                <span className="text-xs font-semibold text-[#57534E]">
                  {selected.finance}
                </span>
              </div>
              <h3 className="mt-4 font-editorial text-3xl text-[#1C1917]">
                {selected.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
                {selected.description}
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {selected.steps.map((step, i) => (
                  <div key={step} className="rounded-2xl border border-[#E7DFD3] bg-white p-4">
                    <div className="font-mono text-[10px] font-semibold text-[#A17C48]">
                      STEP 0{i + 1}
                    </div>
                    <div className="mt-1 text-xs font-semibold text-[#1C1917]">{step}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Nervous-Patient Comfort Pillars */}
      <section id="id-experience" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { icon: HeartHandshake, title: "Unhurried 45-Min Consults", desc: "Zero rushed chairs — every question answered calmly in a private lounge before any clinical exam." },
            { icon: Sparkles, title: "3D Digital Preview First", desc: "Visualise your bespoke porcelain or aligner result digitally before committing to treatment." },
            { icon: ShieldCheck, title: "Clear Written Fee Plans", desc: "Itemised written treatment quotations with transparent 0% monthly finance pathways." },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="rounded-2xl border border-[#E7DFD3] bg-white p-6">
                <Icon className="h-6 w-6 text-[#A17C48]" />
                <h3 className="mt-4 font-display text-base font-bold text-[#1C1917]">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#57534E]">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Private Smile Consultation Concierge */}
      <section id="id-consult" className="bg-[#1C1917] py-16 text-[#FAF7F2]">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="text-center">
            <span className="font-mono text-xs tracking-[0.22em] text-[#D9B98B] uppercase">
              Private Consultation Concierge
            </span>
            <h2 className="mt-2 font-editorial text-3xl sm:text-4xl">
              Begin Your Smile Journey Privately
            </h2>
          </div>

          <div className="mt-8 rounded-3xl border border-[#D9B98B]/25 bg-white/5 p-6 sm:p-8">
            {submitted ? (
              <div className="py-5 text-center">
                <CheckCircle2 className="mx-auto h-11 w-11 text-[#D9B98B]" />
                <h3 className="mt-3 font-editorial text-2xl">Private Request Received</h3>
                <p className="mt-2 text-xs text-[#D6D3D1]">
                  Treatment Focus: {selected.title} · Comfort Preference: {comfortMode}. (Interactive concept simulation.)
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-5 rounded-full border border-[#D9B98B]/40 px-5 py-2 text-xs text-[#FAF7F2]"
                >
                  Reset Preview
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setSubmitted(true);
                }}
                className="space-y-4"
              >
                <div className="flex flex-wrap gap-2">
                  {["Standard Calm Experience", "Nervous-Patient Gentle Support", "Evening / Weekend Slot"].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setComfortMode(m)}
                      className={`rounded-full px-4 py-2 text-xs font-medium transition-all ${
                        comfortMode === m
                          ? "bg-[#D9B98B] font-semibold text-[#1C1917]"
                          : "border border-white/15 text-[#E7E5E4]"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    className="rounded-xl border border-white/15 bg-[#12100E] px-4 py-3 text-sm text-white placeholder-[#A8A29E] focus:border-[#D9B98B] focus:outline-none"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email or WhatsApp Number"
                    className="rounded-xl border border-white/15 bg-[#12100E] px-4 py-3 text-sm text-white placeholder-[#A8A29E] focus:border-[#D9B98B] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#D9B98B] px-6 py-3.5 text-sm font-bold text-[#1C1917] hover:brightness-105"
                >
                  Request Private {selected.title.split(" ")[0]} Consultation
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <DemoBrandFooter slug="ivory-dental-studio" />
    </div>
  );
}
