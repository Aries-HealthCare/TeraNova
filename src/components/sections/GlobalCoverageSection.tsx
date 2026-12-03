"use client";

import React, { useState } from "react";
import { Clock, Globe2, Info } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/MotionPrimitives";
import { GlobalCoverageGlobe } from "@/components/three/SceneWrappers";
import { globalMarkets } from "@/data/site-content";
import { cn } from "@/lib/utils";

export function GlobalCoverageSection() {
  const [activeMarketId, setActiveMarketId] = useState<string>(globalMarkets[0].id);
  const activeMarket =
    globalMarkets.find((m) => m.id === activeMarketId) ?? globalMarkets[0];

  return (
    <section
      id="global-coverage"
      className="relative overflow-hidden border-t border-[#F5F7FF]/8 bg-[#070D1D] py-24 sm:py-28 lg:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_55%_at_30%_50%,rgba(52,120,246,0.14),transparent_68%),radial-gradient(ellipse_48%_42%_at_80%_30%,rgba(121,87,255,0.12),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left: Interactive 3D Globe */}
          <div className="lg:col-span-6">
            <Reveal>
              <div className="glass-panel-elevated relative overflow-hidden rounded-3xl p-4 sm:p-5">
                <div className="flex items-center justify-between border-b border-[#F5F7FF]/10 px-2 pb-3">
                  <span className="font-mono text-[10px] tracking-[0.22em] text-[#00D9FF] uppercase">
                    Remote Delivery Network // Drag to Rotate
                  </span>
                  <span className="font-mono text-[10px] text-[#A4AEC4]">
                    7 Target Markets
                  </span>
                </div>

                <div className="h-[320px] w-full sm:h-[400px]">
                  <GlobalCoverageGlobe
                    activeMarketId={activeMarketId}
                    onSelectMarket={setActiveMarketId}
                  />
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#F5F7FF]/10 px-2 pt-3 text-xs text-[#A4AEC4]">
                  <span className="font-medium text-[#F5F7FF]">
                    Highlighted Market: {activeMarket.name}
                  </span>
                  <span className="font-mono text-[10px] text-[#00D9FF]">
                    {activeMarket.timezone}
                  </span>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Right: Target Market Directory */}
          <div className="lg:col-span-6">
            <Reveal>
              <SectionHeading
                eyebrow="Global Service Coverage"
                title={
                  <>
                    Engineered Remotely for{" "}
                    <span className="text-gradient-brand">
                      International Markets.
                    </span>
                  </>
                }
                description="Our remote-first delivery workflow supports businesses and partner agencies across major international time zones with structured written communication, staging links and transparent milestones."
              />
            </Reveal>

            <div className="mt-5 inline-flex items-start gap-2 rounded-xl border border-[#F5F7FF]/10 bg-[#05070D]/70 px-3.5 py-2.5 text-xs text-[#A4AEC4]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00D9FF]" />
              <span>
                Regions below represent markets served remotely or targeted by
                TeraNova Infotech — not physical branch office locations.
              </span>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {globalMarkets.map((market) => {
                const isSelected = market.id === activeMarket.id;
                return (
                  <button
                    key={market.id}
                    type="button"
                    onClick={() => setActiveMarketId(market.id)}
                    className={cn(
                      "rounded-xl border px-3.5 py-3 text-left transition-all duration-200",
                      isSelected
                        ? "border-[#00D9FF]/55 bg-gradient-to-br from-[#3478F6]/20 to-[#0B1224] text-[#F5F7FF]"
                        : "border-[#F5F7FF]/10 bg-[#05070D]/65 text-[#A4AEC4] hover:border-[#F5F7FF]/25 hover:text-[#F5F7FF]"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "h-2 w-2 rounded-full",
                          isSelected ? "bg-[#00D9FF]" : "bg-[#7957FF]/70"
                        )}
                      />
                      <span className="text-sm font-medium">{market.name}</span>
                    </div>
                    <div className="mt-1 font-mono text-[10px] text-[#A4AEC4]/80">
                      {market.region}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Market Focus Detail */}
            <div className="glass-panel mt-5 rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F7FF]">
                  <Globe2 className="h-4 w-4 text-[#00D9FF]" />
                  {activeMarket.name} — {activeMarket.region}
                </div>
                <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#A4AEC4]">
                  <Clock className="h-3.5 w-3.5 text-[#7957FF]" />
                  {activeMarket.timezone}
                </div>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#A4AEC4]">
                {activeMarket.focus}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
