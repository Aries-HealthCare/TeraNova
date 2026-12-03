import React from "react";
import { technologyMarqueeItems } from "@/data/site-content";

export function TechMarqueeSection() {
  const doubled = [...technologyMarqueeItems, ...technologyMarqueeItems];

  return (
    <section
      id="tech-marquee"
      aria-label="Technologies Supported"
      className="relative border-y border-[#F7F8FC]/10 bg-[#050812] py-9"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
          <span className="font-mono text-[11px] tracking-[0.24em] text-[#A4AEC4] uppercase">
            Engineering Stack Supported by Our Studio
          </span>
          <span className="text-xs text-[#A4AEC4]/70">
            Independent technology expertise — selected per project scope
          </span>
        </div>
      </div>

      <div className="relative overflow-hidden">
        {/* Soft horizontal edge fades */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#070B16] to-transparent sm:w-32"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#070B16] to-transparent sm:w-32"
        />

        <div className="animate-marquee flex items-center gap-4 px-4">
          {doubled.map((item, idx) => (
            <div
              key={`${item.name}-${idx}`}
              className="group flex shrink-0 items-center gap-3 rounded-xl border border-[#F5F7FF]/8 bg-[#0B1224]/55 px-5 py-3 transition-all duration-300 hover:border-[#F5F7FF]/22 hover:bg-[#0B1224]"
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-[#A4AEC4]/45 transition-all duration-300 group-hover:scale-125"
                style={{
                  boxShadow: "0 0 0 rgba(0,0,0,0)",
                }}
              />
              <div className="flex items-baseline gap-2.5">
                <span
                  className="font-display text-sm font-medium tracking-wide text-[#A4AEC4] transition-colors duration-300 group-hover:text-[#F5F7FF]"
                  style={
                    {
                      "--hover-accent": item.accent,
                    } as React.CSSProperties
                  }
                >
                  {item.name}
                </span>
                <span className="font-mono text-[10px] tracking-[0.14em] text-[#A4AEC4]/55 uppercase transition-colors duration-300 group-hover:text-[#00D9FF]">
                  {item.category}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
