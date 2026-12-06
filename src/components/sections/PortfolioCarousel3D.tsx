"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Info,
  Monitor,
  Sparkles,
  Tablet,
  Smartphone,
} from "lucide-react";
import { portfolioProjects } from "@/data/portfolio";
import { PortfolioDeviceStage3D } from "@/components/three/SceneWrappers";
import type { DeviceFormFactor } from "@/lib/three/device-screen-textures";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { key: "all", label: "All Projects" },
  { key: "healthcare-physiotherapy", label: "Healthcare" },
  { key: "dental-clinics", label: "Dental" },
  { key: "roofing-construction", label: "Roofing" },
  { key: "hvac-plumbing", label: "HVAC" },
  { key: "interior-design", label: "Interior Design" },
];

/**
 * Interactive 3D Multi-Device Portfolio Exhibition:
 * - Real 3D Desktop Monitor + Tablet + Smartphone standing on a metallic exhibition podium
 * - Responsive native-aspect screen textures rendered per form factor
 * - Accessible category filters, project selector strip, prev/next buttons & explicit Original Concept badges
 */
export function PortfolioCarousel3D() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [activeIndex, setActiveIndex] = useState(0);
  const [deviceMode, setDeviceMode] = useState<DeviceFormFactor>("desktop");

  const visibleProjects = useMemo(() => {
    if (selectedCategory === "all") return portfolioProjects;
    return portfolioProjects.filter((p) => p.industrySlug === selectedCategory);
  }, [selectedCategory]);

  const safeIndex = activeIndex % Math.max(1, visibleProjects.length);
  const current = visibleProjects[safeIndex] ?? portfolioProjects[0];

  const handlePrev = () => {
    setActiveIndex(
      (prev) => (prev - 1 + visibleProjects.length) % visibleProjects.length
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % visibleProjects.length);
  };

  return (
    <div className="relative">
      {/* Controls Row: Category Filter Bar + Interactive 3D Device Camera Switcher */}
      <div className="flex flex-col items-center justify-center gap-3 md:flex-row">
        <div className="gold-glass-card inline-flex max-w-full flex-wrap items-center justify-center gap-1 rounded-2xl p-1.5 sm:gap-1.5 lg:rounded-full">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSelectedCategory(cat.key);
                  setActiveIndex(0);
                }}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-medium transition-all",
                  active
                    ? "btn-teranova-gradient font-semibold"
                    : "text-[#D8DEE8] hover:bg-white/10 hover:text-white"
                )}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Inspect 3D device form factor"
          className="gold-glass-card inline-flex items-center gap-1 rounded-full p-1"
        >
          {(
            [
              { id: "desktop", label: "Desktop", icon: Monitor },
              { id: "tablet", label: "Tablet", icon: Tablet },
              { id: "mobile", label: "Mobile", icon: Smartphone },
            ] as const
          ).map((dev) => {
            const Icon = dev.icon;
            const active = deviceMode === dev.id;
            return (
              <button
                key={dev.id}
                type="button"
                aria-pressed={active}
                onClick={() => setDeviceMode(dev.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition-all",
                  active
                    ? "bg-[#FFD36A] font-semibold text-[#05070D]"
                    : "text-[#D8DEE8] hover:text-white"
                )}
              >
                <Icon aria-hidden="true" className="h-3.5 w-3.5" />
                {dev.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Real WebGL 3D Multi-Device Exhibition Stage + Concept Inspector */}
      <div className="relative mx-auto mt-6 max-w-6xl">
        <div className="gold-hero-panel relative overflow-hidden rounded-3xl p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4AF37]/20 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-2 w-2 rounded-full bg-[#FFD36A]" />
              <span className="font-display text-sm font-bold text-[#F5F7FF]">
                {current.name}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#00D9FF]/55 bg-[#00D9FF]/15 px-2.5 py-0.5 font-mono text-[9px] font-semibold tracking-[0.12em] text-[#00D9FF] uppercase">
                <Sparkles aria-hidden="true" className="h-2.5 w-2.5" />
                {current.conceptBadge}
              </span>
            </div>
            <span className="font-mono text-[10px] tracking-[0.18em] text-[#F5D58A] uppercase">
              3D Multi-Device Exhibition · Drag to Orbit
            </span>
          </div>

          <div className="relative grid items-center gap-6 pt-4 lg:grid-cols-12">
            {/* Prev / Next Navigation Buttons */}
            {visibleProjects.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous concept project"
                  className="absolute top-[36%] left-2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#D4AF37]/80 bg-[#081326]/92 text-[#FFD36A] shadow-[0_0_24px_rgba(212,175,55,0.45)] backdrop-blur-md transition-all hover:scale-105 hover:text-white sm:top-[42%] sm:h-11 sm:w-11"
                >
                  <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next concept project"
                  className="absolute top-[36%] right-2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#D4AF37]/80 bg-[#081326]/92 text-[#FFD36A] shadow-[0_0_24px_rgba(212,175,55,0.45)] backdrop-blur-md transition-all hover:scale-105 hover:text-white sm:top-[42%] sm:h-11 sm:w-11 lg:right-[34%]"
                >
                  <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
                </button>
              </>
            )}

            {/* Live 3D Hardware Devices Exhibition with Atmospheric Studio Backlight */}
            <div className="relative h-[290px] w-full overflow-hidden rounded-2xl border border-[#D4AF37]/20 bg-[radial-gradient(ellipse_75%_65%_at_50%_58%,rgba(212,175,55,0.16),rgba(0,217,255,0.08)_46%,rgba(5,8,20,0.96)_85%)] sm:h-[410px] lg:col-span-8 lg:h-[490px]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-4 py-3 z-10"
              >
                <span className="rounded-full border border-[#FFD36A]/35 bg-[#050814]/72 px-3 py-1 font-mono text-[10px] font-semibold tracking-[0.16em] text-[#FFF1C6] uppercase backdrop-blur-md">
                  Focused: {deviceMode === "desktop" ? "Studio Display" : deviceMode === "tablet" ? "Pro Tablet (Zoomed)" : "Flagship Phone (Zoomed)"}
                </span>
                <span className="hidden rounded-full border border-[#F5F7FF]/12 bg-[#050814]/70 px-3 py-1 font-mono text-[10px] text-[#A4AEC4] backdrop-blur-md sm:inline">
                  Click any 3D device or scroll to inspect
                </span>
              </div>

              <PortfolioDeviceStage3D
                spec={{
                  projectName: current.name,
                  headline: current.previewHeadline,
                  subheadline: current.previewSubheadline,
                  accentColor: current.accentHex,
                  imageUrl: current.image,
                  industry: current.industry,
                }}
                deviceMode={deviceMode}
                onSelectDevice={setDeviceMode}
              />
            </div>

            {/* Concept Metadata & Actions */}
            <div className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-[#D4AF37]/22 bg-[#05070D]/80 p-4 sm:p-5 lg:col-span-4">
              <div>
                <span className="font-mono text-[10px] tracking-[0.2em] text-[#FFD36A] uppercase">
                  {current.industry} • Concept 0{safeIndex + 1}
                </span>
                <h2 className="mt-2 font-display text-xl font-bold text-[#F5F7FF] sm:text-2xl">
                  {current.previewHeadline}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#D8DEE8]/88">
                  {current.previewSubheadline}
                </p>
              </div>

              {/* Project Selector Strip */}
              <div className="flex flex-wrap gap-1.5">
                {visibleProjects.map((p, idx) => (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={cn(
                      "rounded-full border px-3 py-1 text-[11px] font-medium transition-all",
                      idx === safeIndex
                        ? "border-[#FFD36A] bg-[#D4AF37]/20 text-[#FFF1C6]"
                        : "border-[#D4AF37]/25 bg-[#081326]/65 text-[#D8DEE8]/75 hover:text-white"
                    )}
                  >
                    {p.name.split(" ")[0]}
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-2.5 pt-2">
                <Link
                  href={`/portfolio/${current.slug}/live`}
                  className="btn-teranova-gradient inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold"
                >
                  Launch Live Website
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={`/portfolio/${current.slug}`}
                  className="btn-gold-glass inline-flex items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-medium text-[#FFF1C6]"
                >
                  Inspect Case Study
                </Link>
                <Link
                  href={`/contact?package=${encodeURIComponent(
                    `Custom website inspired by ${current.name}`
                  )}`}
                  className="rounded-full border border-[#F5F7FF]/15 bg-[#081024]/80 px-5 py-2 text-center text-xs font-medium text-[#D8DEE8] hover:border-[#00D9FF] hover:text-white"
                >
                  Request Similar Build
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Honest Concept Transparency Pill */}
        <div className="mx-auto mt-5 flex max-w-2xl items-center justify-center gap-2 rounded-full border border-[#D4AF37]/32 bg-[#081326]/85 px-4 py-1.5 text-center text-[11px] text-[#D8DEE8]">
          <Info className="h-3.5 w-3.5 shrink-0 text-[#FFD36A]" />
          <span>
            Original TeraNova Infotech studio concepts crafted to demonstrate
            design quality and architecture — clearly distinguished from client
            deployments.
          </span>
        </div>
      </div>
    </div>
  );
}
