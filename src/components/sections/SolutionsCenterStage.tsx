"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Layers, Minimize2 } from "lucide-react";
import { SolutionsCube3D } from "@/components/three/SceneWrappers";
import { cn } from "@/lib/utils";

export function SolutionsCenterStage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef<number>(0);
  const [exploded, setExploded] = useState(false);

  useEffect(() => {
    if (!containerRef.current || typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top 80%",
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
      className="relative mx-auto h-[290px] w-full max-w-[460px] sm:h-[390px] lg:col-span-4 lg:h-[440px]"
    >
      <div
        aria-hidden="true"
        className="animate-hdr-pulse pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(255,211,106,0.28)_0%,rgba(0,217,255,0.2)_44%,rgba(135,88,245,0.22)_66%,transparent_80%)] blur-2xl"
      />
      <SolutionsCube3D
        exploded={exploded}
        scrollProgressRef={scrollProgressRef}
      />

      {/* Accessible Interactive Exploded-View Control */}
      <div className="absolute inset-x-0 bottom-1 z-10 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          aria-pressed={exploded}
          onClick={() => setExploded((prev) => !prev)}
          className={cn(
            "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 backdrop-blur-md transition-all",
            exploded
              ? "border-[#FFD36A] bg-[#D4AF37]/25 text-[#FFF1C6]"
              : "border-[#D4AF37]/45 bg-[#05070D]/85 text-[#F5D58A] hover:border-[#FFD36A]"
          )}
        >
          <Image
            src="/images/brand/tn-shield-mark.png"
            alt=""
            width={16}
            height={16}
            className="h-4 w-4 object-contain"
          />
          {exploded ? (
            <>
              <Minimize2 className="h-3.5 w-3.5 text-[#00D9FF]" />
              <span className="font-mono text-[10px] tracking-[0.14em] uppercase">
                Reassemble Shell
              </span>
            </>
          ) : (
            <>
              <Layers className="h-3.5 w-3.5 text-[#FFD36A]" />
              <span className="font-mono text-[10px] tracking-[0.14em] uppercase">
                Inspect Architecture
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
