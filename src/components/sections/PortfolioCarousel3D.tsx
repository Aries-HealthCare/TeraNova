"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Info,
  Monitor,
  Smartphone,
  Sparkles,
  Tablet,
} from "lucide-react";
import { portfolioProjects } from "@/data/portfolio";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { key: "all", label: "All Projects" },
  { key: "healthcare-physiotherapy", label: "Healthcare" },
  { key: "dental-clinics", label: "Dental" },
  { key: "roofing-construction", label: "Roofing" },
  { key: "hvac-plumbing", label: "HVAC" },
  { key: "interior-design", label: "Interior Design" },
];

type DeviceMode = "desktop" | "tablet" | "mobile";

/**
 * Interactive 3D perspective 5-card floating exhibition stage with
 * Desktop / Tablet / Mobile viewport preview switching, blazing gold-bezel
 * frames, multi-tier brushed-gold pedestal, and explicit Original Concept badges.
 */
export function PortfolioCarousel3D() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [activeIndex, setActiveIndex] = useState(0);
  const [deviceMode, setDeviceMode] = useState<DeviceMode>("desktop");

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
      {/* Controls Row: Category Filter Bar + Device Preview Switcher */}
      <div className="flex flex-col items-center justify-center gap-3 md:flex-row">
        <div className="gold-glass-card inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full p-1.5">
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

        {/* Interactive Desktop / Tablet / Mobile Device Preview Switcher (Section 18) */}
        <div
          role="group"
          aria-label="Preview device form factor"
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

      {/* 3D Perspective Floating Gold-Bezel Display Stage */}
      <div className="relative mx-auto mt-6 max-w-6xl">
        {visibleProjects.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous concept project"
              className="absolute top-[44%] left-0 z-30 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#D4AF37]/85 bg-[#081326]/92 text-[#FFD36A] shadow-[0_0_28px_rgba(212,175,55,0.58)] backdrop-blur-md transition-all hover:scale-110 hover:border-[#F5D58A] hover:text-white sm:left-1"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next concept project"
              className="absolute top-[44%] right-0 z-30 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#D4AF37]/85 bg-[#081326]/92 text-[#FFD36A] shadow-[0_0_28px_rgba(212,175,55,0.58)] backdrop-blur-md transition-all hover:scale-110 hover:border-[#F5D58A] hover:text-white sm:right-1"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* 3D Angled 5-Monitor Fan */}
        <div
          className="relative flex min-h-[385px] items-center justify-center overflow-visible px-4 py-4 sm:min-h-[430px]"
          style={{ perspective: "1450px" }}
        >
          {visibleProjects.map((proj, idx) => {
            const total = visibleProjects.length;
            let offset = idx - safeIndex;
            if (total > 2) {
              if (offset > total / 2) offset -= total;
              if (offset < -total / 2) offset += total;
            }
            const absOffset = Math.abs(offset);
            const isCenter = offset === 0;
            const hidden = absOffset > 2;

            if (hidden) return null;

            const translateX = offset * 255;
            const rotateY = offset * -22;
            const scale = isCenter ? 1 : absOffset === 1 ? 0.83 : 0.68;
            const zIndex = 24 - absOffset * 5;
            const opacity = isCenter ? 1 : absOffset === 1 ? 0.92 : 0.72;

            const centerWidthClass =
              isCenter && deviceMode === "mobile"
                ? "w-[250px] sm:w-[270px]"
                : isCenter && deviceMode === "tablet"
                  ? "w-[82vw] max-w-[400px]"
                  : "w-[86vw] max-w-[540px]";

            const aspectClass =
              isCenter && deviceMode === "mobile"
                ? "aspect-[9/13]"
                : isCenter && deviceMode === "tablet"
                  ? "aspect-[4/3]"
                  : "aspect-[16/9]";

            return (
              <div
                key={proj.slug}
                onClick={() => !isCenter && setActiveIndex(idx)}
                style={{
                  transform: `translateX(${translateX}px) scale(${scale}) rotateY(${rotateY}deg)`,
                  zIndex,
                  opacity,
                  transition: "all 480ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
                className={cn(
                  "absolute overflow-hidden rounded-3xl",
                  centerWidthClass,
                  isCenter
                    ? "gold-hero-panel gold-star-flare cursor-default shadow-[0_26px_80px_-10px_rgba(255,211,106,0.55),0_0_48px_-8px_rgba(0,217,255,0.45)]"
                    : "cursor-pointer border-[1.5px] border-[#D4AF37]/65 bg-[#081326] shadow-[0_18px_48px_-12px_rgba(212,175,55,0.36)] hover:border-[#FFD36A]"
                )}
              >
                {/* Device / Browser Chrome Bar */}
                <div className="flex items-center justify-between border-b border-[#D4AF37]/25 bg-[#05070D]/95 px-4 py-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="flex h-2 w-2 shrink-0 rounded-full bg-[#FFD36A]" />
                    <span className="truncate font-display text-xs font-bold text-[#F5F7FF]">
                      {proj.name}
                    </span>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#00D9FF]/55 bg-[#00D9FF]/15 px-2 py-0.5 font-mono text-[9px] font-semibold tracking-[0.12em] text-[#00D9FF] uppercase">
                    <Sparkles aria-hidden="true" className="h-2.5 w-2.5" />
                    {deviceMode === "mobile" && isCenter
                      ? "Concept"
                      : proj.conceptBadge}
                  </span>
                </div>

                {/* Vivid Un-dimmed Concept Preview */}
                <div
                  className={cn(
                    "relative w-full overflow-hidden bg-[#05070D]",
                    aspectClass
                  )}
                >
                  <Image
                    src={proj.image}
                    alt={proj.imageAlt}
                    fill
                    unoptimized
                    fetchPriority={isCenter ? "high" : "low"}
                    sizes="(max-width: 768px) 86vw, 540px"
                    className="object-cover brightness-[1.08] contrast-[1.08] saturate-[1.14]"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#05070D]/94 via-[#05070D]/36 to-transparent" />

                  <div className="absolute inset-x-4 bottom-4 sm:inset-x-5">
                    <h3
                      className={cn(
                        "font-display font-bold leading-tight text-[#F5F7FF] drop-shadow-[0_2px_12px_rgba(0,0,0,0.92)]",
                        isCenter && deviceMode === "mobile"
                          ? "text-base"
                          : "text-lg sm:text-[1.35rem]"
                      )}
                    >
                      {proj.previewHeadline}
                    </h3>
                    <p className="mt-1 line-clamp-1 text-xs text-[#D8DEE8]/92">
                      {proj.previewSubheadline}
                    </p>
                    {isCenter && (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <Link
                          href={`/portfolio/${proj.slug}`}
                          className="btn-teranova-gradient inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold"
                        >
                          Inspect Case Study
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                        {deviceMode !== "mobile" && (
                          <Link
                            href={`/contact?package=${encodeURIComponent(
                              `Custom website inspired by ${proj.name}`
                            )}`}
                            className="btn-gold-glass inline-flex items-center rounded-full px-4 py-1.5 text-xs font-medium"
                          >
                            Request Similar Build
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Multi-Tier Blazing Brushed-Gold Circular Stage Pedestal */}
        <div className="relative mx-auto -mt-5 max-w-2xl text-center">
          <div
            aria-hidden="true"
            className="mx-auto h-14 w-[96%] rounded-[100%] border-2 border-[#D4AF37]/80 bg-[radial-gradient(ellipse_at_center,rgba(255,211,106,0.45)_0%,rgba(135,88,245,0.28)_44%,rgba(0,217,255,0.18)_68%,transparent_84%)] shadow-[0_0_64px_rgba(212,175,55,0.52),0_0_96px_rgba(135,88,245,0.34)]"
          />
          <div className="gold-hero-panel gold-star-flare mx-auto -mt-10 inline-flex flex-col items-center rounded-2xl px-8 py-3">
            <span className="font-display text-base font-bold text-[#F5D58A]">
              {current.name}
            </span>
            <span className="font-mono text-[10px] font-medium tracking-[0.18em] text-[#D8DEE8] uppercase">
              {current.industry} • {current.conceptBadge}
            </span>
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
