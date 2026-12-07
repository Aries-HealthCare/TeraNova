"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  phase: number;
}

const PALETTE = ["#FFD36A", "#00D9FF", "#8758F5", "#F5F7FF"] as const;

export function GlobalAnimatedBackdrop() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === "undefined" || isAdmin) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const motes: DustMote[] = [];
    const pointer = { x: -9999, y: -9999, active: false };
    let scrollY = window.scrollY;
    let lastScrollY = window.scrollY;
    let scrollImpulse = 0;

    const buildMotes = (w: number, h: number) => {
      motes.length = 0;
      const count = w < 768 ? 16 : 34;
      for (let i = 0; i < count; i++) {
        motes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.24,
          vy: (Math.random() - 0.5) * 0.2 - 0.04,
          radius: 0.9 + Math.random() * 1.8,
          color: PALETTE[i % PALETTE.length],
          alpha: 0.28 + Math.random() * 0.52,
          phase: Math.random() * Math.PI * 2,
        });
      }
    };

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildMotes(width, height);
    };

    const handleScroll = () => {
      const nextY = window.scrollY;
      scrollImpulse = Math.max(-18, Math.min(18, (nextY - lastScrollY) * 0.14));
      lastScrollY = nextY;
      scrollY = nextY;
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    handleResize();

    const drawFrame = (timeMs: number, animate: boolean) => {
      ctx.clearRect(0, 0, width, height);

      if (animate) {
        scrollImpulse *= 0.9;
      }

      const maxDist = width < 768 ? 85 : 124;
      const maxDistSq = maxDist * maxDist;
      const parallaxMod = (scrollY * 0.12) % height;

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        if (animate) {
          m.x += m.vx;
          m.y += m.vy - scrollImpulse * 0.08;

          if (pointer.active) {
            const dx = pointer.x - m.x;
            const dy = pointer.y - m.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 400 && distSq < 36000) {
              const force = 0.015 / Math.sqrt(distSq);
              m.x += dx * force * 16;
              m.y += dy * force * 16;
            }
          }

          if (m.x < -20) m.x = width + 20;
          if (m.x > width + 20) m.x = -20;
          if (m.y < -20) m.y = height + 20;
          if (m.y > height + 20) m.y = -20;
        }

        const renderY = (m.y - parallaxMod * (0.18 + (i % 3) * 0.07) + height * 2) % height;
        const twinkle = animate
          ? 0.72 + 0.28 * Math.sin(timeMs * 0.0018 + m.phase)
          : 0.85;

        // Draw crisp glowing dust grain
        ctx.globalAlpha = m.alpha * twinkle;
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(m.x, renderY, m.radius, 0, Math.PI * 2);
        ctx.fill();

        // Transient geometric constellation hairlines
        for (let j = i + 1; j < motes.length; j++) {
          const n = motes[j];
          const ny = (n.y - parallaxMod * (0.18 + (j % 3) * 0.07) + height * 2) % height;
          const dx = m.x - n.x;
          const dy = renderY - ny;
          const distSq = dx * dx + dy * dy;
          if (distSq < maxDistSq) {
            const lineAlpha = (1 - Math.sqrt(distSq) / maxDist) * 0.14;
            ctx.globalAlpha = lineAlpha;
            ctx.strokeStyle = i % 2 === 0 ? "#FFD36A" : "#00D9FF";
            ctx.lineWidth = 0.65;
            ctx.beginPath();
            ctx.moveTo(m.x, renderY);
            ctx.lineTo(n.x, ny);
            ctx.stroke();
          }
        }
      }

      ctx.globalAlpha = 1;
    };

    if (reducedMotionQuery.matches) {
      drawFrame(0, false);
      window.addEventListener("resize", handleResize);
      return () => {
        window.removeEventListener("resize", handleResize);
      };
    }

    let rafId = 0;
    let lastDraw = 0;
    const renderLoop = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      if (now - lastDraw >= 32) {
        lastDraw = now;
        drawFrame(now, true);
      }
      rafId = window.requestAnimationFrame(renderLoop);
    };

    const handleVisibility = () => {
      if (!document.hidden && !rafId) {
        lastDraw = performance.now();
        drawFrame(lastDraw, true);
        rafId = window.requestAnimationFrame(renderLoop);
      }
    };

    rafId = window.requestAnimationFrame(renderLoop);
    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    if (finePointer) {
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      window.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    }
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
      if (finePointer) {
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerleave", handlePointerLeave);
      }
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [isAdmin]);

  if (isAdmin) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#05070D]"
    >
      {/* Slow-orbiting GPU-composited Aurora Gradient Clouds */}
      <div className="aurora-ribbon-a" />
      <div className="aurora-ribbon-b" />
      <div className="aurora-ribbon-c" />

      {/* Animated Architectural Blueprint Grid Overlay */}
      <div className="backdrop-blueprint-grid" />

      {/* HiDPI Interactive 2D Constellation & Gold-Dust Field */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
      />
    </div>
  );
}
