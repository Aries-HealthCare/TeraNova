"use client";

import React, { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { NormalizedGlb } from "@/components/three/NormalizedGlb";
import {
  CinematicCameraRig,
  HOME_PORTAL_FRAME,
} from "@/components/three/engine/CinematicCameraRig";
import { PortalOpeningMechanism } from "@/components/three/engine/PortalOpeningMechanism";
import { PortalCosmicVortex } from "@/components/three/engine/PortalCosmicVortex";
import { PortalIdleVideoCore } from "@/components/three/engine/PortalIdleVideoCore";
import { PortalLightningArcs } from "@/components/three/engine/PortalLightningArcs";
import { CosmicWormholeTunnel } from "@/components/three/engine/CosmicWormholeTunnel";
import { GoldenLightingSystem } from "@/components/three/engine/GoldenLightingSystem";
import { PortalDestinationScene } from "@/components/three/engine/PortalDestinationScene";
import {
  type QualityTier,
  QUALITY_PRESETS,
  chapterProgress,
} from "@/lib/three/cinematic-engine";

const PORTAL_URL = "/models/portal-gateway.glb";
const CRYSTAL_URL = "/models/optical-crystal.glb";
const PORTAL_CENTER_X = HOME_PORTAL_FRAME.openingCenter[0];
const PORTAL_OPENING_Y = HOME_PORTAL_FRAME.openingCenter[1];

function FlankingOpticalCrystals({
  scrollProgressRef,
  reducedMotion,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const crystalLeftRef = useRef<THREE.Group>(null);
  const crystalRightRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = scrollProgressRef.current;
    const peel = chapterProgress(p, 0.12, 0.45);
    const scaleOut = Math.max(0.001, 1 - chapterProgress(p, 0.3, 0.46));

    if (crystalLeftRef.current) {
      crystalLeftRef.current.position.x = THREE.MathUtils.lerp(-2.3, -4.1, peel);
      crystalLeftRef.current.position.y = THREE.MathUtils.lerp(1.22, 1.95, peel);
      crystalLeftRef.current.scale.setScalar(scaleOut);
      crystalLeftRef.current.visible = scaleOut > 0.02;
      if (!reducedMotion) crystalLeftRef.current.rotation.y += dt * 0.36;
    }
    if (crystalRightRef.current) {
      crystalRightRef.current.position.x = THREE.MathUtils.lerp(2.8, 4.5, peel);
      crystalRightRef.current.position.y = THREE.MathUtils.lerp(-0.8, -1.45, peel);
      crystalRightRef.current.scale.setScalar(scaleOut);
      crystalRightRef.current.visible = scaleOut > 0.02;
      if (!reducedMotion) crystalRightRef.current.rotation.y -= dt * 0.32;
    }
  });

  return (
    <>
      <Float speed={reducedMotion ? 0 : 1.3} floatIntensity={0.25} rotationIntensity={0}>
        <group
          ref={crystalLeftRef}
          position={[-2.3, 1.22, 0.35]}
          rotation={[0.24, 0.45, 0.12]}
        >
          <NormalizedGlb
            url={CRYSTAL_URL}
            targetSize={0.72}
            materialPolicy="opticalGlass"
          />
        </group>
      </Float>

      <Float speed={reducedMotion ? 0 : 1.15} floatIntensity={0.24} rotationIntensity={0}>
        <group
          ref={crystalRightRef}
          position={[2.8, -0.8, 0.45]}
          rotation={[-0.2, 1.1, 0.2]}
        >
          <NormalizedGlb
            url={CRYSTAL_URL}
            targetSize={0.78}
            materialPolicy="opticalGlass"
          />
        </group>
      </Float>
    </>
  );
}

export default function HomePortalSceneCanvas({
  isVisible = true,
  scrollProgressRef,
  reducedMotion = false,
  qualityTier = "high",
}: {
  isVisible?: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion?: boolean;
  qualityTier?: QualityTier;
}) {
  const preset = QUALITY_PRESETS[qualityTier];

  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={preset.dpr}
      shadows={preset.shadows}
      camera={{ position: [0.04, 0.28, 6.45], fov: 42, near: 0.08, far: 75 }}
      gl={{
        antialias: preset.antialias,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.16,
      }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
    >
      <CinematicCameraRig
        scrollProgressRef={scrollProgressRef}
        reducedMotion={reducedMotion}
        frame={HOME_PORTAL_FRAME}
      />

      <GoldenLightingSystem
        scrollProgressRef={scrollProgressRef}
        qualityTier={qualityTier}
        portalCenterX={PORTAL_CENTER_X}
        reducedMotion={reducedMotion}
      />

      <Suspense fallback={null}>
        {/* Stationary Grounded Monumental Portal Housing */}
        <group position={[PORTAL_CENTER_X, -0.36, 0]}>
          <NormalizedGlb
            url={PORTAL_URL}
            targetSize={4.95}
            materialPolicy="preserveOriginal"
            envMapIntensity={1.75}
            castShadow={preset.shadows}
            receiveShadow={preset.shadows}
          />
        </group>

        {/* Illuminated 12-Segment Golden Rim + Electric Cyan Plasma Inner Ring */}
        <PortalOpeningMechanism
          scrollProgressRef={scrollProgressRef}
          position={[PORTAL_CENTER_X, PORTAL_OPENING_Y, 0.04]}
          apertureRadius={1.04}
          reducedMotion={reducedMotion}
        />

        {/* Swirling Cyan Plasma Vortex & Cosmic Nebula Aperture Shader */}
        <PortalCosmicVortex
          scrollProgressRef={scrollProgressRef}
          position={[PORTAL_CENTER_X, PORTAL_OPENING_Y, -0.03]}
          radius={1.06}
          reducedMotion={reducedMotion}
        />

        {/* Looping TN Emblem Video Seated Inside Portal Aperture Until Scroll Starts */}
        <PortalIdleVideoCore
          scrollProgressRef={scrollProgressRef}
          isVisible={isVisible}
          position={[PORTAL_CENTER_X, PORTAL_OPENING_Y, -0.014]}
          radius={0.98}
          reducedMotion={reducedMotion}
        />

        {/* Forked Electric-Cyan & Molten-Gold Lightning Arcs */}
        <PortalLightningArcs
          scrollProgressRef={scrollProgressRef}
          portalCenter={[PORTAL_CENTER_X, PORTAL_OPENING_Y, 0.0]}
          apertureRadius={1.02}
          reducedMotion={reducedMotion}
        />

        {/* 3D Cosmic Nebula Wormhole Tunnel, Spiral Galaxies Eye & Warping Starfield */}
        <CosmicWormholeTunnel
          scrollProgressRef={scrollProgressRef}
          portalCenter={[PORTAL_CENTER_X, PORTAL_OPENING_Y, 0.0]}
          qualityTier={qualityTier}
          reducedMotion={reducedMotion}
        />

        {/* Flanking Reflective Optical Glass Crystals (peel out smoothly by p = 0.46) */}
        <FlankingOpticalCrystals
          scrollProgressRef={scrollProgressRef}
          reducedMotion={reducedMotion}
        />

        {/* Destination Digital Engineering World Emerging from Cosmic Core */}
        <PortalDestinationScene
          scrollProgressRef={scrollProgressRef}
          portalCenterX={PORTAL_CENTER_X}
        />
      </Suspense>

      {preset.particleScale > 0 && (
        <Sparkles
          count={Math.round(32 * preset.particleScale)}
          scale={[10, 5.5, 9]}
          size={2.0}
          speed={reducedMotion ? 0 : 0.26}
          color="#fff1c6"
          opacity={0.55}
        />
      )}
    </Canvas>
  );
}

useGLTF.preload(PORTAL_URL);
useGLTF.preload(CRYSTAL_URL);
