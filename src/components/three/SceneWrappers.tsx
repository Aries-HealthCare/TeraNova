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

const OpticalGlassPortalCanvas = dynamic(
  () => import("@/components/three/OpticalGlassPortalCanvas"),
  { ssr: false }
);

const PrecisionHardwareCanvas = dynamic(
  () => import("@/components/three/PrecisionHardwareCanvas"),
  { ssr: false }
);

const ArchitecturalHelixCanvas = dynamic(
  () => import("@/components/three/ArchitecturalHelixCanvas"),
  { ssr: false }
);

function SubtleFallbackRing() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none flex h-full w-full items-center justify-center"
    >
      <div className="h-64 w-64 rounded-full border border-[#F7F8FC]/12 bg-[radial-gradient(circle,rgba(46,116,255,0.14),transparent_70%)]" />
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
          fill="rgba(10,17,34,0.85)"
          stroke="rgba(197,206,224,0.28)"
          strokeWidth="1.4"
        />
        <ellipse
          cx="210"
          cy="170"
          rx="138"
          ry="52"
          stroke="rgba(247,248,252,0.1)"
        />
        <ellipse
          cx="210"
          cy="170"
          rx="74"
          ry="138"
          stroke="rgba(247,248,252,0.1)"
        />
        <path
          d="M108 146 Q158 92 204 112 Q242 126 266 170 Q282 178 294 184 Q314 196 326 214 Q342 238 350 264"
          stroke="#2E74FF"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        {Object.entries(nodes).map(([id, pt]) => {
          const active = id === activeMarketId;
          return (
            <g key={id}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={active ? 10 : 6}
                fill={active ? "rgba(56,217,255,0.26)" : "rgba(46,116,255,0.2)"}
              />
              <circle
                cx={pt.x}
                cy={pt.y}
                r={active ? 4.5 : 3}
                fill={active ? "#38D9FF" : "#F7F8FC"}
              />
              <text
                x={pt.x + 8}
                y={pt.y + 4}
                fill={active ? "#38D9FF" : "#98A4BE"}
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

export function OpticalGlassPortal({
  scrollProgressRef,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const { containerRef, canRender3D, isVisible } = useSceneEligibility({
    allowOnTablet: true,
  });

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {canRender3D ? (
        <SceneErrorBoundary fallback={null}>
          <OpticalGlassPortalCanvas
            isVisible={isVisible}
            scrollProgressRef={scrollProgressRef}
          />
        </SceneErrorBoundary>
      ) : null}
    </div>
  );
}

export function PrecisionHardwareVisual() {
  const { containerRef, canRender3D, isVisible } = useSceneEligibility({
    allowOnTablet: true,
  });

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {canRender3D ? (
        <SceneErrorBoundary fallback={<SubtleFallbackRing />}>
          <PrecisionHardwareCanvas isVisible={isVisible} />
        </SceneErrorBoundary>
      ) : (
        <SubtleFallbackRing />
      )}
    </div>
  );
}

export function ArchitecturalHelixVisual() {
  const { containerRef, canRender3D, isVisible } = useSceneEligibility({
    allowOnTablet: true,
  });

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {canRender3D ? (
        <SceneErrorBoundary fallback={<SubtleFallbackRing />}>
          <ArchitecturalHelixCanvas isVisible={isVisible} />
        </SceneErrorBoundary>
      ) : (
        <SubtleFallbackRing />
      )}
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
        <SceneErrorBoundary fallback={<SubtleFallbackRing />}>
          <HeroDigitalCoreCanvas isVisible={isVisible} />
        </SceneErrorBoundary>
      ) : (
        <SubtleFallbackRing />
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
        <SceneErrorBoundary fallback={<SubtleFallbackRing />}>
          <AboutAbstractCanvas isVisible={isVisible} />
        </SceneErrorBoundary>
      ) : (
        <SubtleFallbackRing />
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
