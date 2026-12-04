"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";

/**
 * Restrained Golden Optical-Glass Architectural Wipe page transition:
 * Non-blocking (`pointer-events-none`) horizontal gold hairline light-sweep
 * paired with crisp subtle settle; honors `prefers-reduced-motion` immediately.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <>{children}</>;
  }

  return (
    <div className="relative">
      {/* Subtle Golden Light Wipe Accent across top aperture seam */}
      <motion.div
        aria-hidden="true"
        initial={{ scaleX: 1, opacity: 0.9 }}
        animate={{ scaleX: 0, opacity: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        style={{ originX: 1 }}
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-gradient-to-r from-[#00D9FF] via-[#FFD36A] to-[#8758F5] shadow-[0_0_20px_rgba(255,211,106,0.75)]"
      />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </div>
  );
}
