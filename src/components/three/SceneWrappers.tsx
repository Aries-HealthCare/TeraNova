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

const PortalEnergyOverlayCanvas = dynamic(
  () => import("@/components/three/PortalEnergyOverlayCanvas"),
  { ssr: false }
);

const SolutionsCubeCanvas = dynamic(
  () => import("@/components/three/SolutionsCubeCanvas"),
  { ssr: false }
);

const Ambient3DParticlesCanvas = dynamic(
  () => import("@/components/three/Ambient3DParticlesCanvas"),
  { ssr: false }
);

const TeraNovaRobotCanvas = dynamic(
  () => import("@/components/three/TeraNovaRobotCanvas"),
  { ssr: false }
);

export type RobotAnimationClip = "Wave_One_Hand" | "Walking" | "Running";

function RobotStaticFallback() {
  return (
    <div
      aria-label="TeraNova AI Robotic Assistant"
      className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center"
    >
      <div className="relative flex h-44 w-44 items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(245,199,107,0.3),rgba(135,88,245,0.22)_58%,transparent_75%)] blur-2xl" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/brand/tn-shield-mark.png"
          alt="TeraNova Infotech AI Assistant emblem"
          className="relative h-28 w-28 object-contain drop-shadow-[0_0_24px_rgba(255,211,106,0.6)]"
        />
      </div>
      <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#F5D58A]">
        TeraNova AI Companion
      </p>
    </div>
  );
}

function GoldCubeStaticFallback() {
  return (
    <div
      aria-label="Holographic TeraNova solutions core emblem"
      className="flex h-full w-full items-center justify-center p-4"
    >
      <div className="relative flex h-56 w-56 items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(135,88,245,0.34),rgba(212,175,55,0.24)_55%,transparent_75%)] blur-2xl" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/brand/tn-shield-mark.png"
          alt="TeraNova Infotech official TN shield emblem"
          className="relative h-36 w-36 object-contain drop-shadow-[0_0_24px_rgba(255,211,106,0.65)]"
        />
      </div>
    </div>
  );
}

function SubtleFallbackRing() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none flex h-full w-full items-center justify-center"
    >
      <div className="h-56 w-56 rounded-full border border-[#F5C76B]/20 bg-[radial-gradient(circle,rgba(168,85,247,0.16),transparent_70%)]" />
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
          fill="rgba(10,15,34,0.86)"
          stroke="rgba(245,199,107,0.38)"
          strokeWidth="1.5"
        />
        <ellipse
          cx="210"
          cy="170"
          rx="138"
          ry="52"
          stroke="rgba(245,199,107,0.14)"
        />
        <ellipse
          cx="210"
          cy="170"
          rx="74"
          ry="138"
          stroke="rgba(168,85,247,0.18)"
        />
        <path
          d="M108 146 Q158 92 204 112 Q242 126 266 170 Q282 178 294 184 Q314 196 326 214 Q342 238 350 264"
          stroke="#F5C76B"
          strokeWidth="1.6"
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
                fill={active ? "rgba(0,229,255,0.28)" : "rgba(245,199,107,0.24)"}
              />
              <circle
                cx={pt.x}
                cy={pt.y}
                r={active ? 4.5 : 3}
                fill={active ? "#00E5FF" : "#FFF1C6"}
              />
              <text
                x={pt.x + 8}
                y={pt.y + 4}
                fill={active ? "#00E5FF" : "#D8C59B"}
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

export function PortalEnergyOverlay({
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
          <PortalEnergyOverlayCanvas
            isVisible={isVisible}
            scrollProgressRef={scrollProgressRef}
          />
        </SceneErrorBoundary>
      ) : null}
    </div>
  );
}

export function SolutionsCube3D() {
  const { containerRef, canRender3D, isVisible } = useSceneEligibility({
    allowOnTablet: true,
  });

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {canRender3D ? (
        <SceneErrorBoundary fallback={<GoldCubeStaticFallback />}>
          <SolutionsCubeCanvas isVisible={isVisible} />
        </SceneErrorBoundary>
      ) : (
        <GoldCubeStaticFallback />
      )}
    </div>
  );
}

export function Ambient3DParticles({
  variant,
}: {
  variant: "founder" | "about" | "industries" | "portfolio" | "contact";
}) {
  const { containerRef, canRender3D, isVisible } = useSceneEligibility({
    allowOnTablet: true,
  });

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {canRender3D ? (
        <SceneErrorBoundary fallback={null}>
          <Ambient3DParticlesCanvas isVisible={isVisible} variant={variant} />
        </SceneErrorBoundary>
      ) : null}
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

export function TeraNovaRobot3D({
  clipName = "Wave_One_Hand",
}: {
  clipName?: RobotAnimationClip;
}) {
  const { containerRef, canRender3D, isVisible } = useSceneEligibility({
    allowOnTablet: true,
  });

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {canRender3D ? (
        <SceneErrorBoundary fallback={<RobotStaticFallback />}>
          <TeraNovaRobotCanvas isVisible={isVisible} clipName={clipName} />
        </SceneErrorBoundary>
      ) : (
        <RobotStaticFallback />
      )}
    </div>
  );
}
