"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Clock, Globe2, Info } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/MotionPrimitives";
import { GlobalCoverageGlobe } from "@/components/three/SceneWrappers";
import { globalMarkets } from "@/data/site-content";
import { cn } from "@/lib/utils";

export function GlobalCoverageSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollProgressRef = useRef<number>(0);
  const [activeMarketId, setActiveMarketId] = useState<string>(globalMarkets[0].id);
  const activeMarket =
    globalMarkets.find((m) => m.id === activeMarketId) ?? globalMarkets[0];

  useEffect(() => {
    if (!sectionRef.current || typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="global-coverage"
      ref={sectionRef}
      className="relative overflow-hidden border-t border-[#D4AF37]/20 bg-[#05070D] py-24 sm:py-28 lg:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_55%_at_28%_50%,rgba(22,140,255,0.14),transparent_68%),radial-gradient(ellipse_48%_42%_at_80%_30%,rgba(212,175,55,0.1),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left: Interactive Photorealistic 3D Planet Earth */}
          <div className="lg:col-span-6">
            <Reveal>
              <div className="gold-hero-panel relative overflow-hidden rounded-3xl p-4 sm:p-5">
                <div className="flex items-center justify-between border-b border-[#D4AF37]/20 px-2 pb-3">
                  <span className="font-mono text-[10px] tracking-[0.22em] text-[#FFD36A] uppercase">
                    Photorealistic 3D Earth // Drag to Rotate
                  </span>
                  <span className="font-mono text-[10px] text-[#00D9FF]">
                    7 Target Markets
                  </span>
                </div>

                <div className="h-[340px] w-full sm:h-[420px]">
                  <GlobalCoverageGlobe
                    activeMarketId={activeMarketId}
                    onSelectMarket={setActiveMarketId}
                    scrollProgressRef={scrollProgressRef}
                  />
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#D4AF37]/20 px-2 pt-3 text-xs text-[#D8DEE8]/85">
                  <span className="font-medium text-[#F5F7FF]">
                    Highlighted Market: {activeMarket.name}
                  </span>
                  <span className="font-mono text-[10px] text-[#FFD36A]">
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
                    <span className="text-gradient-signature">
                      International Markets.
                    </span>
                  </>
                }
                description="Our remote-first delivery workflow supports businesses and partner agencies across major international time zones with structured written communication, staging links and transparent milestones."
              />
            </Reveal>

            <div className="mt-5 inline-flex items-start gap-2 rounded-xl border border-[#D4AF37]/25 bg-[#081326]/75 px-3.5 py-2.5 text-xs text-[#D8DEE8]/84">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFD36A]" />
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
                    aria-pressed={isSelected}
                    onClick={() => setActiveMarketId(market.id)}
                    className={cn(
                      "rounded-xl border px-3.5 py-3 text-left transition-all duration-200",
                      isSelected
                        ? "border-[#FFD36A]/75 bg-gradient-to-br from-[#D4AF37]/22 via-[#8758F5]/16 to-[#081326] text-[#F5F7FF] shadow-[0_0_24px_-10px_rgba(255,211,106,0.55)]"
                        : "border-[#D4AF37]/20 bg-[#081326]/60 text-[#D8DEE8]/80 hover:border-[#FFD36A]/48 hover:text-[#F5F7FF]"
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "h-2 w-2 rounded-full",
                          isSelected
                            ? "bg-[#00D9FF] shadow-[0_0_8px_#00D9FF]"
                            : "bg-[#FFD36A]/75"
                        )}
                      />
                      <span className="text-sm font-medium">{market.name}</span>
                    </div>
                    <div className="mt-1 font-mono text-[10px] text-[#D8DEE8]/70">
                      {market.region}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Market Focus Detail */}
            <div className="gold-glass-card mt-5 rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#F5F7FF]">
                  <Globe2 className="h-4 w-4 text-[#FFD36A]" />
                  {activeMarket.name} — {activeMarket.region}
                </div>
                <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#00D9FF]">
                  <Clock className="h-3.5 w-3.5 text-[#FFD36A]" />
                  {activeMarket.timezone}
                </div>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-[#D8DEE8]/84">
                {activeMarket.focus}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
