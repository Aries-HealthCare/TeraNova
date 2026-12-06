"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  CheckCircle2,
  Layers,
  Monitor,
  Palette,
  Smartphone,
  Sparkles,
  Tablet,
} from "lucide-react";
import type { PortfolioProject } from "@/data/portfolio";
import { ScrollableSiteBlockPreview } from "@/components/portfolio-demos/ScrollableSiteBlockPreview";
import { cn } from "@/lib/utils";

type ViewportMode = "desktop" | "tablet" | "mobile";
type ScreenTab = "hero" | "funnel" | "architecture";

export function PortfolioInteractivePreview({
  project,
}: {
  project: PortfolioProject;
}) {
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [screen, setScreen] = useState<ScreenTab>("hero");

  return (
    <div className="gold-hero-panel overflow-hidden rounded-3xl p-4 sm:p-6">
      {/* Interactive Toolbar */}
      <div className="flex flex-col items-start justify-between gap-3 border-b border-[#D4AF37]/20 pb-4 md:flex-row md:items-center">
        {/* Screen Switcher */}
        <div
          role="tablist"
          aria-label="Inspect interactive showcase screens"
          className="inline-flex w-full max-w-full flex-wrap items-center gap-1 rounded-xl border border-[#F5F7FF]/12 bg-[#050814]/90 p-1 md:w-auto"
        >
          {(
            [
              { id: "hero", label: "01 · Live Scrollable Site", icon: Sparkles },
              { id: "funnel", label: "02 · Lead Funnel", icon: Layers },
              { id: "architecture", label: "03 · Pages & System", icon: Palette },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = screen === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setScreen(tab.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
                  active
                    ? "bg-gradient-to-r from-[#D4AF37]/25 to-[#00D9FF]/20 text-[#FFF1C6] border border-[#FFD36A]/55"
                    : "text-[#A4AEC4] hover:text-white"
                )}
              >
                <Icon className="h-3.5 w-3.5 text-[#FFD36A]" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Viewport Toggle + Full Live Website Link */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Switch live preview device size"
            className="inline-flex items-center gap-1 rounded-xl border border-[#F5F7FF]/12 bg-[#050814]/90 p-1"
          >
            {(
              [
                { id: "desktop", label: "Desktop", icon: Monitor },
                { id: "tablet", label: "Tablet", icon: Tablet },
                { id: "mobile", label: "Mobile", icon: Smartphone },
              ] as const
            ).map((dev) => {
              const Icon = dev.icon;
              const active = viewport === dev.id;
              return (
                <button
                  key={dev.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setViewport(dev.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
                    active
                      ? "bg-[#FFD36A] font-semibold text-[#05070D]"
                      : "text-[#A4AEC4] hover:text-white"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{dev.label}</span>
                </button>
              );
            })}
          </div>

          <Link
            href={`/portfolio/${project.slug}/live`}
            className="inline-flex items-center gap-1 rounded-xl border border-[#00D9FF]/45 bg-[#00D9FF]/12 px-3 py-2 text-xs font-semibold text-[#00D9FF] transition-colors hover:bg-[#00D9FF]/22 hover:text-white"
          >
            Open Full Live Site
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Responsive Animated Device Frame Stage */}
      <div className="mt-5 flex justify-center">
        <motion.div
          layout
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
          className={cn(
            "@container w-full overflow-hidden rounded-2xl border border-[#D4AF37]/35 bg-[#050814] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.95)]",
            viewport === "desktop" && "max-w-full",
            viewport === "tablet" && "max-w-[min(100%,740px)]",
            viewport === "mobile" && "max-w-[min(100%,375px)] rounded-[28px] border-2 border-[#D4AF37]/60 sm:rounded-[32px]"
          )}
        >
          {/* Browser / Device Header */}
          <div className="flex min-w-0 items-center justify-between gap-2 border-b border-[#F5F7FF]/10 bg-[#090F22] px-3 py-2 sm:px-4 sm:py-2.5">
            <div className="flex shrink-0 items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-300/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            </div>
            <span className="min-w-0 flex-1 truncate text-center font-mono text-[10px] text-[#A4AEC4]">
              https://{project.previewDomain}
              {screen === "funnel"
                ? "/book-quote"
                : screen === "architecture"
                  ? "/sitemap"
                  : ""}
            </span>
            <span className="shrink-0 font-mono text-[9px] tracking-[0.14em] text-[#00D9FF] uppercase">
              {screen === "hero" ? `${viewport} · ↕` : viewport}
            </span>
          </div>

          <AnimatePresence mode="wait">
            {screen === "hero" && (
              <motion.div
                key="screen-hero"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="relative w-full"
              >
                <ScrollableSiteBlockPreview
                  project={project}
                  mode={viewport === "mobile" ? "mobile" : "desktop"}
                  priority
                  heightClass={
                    viewport === "mobile"
                      ? "h-[clamp(360px,62svh,540px)]"
                      : "h-[clamp(340px,60svh,540px)]"
                  }
                />
              </motion.div>
            )}

            {screen === "funnel" && (
              <motion.div
                key="screen-funnel"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="bg-gradient-to-br from-[#070C1D] via-[#050814] to-[#0A1026] p-4 @sm:p-6 @lg:p-10"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#FFD36A] uppercase">
                      Interactive Conversion Flow Preview
                    </span>
                    <h3 className="mt-1 font-display text-lg font-bold text-white @md:text-2xl">
                      How {project.name} Captures Qualified Daily Leads
                    </h3>
                  </div>
                  <span
                    className="rounded-full px-3 py-1 font-mono text-[10px] font-bold text-[#05070D]"
                    style={{ backgroundColor: project.accentHex }}
                  >
                    {project.previewCta}
                  </span>
                </div>

                <div
                  className={cn(
                    "mt-6 grid gap-4",
                    viewport === "mobile" ? "grid-cols-1" : "grid-cols-1 @md:grid-cols-3"
                  )}
                >
                  {project.conversionBlueprint.map((item) => (
                    <div
                      key={item.step}
                      className="rounded-2xl border border-[#D4AF37]/25 bg-[#080F24]/90 p-4 @md:p-5"
                    >
                      <div className="font-mono text-[10px] font-semibold tracking-[0.18em] text-[#00D9FF] uppercase">
                        {item.step}
                      </div>
                      <h4 className="mt-2 font-display text-base font-bold text-white">
                        {item.title}
                      </h4>
                      <p className="mt-2 text-xs leading-relaxed text-[#C5CEE0]">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-6 rounded-2xl border border-[#00D9FF]/25 bg-[#050814]/90 p-4">
                  <div className="font-mono text-[10px] tracking-[0.18em] text-[#FFD36A] uppercase">
                    Key Interactive Conversion Modules Included
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-2 @md:grid-cols-3">
                    {project.previewHighlights.map((hl) => (
                      <div
                        key={hl}
                        className="flex items-center gap-2 rounded-xl border border-[#F5F7FF]/10 bg-[#0B1224] px-3 py-2 text-xs text-white"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#00D9FF]" />
                        <span>{hl}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {screen === "architecture" && (
              <motion.div
                key="screen-arch"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="bg-gradient-to-br from-[#070C1D] via-[#050814] to-[#0A1026] p-4 @sm:p-6 @lg:p-10"
              >
                <div className="grid grid-cols-1 gap-6 @lg:grid-cols-2">
                  <div>
                    <div className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#FFD36A] uppercase">
                      Complete Page Sitemap Blueprint
                    </div>
                    <h3 className="mt-1 font-display text-xl font-bold text-white">
                      {project.pagesDesigned.length} High-Craft Templates
                    </h3>
                    <ul className="mt-4 space-y-2.5">
                      {project.pagesDesigned.map((pg, idx) => (
                        <li
                          key={pg}
                          className="flex items-center gap-3 rounded-xl border border-[#F5F7FF]/10 bg-[#080F24]/85 px-3.5 py-2.5 text-xs text-[#F5F7FF]"
                        >
                          <span className="font-mono text-[10px] text-[#00D9FF]">
                            0{idx + 1}
                          </span>
                          <span>{pg}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <div className="font-mono text-[10px] font-semibold tracking-[0.2em] text-[#00D9FF] uppercase">
                      Visual & Deliverable System
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#C5CEE0]">
                      {project.visualDirection}
                    </p>

                    <div className="mt-5">
                      <div className="font-mono text-[10px] tracking-[0.18em] text-[#A4AEC4] uppercase">
                        Brand Palette Tokens
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {project.palette.map((hex) => (
                          <div
                            key={hex}
                            className="inline-flex items-center gap-2 rounded-xl border border-[#F5F7FF]/14 bg-[#080F24] px-3 py-1.5 font-mono text-xs text-white"
                          >
                            <span
                              className="h-4 w-4 rounded-full border border-white/25"
                              style={{ backgroundColor: hex }}
                            />
                            {hex}
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5">
                      <div className="font-mono text-[10px] tracking-[0.18em] text-[#A4AEC4] uppercase">
                        Deliverables Handed Over
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {project.deliverableScope.map((d) => (
                          <span
                            key={d}
                            className="rounded-lg border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3 py-1 text-xs text-[#FFF1C6]"
                          >
                            {d}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
