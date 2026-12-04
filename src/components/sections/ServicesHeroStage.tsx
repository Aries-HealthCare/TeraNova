"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Laptop, Smartphone, Tablet } from "lucide-react";
import { ServicesHardwareShowcase3D } from "@/components/three/SceneWrappers";
import type { ServiceDeviceFocus } from "@/components/three/ServicesHardwareShowcaseCanvas";
import { cn } from "@/lib/utils";

const focusOptions: {
  id: ServiceDeviceFocus;
  label: string;
  caption: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "laptop",
    label: "Web & 3D Engineering",
    caption: "Hinged Titanium Laptop",
    icon: Laptop,
  },
  {
    id: "tablet",
    label: "UI/UX Systems",
    caption: "Touchscreen Tablet",
    icon: Tablet,
  },
  {
    id: "mobile",
    label: "Mobile Apps",
    caption: "iOS & Android Smartphone",
    icon: Smartphone,
  },
];

export function ServicesHeroStage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef<number>(0);
  const [deviceFocus, setDeviceFocus] = useState<ServiceDeviceFocus>("laptop");

  useEffect(() => {
    if (!containerRef.current || typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top 85%",
        end: "bottom top",
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className="gold-hero-panel relative overflow-hidden rounded-3xl p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D4AF37]/20 px-2 pb-3">
        <span className="font-mono text-[10px] tracking-[0.22em] text-[#FFD36A] uppercase">
          3D Multi-Device Exhibition // Drag to Orbit
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#00D9FF]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#00D9FF] shadow-[0_0_8px_#00D9FF]" />
          Hinged Hardware Rig
        </span>
      </div>

      <div className="h-[340px] w-full sm:h-[400px]">
        <ServicesHardwareShowcase3D
          deviceFocus={deviceFocus}
          scrollProgressRef={scrollProgressRef}
        />
      </div>

      <div className="mt-2 border-t border-[#D4AF37]/20 pt-3">
        <div
          role="group"
          aria-label="Inspect engineering device platform"
          className="grid grid-cols-3 gap-2"
        >
          {focusOptions.map((opt) => {
            const Icon = opt.icon;
            const active = deviceFocus === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setDeviceFocus(opt.id)}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-medium transition-all",
                  active
                    ? "btn-teranova-gradient border-[#FFD36A]/65 text-[#F5F7FF]"
                    : "border-[#D4AF37]/25 bg-[#05070D]/75 text-[#D8DEE8]/85 hover:border-[#FFD36A]/55"
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
