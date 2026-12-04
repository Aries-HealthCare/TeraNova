"use client";

import { useEffect, useRef, useState } from "react";
import type { QualityTier } from "@/lib/three/cinematic-engine";

export interface SceneEligibility {
  containerRef: React.RefObject<HTMLDivElement | null>;
  canRender3D: boolean;
  isVisible: boolean;
  hasEnteredViewport: boolean;
  qualityTier: QualityTier;
  fallbackReason: "reduced-motion" | "low-power" | "no-webgl" | null;
}

function detectWebGLCapability(): { supported: boolean; webgl2: boolean } {
  if (typeof window === "undefined") return { supported: false, webgl2: false };
  try {
    const canvas = document.createElement("canvas");
    const gl2 = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false });
    if (gl2) return { supported: true, webgl2: true };
    const gl1 = canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });
    return { supported: Boolean(gl1), webgl2: false };
  } catch {
    return { supported: false, webgl2: false };
  }
}

/**
 * Capability-aware, near-viewport 3D rendering eligibility hook:
 * - "high": Desktop/tablet with WebGL2 & >= 4 CPU threads
 * - "standard": High-capability mobile devices (< 768px with WebGL2, >= 4 cores, >= 4GB RAM if exposed)
 * - "poster": Reduced-motion, Data-Saver mode, missing WebGL, or low-power devices
 * Also defers heavy GLB loading until the section is within 360px of the viewport (`eager` bypasses deferral for above-the-fold heroes).
 */
export function useSceneEligibility(options?: {
  allowOnTablet?: boolean;
  allowOnMobile?: boolean;
  eager?: boolean;
}): SceneEligibility {
  const allowOnTablet = options?.allowOnTablet ?? true;
  const allowOnMobile = options?.allowOnMobile ?? true;
  const eager = options?.eager ?? false;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [canRender3D, setCanRender3D] = useState(false);
  const [isVisible, setIsVisible] = useState(eager);
  const [hasEnteredViewport, setHasEnteredViewport] = useState(eager);
  const [qualityTier, setQualityTier] = useState<QualityTier>("poster");
  const [fallbackReason, setFallbackReason] = useState<
    "reduced-motion" | "low-power" | "no-webgl" | null
  >(null);

  useEffect(() => {
    const evaluate = () => {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (reducedMotion) {
        setCanRender3D(false);
        setQualityTier("poster");
        setFallbackReason("reduced-motion");
        return;
      }

      const nav = navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
        deviceMemory?: number;
      };
      if (nav.connection?.saveData) {
        setCanRender3D(false);
        setQualityTier("poster");
        setFallbackReason("low-power");
        return;
      }

      const cap = detectWebGLCapability();
      if (!cap.supported) {
        setCanRender3D(false);
        setQualityTier("poster");
        setFallbackReason("no-webgl");
        return;
      }

      const width = window.innerWidth;
      const cores = nav.hardwareConcurrency ?? 4;
      const mem = nav.deviceMemory ?? 4;

      if (width < 768) {
        if (!allowOnMobile || !cap.webgl2 || cores < 4 || mem < 4) {
          setCanRender3D(false);
          setQualityTier("poster");
          setFallbackReason("low-power");
          return;
        }
        setCanRender3D(true);
        setQualityTier("standard");
        setFallbackReason(null);
        return;
      }

      if (width < 1024 && !allowOnTablet) {
        setCanRender3D(true);
        setQualityTier("standard");
        setFallbackReason(null);
        return;
      }

      setCanRender3D(true);
      setQualityTier(cores >= 4 && cap.webgl2 ? "high" : "standard");
      setFallbackReason(null);
    };

    evaluate();

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    mq.addEventListener("change", evaluate);
    window.addEventListener("resize", evaluate, { passive: true });
    return () => {
      mq.removeEventListener("change", evaluate);
      window.removeEventListener("resize", evaluate);
    };
  }, [allowOnTablet, allowOnMobile]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIsVisible(true);
      setHasEnteredViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsVisible(entry.isIntersecting);
          if (entry.isIntersecting) {
            setHasEnteredViewport(true);
          }
        }
      },
      { rootMargin: "360px 0px", threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return {
    containerRef,
    canRender3D,
    isVisible,
    hasEnteredViewport,
    qualityTier,
    fallbackReason,
  };
}
