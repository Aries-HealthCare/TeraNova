"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useSceneEligibility } from "@/hooks/useSceneEligibility";
import { SceneErrorBoundary } from "@/components/three/SceneErrorBoundary";

const HeroDigitalCoreCanvas = dynamic(
  () => import("@/components/three/HeroDigitalCoreCanvas"),
  { ssr: false }
);

const AboutAbstractCanvas = dynamic(
  () => import("@/components/three/AboutAbstractCanvas"),
  { ssr: false }
);

const GlobalCoverageGlobeCanvas = dynamic(
  () => import("@/components/three/GlobalCoverageGlobeCanvas"),
  { ssr: false }
);

function HeroCoreStaticFallback() {
  return (
    <div
      className="relative flex h-full w-full items-center justify-center"
      aria-label="TeraNova Digital Core visual emblem"
    >
      <div className="relative h-[280px] w-[280px] sm:h-[360px] sm:w-[360px]">
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(0,217,255,0.28),rgba(52,120,246,0.18)_45%,rgba(121,87,255,0.12)_68%,transparent_76%)] blur-2xl" />
        <svg
          viewBox="0 0 400 400"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative h-full w-full"
          role="img"
          aria-label="Stylized metallic sphere with luminous orbital rings representing the TeraNova Digital Core"
        >
          <defs>
            <radialGradient id="staticSphere" cx="38%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#3B5B9A" />
              <stop offset="45%" stopColor="#121E3D" />
              <stop offset="100%" stopColor="#05070D" />
            </radialGradient>
            <linearGradient id="staticRingBlue" x1="40" y1="120" x2="360" y2="280">
              <stop offset="0%" stopColor="#00D9FF" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#3478F6" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#7957FF" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="staticRingViolet" x1="340" y1="90" x2="60" y2="310">
              <stop offset="0%" stopColor="#7957FF" stopOpacity="0.95" />
              <stop offset="60%" stopColor="#3478F6" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#00D9FF" stopOpacity="0.15" />
            </linearGradient>
          </defs>

          <ellipse
            cx="200"
            cy="200"
            rx="168"
            ry="66"
            transform="rotate(-24 200 200)"
            stroke="url(#staticRingBlue)"
            strokeWidth="2.2"
          />
          <ellipse
            cx="200"
            cy="200"
            rx="154"
            ry="58"
            transform="rotate(34 200 200)"
            stroke="url(#staticRingViolet)"
            strokeWidth="1.8"
          />
          <ellipse
            cx="200"
            cy="200"
            rx="184"
            ry="78"
            transform="rotate(6 200 200)"
            stroke="rgba(0,217,255,0.28)"
            strokeWidth="1"
            strokeDasharray="4 6"
          />

          <circle
            cx="200"
            cy="200"
            r="96"
            fill="url(#staticSphere)"
            stroke="rgba(245,247,255,0.22)"
            strokeWidth="1.5"
          />
          <circle
            cx="200"
            cy="200"
            r="112"
            stroke="rgba(52,120,246,0.34)"
            strokeWidth="1"
            strokeDasharray="2 5"
          />
          <circle cx="322" cy="148" r="5" fill="#00D9FF" />
          <circle cx="82" cy="244" r="4.5" fill="#7957FF" />
          <circle cx="294" cy="272" r="3.5" fill="#F5F7FF" />
        </svg>
      </div>
    </div>
  );
}

function AboutAbstractStaticFallback() {
  return (
    <div className="relative flex h-full w-full items-center justify-center p-6">
      <div className="relative h-64 w-64 sm:h-72 sm:w-72">
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(121,87,255,0.26),rgba(52,120,246,0.14)_52%,transparent_72%)] blur-2xl" />
        <svg
          viewBox="0 0 320 320"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="relative h-full w-full"
          role="img"
          aria-label="Abstract geometric crystal representing engineering and design precision"
        >
          <polygon
            points="160,26 276,94 276,226 160,294 44,226 44,94"
            stroke="rgba(121,87,255,0.45)"
            strokeWidth="1.4"
            fill="rgba(11,18,36,0.72)"
          />
          <polygon
            points="160,64 242,112 242,208 160,256 78,208 78,112"
            stroke="rgba(0,217,255,0.55)"
            strokeWidth="1.4"
            fill="rgba(22,34,68,0.65)"
          />
          <circle
            cx="160"
            cy="160"
            r="46"
            stroke="rgba(245,247,255,0.35)"
            strokeWidth="1.5"
            fill="rgba(52,120,246,0.22)"
          />
          <line x1="160" y1="26" x2="160" y2="294" stroke="rgba(245,247,255,0.14)" />
          <line x1="44" y1="94" x2="276" y2="226" stroke="rgba(245,247,255,0.14)" />
          <line x1="276" y1="94" x2="44" y2="226" stroke="rgba(245,247,255,0.14)" />
        </svg>
      </div>
    </div>
  );
}

function GlobeStaticFallback({ activeMarketId }: { activeMarketId: string }) {
  const nodes: Record<string, { x: number; y: number; label: string }> = {
    usa: { x: 108, y: 146, label: "USA" },
    canada: { x: 124, y: 118, label: "CAN" },
    uk: { x: 204, y: 112, label: "UK" },
    uae: { x: 266, y: 170, label: "UAE" },
    india: { x: 294, y: 184, label: "IND" },
    singapore: { x: 326, y: 214, label: "SGP" },
    australia: { x: 350, y: 264, label: "AUS" },
  };

  return (
    <div className="relative flex h-full w-full items-center justify-center p-4">
      <svg
        viewBox="0 0 420 340"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full max-h-[340px] w-full"
        role="img"
        aria-label="Global remote service delivery network connecting target international markets"
      >
        <circle
          cx="210"
          cy="170"
          r="138"
          fill="rgba(11,18,36,0.85)"
          stroke="rgba(52,120,246,0.34)"
          strokeWidth="1.5"
        />
        <ellipse
          cx="210"
          cy="170"
          rx="138"
          ry="52"
          stroke="rgba(245,247,255,0.1)"
        />
        <ellipse
          cx="210"
          cy="170"
          rx="74"
          ry="138"
          stroke="rgba(245,247,255,0.1)"
        />
        <path
          d="M108 146 Q158 92 204 112 Q242 126 266 170 Q282 178 294 184 Q314 196 326 214 Q342 238 350 264"
          stroke="#3478F6"
          strokeWidth="1.6"
          strokeDasharray="4 4"
        />
        <path
          d="M124 118 Q170 86 204 112"
          stroke="#7957FF"
          strokeWidth="1.5"
        />
        {Object.entries(nodes).map(([id, pt]) => {
          const active = id === activeMarketId;
          return (
            <g key={id}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={active ? 10 : 6}
                fill={active ? "rgba(0,217,255,0.28)" : "rgba(52,120,246,0.22)"}
              />
              <circle
                cx={pt.x}
                cy={pt.y}
                r={active ? 4.5 : 3}
                fill={active ? "#00D9FF" : "#F5F7FF"}
              />
              <text
                x={pt.x + 8}
                y={pt.y + 4}
                fill={active ? "#00D9FF" : "#A4AEC4"}
                fontSize="10"
                fontFamily="monospace"
              >
                {pt.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function HeroDigitalCore() {
  const { containerRef, canRender3D, isVisible } = useSceneEligibility({
    allowOnTablet: true,
  });

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {canRender3D ? (
        <SceneErrorBoundary fallback={<HeroCoreStaticFallback />}>
          <HeroDigitalCoreCanvas isVisible={isVisible} />
        </SceneErrorBoundary>
      ) : (
        <HeroCoreStaticFallback />
      )}
    </div>
  );
}

export function AboutAbstractVisual() {
  const { containerRef, canRender3D, isVisible } = useSceneEligibility({
    allowOnTablet: true,
  });

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {canRender3D ? (
        <SceneErrorBoundary fallback={<AboutAbstractStaticFallback />}>
          <AboutAbstractCanvas isVisible={isVisible} />
        </SceneErrorBoundary>
      ) : (
        <AboutAbstractStaticFallback />
      )}
    </div>
  );
}

export function GlobalCoverageGlobe({
  activeMarketId,
  onSelectMarket,
}: {
  activeMarketId: string;
  onSelectMarket: (id: string) => void;
}) {
  const { containerRef, canRender3D, isVisible } = useSceneEligibility({
    allowOnTablet: true,
  });

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {canRender3D ? (
        <SceneErrorBoundary
          fallback={<GlobeStaticFallback activeMarketId={activeMarketId} />}
        >
          <GlobalCoverageGlobeCanvas
            isVisible={isVisible}
            activeMarketId={activeMarketId}
            onSelectMarket={onSelectMarket}
          />
        </SceneErrorBoundary>
      ) : (
        <GlobeStaticFallback activeMarketId={activeMarketId} />
      )}
    </div>
  );
}
