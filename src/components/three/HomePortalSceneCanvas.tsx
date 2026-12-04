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
    const peel = chapterProgress(p, 0.16, 0.56);

    if (crystalLeftRef.current) {
      crystalLeftRef.current.position.x = THREE.MathUtils.lerp(-2.3, -3.9, peel);
      crystalLeftRef.current.position.y = THREE.MathUtils.lerp(1.22, 1.85, peel);
      if (!reducedMotion) crystalLeftRef.current.rotation.y += dt * 0.36;
    }
    if (crystalRightRef.current) {
      crystalRightRef.current.position.x = THREE.MathUtils.lerp(2.8, 4.3, peel);
      crystalRightRef.current.position.y = THREE.MathUtils.lerp(-0.8, -1.35, peel);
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
      camera={{ position: [0.04, 0.28, 6.85], fov: 42, near: 0.08, far: 65 }}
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

        {/* Independent 8-Blade Mechanical Iris Shutter Seated Inside Archway */}
        <PortalOpeningMechanism
          scrollProgressRef={scrollProgressRef}
          position={[PORTAL_CENTER_X, PORTAL_OPENING_Y, 0.04]}
          apertureRadius={1.06}
        />

        {/* Flanking Reflective Optical Glass Crystals */}
        <FlankingOpticalCrystals
          scrollProgressRef={scrollProgressRef}
          reducedMotion={reducedMotion}
        />

        {/* Coherent Destination Digital Engineering World Beyond Portal */}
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
