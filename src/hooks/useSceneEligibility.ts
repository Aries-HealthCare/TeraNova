"use client";

import { useEffect, useRef, useState } from "react";

interface SceneEligibility {
  containerRef: React.RefObject<HTMLDivElement | null>;
  canRender3D: boolean;
  isVisible: boolean;
  fallbackReason: "reduced-motion" | "mobile" | "no-webgl" | null;
}

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });
    return Boolean(gl);
  } catch {
    return false;
  }
}

export function useSceneEligibility(options?: {
  allowOnTablet?: boolean;
}): SceneEligibility {
  const allowOnTablet = options?.allowOnTablet ?? true;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [canRender3D, setCanRender3D] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [fallbackReason, setFallbackReason] = useState<
    "reduced-motion" | "mobile" | "no-webgl" | null
  >(null);

  useEffect(() => {
    const evaluate = () => {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (reducedMotion) {
        setCanRender3D(false);
        setFallbackReason("reduced-motion");
        return;
      }

      const minWidth = allowOnTablet ? 768 : 1024;
      const isNarrow = window.innerWidth < minWidth;
      const connection = (
        navigator as Navigator & { connection?: { saveData?: boolean } }
      ).connection;
      if (isNarrow || connection?.saveData) {
        setCanRender3D(false);
        setFallbackReason("mobile");
        return;
      }

      if (!detectWebGLSupport()) {
        setCanRender3D(false);
        setFallbackReason("no-webgl");
        return;
      }

      setCanRender3D(true);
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
  }, [allowOnTablet]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { rootMargin: "120px 0px", threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { containerRef, canRender3D, isVisible, fallbackReason };
}
