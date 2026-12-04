"use client";

import React from "react";
import dynamic from "next/dynamic";
import { useSceneEligibility } from "@/hooks/useSceneEligibility";
import { SceneErrorBoundary } from "@/components/three/SceneErrorBoundary";
import type { ServiceDeviceFocus } from "@/components/three/ServicesHardwareShowcaseCanvas";
import type {
  DeviceFormFactor,
  DeviceScreenSpec,
} from "@/lib/three/device-screen-textures";

const HomePortalSceneCanvas = dynamic(
  () => import("@/components/three/HomePortalSceneCanvas"),
  { ssr: false }
);

const AboutStudioCanvas = dynamic(
  () => import("@/components/three/AboutStudioCanvas"),
  { ssr: false }
);

const GlobalCoverageGlobeCanvas = dynamic(
  () => import("@/components/three/GlobalCoverageGlobeCanvas"),
  { ssr: false }
);

const ServicesHardwareShowcaseCanvas = dynamic(
  () => import("@/components/three/ServicesHardwareShowcaseCanvas"),
  { ssr: false }
);

const SolutionsCubeCanvas = dynamic(
  () => import("@/components/three/SolutionsCubeCanvas"),
  { ssr: false }
);

const TeraNovaRobotCanvas = dynamic(
  () => import("@/components/three/TeraNovaRobotCanvas"),
  { ssr: false }
);

const PortfolioDeviceStageCanvas = dynamic(
  () => import("@/components/three/PortfolioDeviceStageCanvas"),
  { ssr: false }
);

const PricingPlatformsCanvas = dynamic(
  () => import("@/components/three/PricingPlatformsCanvas"),
  { ssr: false }
);

const Ambient3DParticlesCanvas = dynamic(
  () => import("@/components/three/Ambient3DParticlesCanvas"),
  { ssr: false }
);

const AutomationGearsCanvas = dynamic(
  () => import("@/components/three/AutomationGearsCanvas"),
  { ssr: false }
);

const PartnershipBridgeCanvas = dynamic(
  () => import("@/components/three/PartnershipBridgeCanvas"),
  { ssr: false }
);

const AuditDiagnosticCanvas = dynamic(
  () => import("@/components/three/AuditDiagnosticCanvas"),
  { ssr: false }
);

export type RobotInteractionMode = "Idle" | "Wave_One_Hand";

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
      className="pointer-events-none flex h-full w-full items-center justify-center p-6"
    >
      <div className="h-52 w-52 rounded-full border border-[#D4AF37]/30 bg-[radial-gradient(circle,rgba(212,175,55,0.14),rgba(135,88,245,0.12)_55%,transparent_75%)] shadow-[0_0_48px_rgba(212,175,55,0.18)]" />
    </div>
  );
}

function GlobePosterFallback({ activeMarketId }: { activeMarketId: string }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/scenes/posters/earth-poster.webp"
        alt={`Photorealistic 3D Planet Earth highlighting ${activeMarketId} market coverage`}
        className="h-full w-full object-contain"
      />
    </div>
  );
}

function RobotPosterFallback() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/scenes/posters/robot-poster.webp"
        alt="TeraNova Infotech rigged 3D AI robotic companion standing on a brushed-gold stage"
        className="h-full w-full object-contain"
      />
    </div>
  );
}

export function HomePortalScene({
  scrollProgressRef,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const { containerRef, canRender3D, isVisible, qualityTier } =
    useSceneEligibility({
      allowOnTablet: true,
      allowOnMobile: true,
      eager: true,
    });

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {canRender3D ? (
        <SceneErrorBoundary fallback={null}>
          <HomePortalSceneCanvas
            isVisible={isVisible}
            scrollProgressRef={scrollProgressRef}
            qualityTier={qualityTier}
          />
        </SceneErrorBoundary>
      ) : null}
    </div>
  );
}

export function SolutionsCube3D({
  exploded = false,
  scrollProgressRef,
}: {
  exploded?: boolean;
  scrollProgressRef?: React.MutableRefObject<number>;
}) {
  const {
    containerRef,
    canRender3D,
    isVisible,
    hasEnteredViewport,
    qualityTier,
  } = useSceneEligibility({
    allowOnTablet: true,
    allowOnMobile: true,
    eager: true,
  });

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {canRender3D && hasEnteredViewport ? (
        <SceneErrorBoundary fallback={<GoldCubeStaticFallback />}>
          <SolutionsCubeCanvas
            isVisible={isVisible}
            exploded={exploded}
            scrollProgressRef={scrollProgressRef}
            qualityTier={qualityTier}
          />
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
  const {
    containerRef,
    canRender3D,
    isVisible,
    hasEnteredViewport,
    qualityTier,
  } = useSceneEligibility({
    allowOnTablet: true,
    allowOnMobile: false,
  });

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {canRender3D && hasEnteredViewport ? (
        <SceneErrorBoundary fallback={null}>
          <Ambient3DParticlesCanvas
            isVisible={isVisible}
            variant={variant}
            qualityTier={qualityTier}
          />
        </SceneErrorBoundary>
      ) : null}
    </div>
  );
}

export function ServicesHardwareShowcase3D({
  deviceFocus = "laptop",
  scrollProgressRef,
}: {
  deviceFocus?: ServiceDeviceFocus;
  scrollProgressRef?: React.MutableRefObject<number>;
}) {
  const {
    containerRef,
    canRender3D,
    isVisible,
    hasEnteredViewport,
    qualityTier,
  } = useSceneEligibility({
    allowOnTablet: true,
    allowOnMobile: true,
    eager: true,
  });

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {canRender3D && hasEnteredViewport ? (
        <SceneErrorBoundary fallback={<SubtleFallbackRing />}>
          <ServicesHardwareShowcaseCanvas
            isVisible={isVisible}
            deviceFocus={deviceFocus}
            scrollProgressRef={scrollProgressRef}
            qualityTier={qualityTier}
          />
        </SceneErrorBoundary>
      ) : (
        <SubtleFallbackRing />
      )}
    </div>
  );
}

export function AboutStudioVisual() {
  const {
    containerRef,
    canRender3D,
    isVisible,
    hasEnteredViewport,
    qualityTier,
  } = useSceneEligibility({
    allowOnTablet: true,
    allowOnMobile: true,
  });

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {canRender3D && hasEnteredViewport ? (
        <SceneErrorBoundary fallback={<SubtleFallbackRing />}>
          <AboutStudioCanvas isVisible={isVisible} qualityTier={qualityTier} />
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
  scrollProgressRef,
}: {
  activeMarketId: string;
  onSelectMarket: (id: string) => void;
  scrollProgressRef?: React.MutableRefObject<number>;
}) {
  const {
    containerRef,
    canRender3D,
    isVisible,
    hasEnteredViewport,
    qualityTier,
  } = useSceneEligibility({
    allowOnTablet: true,
    allowOnMobile: true,
  });

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {canRender3D && hasEnteredViewport ? (
        <SceneErrorBoundary
          fallback={<GlobePosterFallback activeMarketId={activeMarketId} />}
        >
          <GlobalCoverageGlobeCanvas
            isVisible={isVisible}
            activeMarketId={activeMarketId}
            onSelectMarket={onSelectMarket}
            scrollProgressRef={scrollProgressRef}
            qualityTier={qualityTier}
          />
        </SceneErrorBoundary>
      ) : (
        <GlobePosterFallback activeMarketId={activeMarketId} />
      )}
    </div>
  );
}

export function TeraNovaRobot3D({
  mode = "Idle",
  interactionPulse = 0,
}: {
  mode?: RobotInteractionMode;
  interactionPulse?: number;
}) {
  const {
    containerRef,
    canRender3D,
    isVisible,
    hasEnteredViewport,
    qualityTier,
  } = useSceneEligibility({
    allowOnTablet: true,
    allowOnMobile: true,
  });

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {canRender3D && hasEnteredViewport ? (
        <SceneErrorBoundary fallback={<RobotPosterFallback />}>
          <TeraNovaRobotCanvas
            isVisible={isVisible}
            mode={mode}
            interactionPulse={interactionPulse}
            qualityTier={qualityTier}
          />
        </SceneErrorBoundary>
      ) : (
        <RobotPosterFallback />
      )}
    </div>
  );
}

export function PortfolioDeviceStage3D({
  spec,
  deviceMode = "desktop",
  onSelectDevice,
}: {
  spec: DeviceScreenSpec;
  deviceMode?: DeviceFormFactor;
  onSelectDevice?: (mode: DeviceFormFactor) => void;
}) {
  const {
    containerRef,
    canRender3D,
    isVisible,
    hasEnteredViewport,
    qualityTier,
  } = useSceneEligibility({
    allowOnTablet: true,
    allowOnMobile: true,
    eager: true,
  });

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {canRender3D && hasEnteredViewport ? (
        <SceneErrorBoundary fallback={<SubtleFallbackRing />}>
          <PortfolioDeviceStageCanvas
            isVisible={isVisible}
            spec={spec}
            deviceMode={deviceMode}
            onSelectDevice={onSelectDevice}
            qualityTier={qualityTier}
          />
        </SceneErrorBoundary>
      ) : (
        <SubtleFallbackRing />
      )}
    </div>
  );
}

export function PricingPlatforms3D({
  scrollProgressRef,
}: {
  scrollProgressRef?: React.MutableRefObject<number>;
}) {
  const {
    containerRef,
    canRender3D,
    isVisible,
    hasEnteredViewport,
    qualityTier,
  } = useSceneEligibility({
    allowOnTablet: true,
    allowOnMobile: true,
    eager: true,
  });

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {canRender3D && hasEnteredViewport ? (
        <SceneErrorBoundary fallback={null}>
          <PricingPlatformsCanvas
            isVisible={isVisible}
            scrollProgressRef={scrollProgressRef}
            qualityTier={qualityTier}
          />
        </SceneErrorBoundary>
      ) : null}
    </div>
  );
}

export function AutomationGears3D({ pulseKey = 0 }: { pulseKey?: number }) {
  const {
    containerRef,
    canRender3D,
    isVisible,
    hasEnteredViewport,
    qualityTier,
  } = useSceneEligibility({
    allowOnTablet: true,
    allowOnMobile: true,
  });

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {canRender3D && hasEnteredViewport ? (
        <SceneErrorBoundary fallback={null}>
          <AutomationGearsCanvas
            isVisible={isVisible}
            pulseKey={pulseKey}
            qualityTier={qualityTier}
          />
        </SceneErrorBoundary>
      ) : null}
    </div>
  );
}

export function PartnershipBridge3D({
  scrollProgressRef,
}: {
  scrollProgressRef?: React.MutableRefObject<number>;
}) {
  const {
    containerRef,
    canRender3D,
    isVisible,
    hasEnteredViewport,
    qualityTier,
  } = useSceneEligibility({
    allowOnTablet: true,
    allowOnMobile: true,
    eager: true,
  });

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {canRender3D && hasEnteredViewport ? (
        <SceneErrorBoundary fallback={null}>
          <PartnershipBridgeCanvas
            isVisible={isVisible}
            scrollProgressRef={scrollProgressRef}
            qualityTier={qualityTier}
          />
        </SceneErrorBoundary>
      ) : null}
    </div>
  );
}

export function AuditDiagnostic3D() {
  const {
    containerRef,
    canRender3D,
    isVisible,
    hasEnteredViewport,
    qualityTier,
  } = useSceneEligibility({
    allowOnTablet: true,
    allowOnMobile: true,
    eager: true,
  });

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {canRender3D && hasEnteredViewport ? (
        <SceneErrorBoundary fallback={<SubtleFallbackRing />}>
          <AuditDiagnosticCanvas isVisible={isVisible} qualityTier={qualityTier} />
        </SceneErrorBoundary>
      ) : (
        <SubtleFallbackRing />
      )}
    </div>
  );
}
