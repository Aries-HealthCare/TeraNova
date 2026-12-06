"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ArrowRight, CheckCircle2, Compass } from "lucide-react";
import { DemoBrandFooter, DemoBrandLogo } from "@/components/portfolio-demos/DemoBrandChrome";

const RESIDENCES = [
  {
    id: "kensington",
    title: "Kensington Penthouse Salon",
    category: "Penthouses",
    location: "London, UK",
    materials: "Fluted Walnut · Honed Travertine · Brushed Bronze",
    image: "/images/portfolio/aurelia-interiors.jpg",
  },
  {
    id: "belgravia",
    title: "Belgravia Quiet Living",
    category: "Penthouses",
    location: "London, UK",
    materials: "Bouclé Linen · Book-Matched Stone · Warm Plaster",
    image: "/images/industries/interior-design.jpg",
  },
  {
    id: "aspen",
    title: "Horizon Glass Villa",
    category: "Villas",
    location: "Malibu / Aspen",
    materials: "Architectural Concrete · Cedar Soffits · Mirror Pool",
    image: "/images/industries/real-estate.jpg",
  },
  {
    id: "amalfi",
    title: "Serena Twilight Resort",
    category: "Hospitality",
    location: "Dubai / Mediterranean",
    materials: "Warm Limestone · Illuminated Lantern Lounges",
    image: "/images/industries/hospitality.jpg",
  },
];

export function AureliaInteriorsDemoSite() {
  const [filter, setFilter] = useState("All");
  const [stage, setStage] = useState("Architects Appointed");
  const [commissioned, setCommissioned] = useState(false);

  const visible =
    filter === "All"
      ? RESIDENCES
      : RESIDENCES.filter((r) => r.category === filter);

  return (
    <div className="min-h-screen bg-[#0D0B0A] font-sans text-[#F4EFEA]">
      {/* Minimalist Gallery Header */}
      <header className="sticky top-[var(--demo-ribbon-h,49px)] z-30 border-b border-[#B8956A]/20 bg-[#0D0B0A]/94 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 sm:py-4">
          <DemoBrandLogo slug="aurelia-interiors" size="md" theme="dark" />
          <nav className="hidden items-center gap-7 text-xs tracking-[0.14em] text-[#C7BEB4] uppercase md:flex">
            <a href="#ai-lookbook" className="hover:text-[#C8A478]">Lookbook</a>
            <a href="#ai-commission" className="hover:text-[#C8A478]">Commission</a>
            <a
              href="#ai-commission"
              className="rounded-full border border-[#C8A478] px-5 py-2 text-[11px] font-semibold text-[#F4EFEA] hover:bg-[#C8A478] hover:text-[#0D0B0A]"
            >
              Private Brief
            </a>
          </nav>
          <a
            href="#ai-commission"
            className="shrink-0 whitespace-nowrap rounded-full border border-[#C8A478] px-3.5 py-1.5 text-[11px] font-semibold text-[#F4EFEA] md:hidden"
          >
            Brief
          </a>
        </div>
      </header>

      {/* Editorial Monograph Hero */}
      <section className="relative overflow-hidden py-14 lg:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.26em] text-[#C8A478] uppercase">
              <Compass className="h-3.5 w-3.5" />
              London · New York · Dubai · Turnkey Interior Architecture
            </div>
            <h1 className="mt-5 font-editorial text-4xl leading-[1.04] text-[#F4EFEA] sm:text-6xl lg:text-7xl">
              Sculpted Interiors Defined by{" "}
              <span className="italic text-[#C8A478]">Light &amp; Proportion.</span>
            </h1>
          </div>

          <div className="mt-10 overflow-hidden rounded-3xl border border-[#C8A478]/30 bg-[#151210] p-2">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl">
              <Image
                src="/images/portfolio/aurelia-interiors.jpg"
                alt="Aurelia Interiors penthouse living salon"
                fill
                priority
                sizes="(max-width: 1200px) 96vw, 1120px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D0B0A]/80 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-6 right-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="font-mono text-[10px] tracking-[0.22em] text-[#C8A478] uppercase">
                    Monograph 01 · Featured Residence
                  </div>
                  <div className="mt-1 font-editorial text-2xl text-white sm:text-3xl">
                    Kensington Double-Height Penthouse
                  </div>
                </div>
                <a
                  href="#ai-commission"
                  className="inline-flex items-center gap-2 rounded-full bg-[#C8A478] px-5 py-2.5 text-xs font-bold text-[#0D0B0A]"
                >
                  Begin a Commission <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Filterable Spatial Lookbook */}
      <section id="ai-lookbook" className="border-t border-[#C8A478]/20 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-[10px] tracking-[0.24em] text-[#C8A478] uppercase">
                Spatial Lookbook
              </span>
              <h2 className="mt-2 font-editorial text-3xl text-white sm:text-4xl">
                Selected Residential &amp; Hospitality Typologies
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {["All", "Penthouses", "Villas", "Hospitality"].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs font-medium transition-all ${
                    filter === cat
                      ? "bg-[#C8A478] font-semibold text-[#0D0B0A]"
                      : "border border-[#C8A478]/30 text-[#D6CEC5] hover:border-[#C8A478]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {visible.map((res) => (
              <article
                key={res.id}
                className="group overflow-hidden rounded-3xl border border-[#C8A478]/22 bg-[#14110F]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <Image
                    src={res.image}
                    alt={res.title}
                    fill
                    sizes="(max-width: 768px) 96vw, 560px"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-[#C8A478] uppercase">
                    <span>{res.category}</span>
                    <span>{res.location}</span>
                  </div>
                  <h3 className="mt-2 font-editorial text-2xl text-white">{res.title}</h3>
                  <p className="mt-2 text-xs text-[#A89E94]">Palette: {res.materials}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Private Commissioning Brief */}
      <section id="ai-commission" className="border-t border-[#C8A478]/20 bg-[#14110F] py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="text-center">
            <span className="font-mono text-[10px] tracking-[0.24em] text-[#C8A478] uppercase">
              Private Commissioning Desk
            </span>
            <h2 className="mt-2 font-editorial text-3xl text-white sm:text-4xl">
              Share Your Architectural Brief
            </h2>
          </div>

          <div className="mt-8 rounded-3xl border border-[#C8A478]/25 bg-[#0D0B0A] p-6 sm:p-8">
            {commissioned ? (
              <div className="py-5 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#C8A478]" />
                <h3 className="mt-3 font-editorial text-2xl text-white">
                  Private Brief Logged
                </h3>
                <p className="mt-2 text-xs text-[#A89E94]">
                  Stage: {stage}. Our studio principal reviews all commissions privately. (Interactive showcase simulation.)
                </p>
                <button
                  type="button"
                  onClick={() => setCommissioned(false)}
                  className="mt-5 rounded-full border border-[#C8A478]/45 px-5 py-2 text-xs text-[#F4EFEA]"
                >
                  Reset Brief
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setCommissioned(true);
                }}
                className="space-y-4"
              >
                <div className="flex flex-wrap gap-2">
                  {["Concept / Early Vision", "Architects Appointed", "Full Renovation", "Turnkey Furnishings"].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStage(s)}
                      className={`rounded-full px-3.5 py-1.5 text-xs ${
                        stage === s
                          ? "bg-[#C8A478] font-semibold text-[#0D0B0A]"
                          : "border border-[#C8A478]/30 text-[#D6CEC5]"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    placeholder="Your Name / Family Office"
                    className="rounded-xl border border-[#C8A478]/25 bg-[#151210] px-4 py-3 text-sm text-white placeholder-[#8B8177] focus:border-[#C8A478] focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Property City (e.g. London, NYC, Dubai)"
                    className="rounded-xl border border-[#C8A478]/25 bg-[#151210] px-4 py-3 text-sm text-white placeholder-[#8B8177] focus:border-[#C8A478] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#C8A478] px-6 py-3.5 text-sm font-bold text-[#0D0B0A]"
                >
                  Submit Private Commission Brief
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <DemoBrandFooter slug="aurelia-interiors" />
    </div>
  );
}
