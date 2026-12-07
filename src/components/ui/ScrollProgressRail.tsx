"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/**
 * Minimalist vertical scroll-progress telemetry rail inspired by editorial luxury
 * 3D web experiences. Hidden on compact viewports so mobile reading stays uncluttered.
 */
export function ScrollProgressRail() {
  const pathname = usePathname();
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      if (maxScroll <= 0) {
        setPercent(0);
        return;
      }
      const next = Math.min(100, Math.max(0, Math.round((window.scrollY / maxScroll) * 100)));
      setPercent(next);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  if (pathname?.endsWith("/live") || pathname?.startsWith("/admin")) {
    return null;
  }

  const activeSegments = Math.round((percent / 100) * 8);

  return (
    <aside
      aria-hidden="true"
      className="pointer-events-none fixed top-1/2 right-4 z-40 hidden -translate-y-1/2 flex-col items-center gap-2 xl:flex"
    >
      <div className="flex flex-col items-center gap-1 rounded-full border border-[#F7F8FC]/12 bg-[#050811]/70 px-1.5 py-2.5 backdrop-blur-md">
        {Array.from({ length: 8 }).map((_, idx) => {
          const lit = idx < activeSegments;
          return (
            <span
              key={idx}
              className={
                lit
                  ? "h-2.5 w-1 rounded-full bg-[#F7F8FC] shadow-[0_0_8px_rgba(56,217,255,0.75)] transition-all duration-200"
                  : "h-2.5 w-1 rounded-full bg-[#F7F8FC]/18 transition-all duration-200"
              }
            />
          );
        })}
      </div>
      <span className="font-mono text-[9px] tracking-[0.18em] text-[#98A4BE]">
        {String(percent).padStart(2, "0")}%
      </span>
    </aside>
  );
}
