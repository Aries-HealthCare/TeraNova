"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import {
  type QualityTier,
  QUALITY_PRESETS,
  chapterProgress,
} from "@/lib/three/cinematic-engine";

/**
 * Physically calibrated Golden & Electric-Cyan Plasma Lighting System:
 * Synchronizes golden rim gleam (already alive at 0%), electric cyan lightning arc
 * specular reflections on `/models/portal-gateway.glb`, and cosmic sanctuary highlights.
 */
export function GoldenLightingSystem({
  scrollProgressRef,
  qualityTier,
  portalCenterX,
  reducedMotion = false,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  qualityTier: QualityTier;
  portalCenterX: number;
  reducedMotion?: boolean;
}) {
  const goldKeyRef = useRef<THREE.PointLight>(null);
  const cyanPlasmaLightRef = useRef<THREE.PointLight>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);
  const destSpotRef = useRef<THREE.PointLight>(null);
  const preset = QUALITY_PRESETS[qualityTier];

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = scrollProgressRef.current;
    const t = state.clock.getElapsedTime();

    const activation = chapterProgress(p, 0.08, 0.3);
    const postCrossFade = 1 - chapterProgress(p, 0.62, 0.78);
    const destReveal = chapterProgress(p, 0.56, 0.9);
    const damp = 1 - Math.exp(-7 * dt);

    if (goldKeyRef.current) {
      const targetGold = (11 + activation * 26) * Math.max(0.25, postCrossFade);
      goldKeyRef.current.intensity = THREE.MathUtils.lerp(
        goldKeyRef.current.intensity,
        targetGold,
        damp
      );
    }

    if (cyanPlasmaLightRef.current) {
      const plasmaEnvelope =
        chapterProgress(p, 0.08, 0.35) * (1 - chapterProgress(p, 0.62, 0.78));
      const flicker = reducedMotion ? 1.0 : 0.85 + 0.15 * Math.sin(t * 21.0);
      const targetCyan = 26 * plasmaEnvelope * flicker;
      cyanPlasmaLightRef.current.intensity = THREE.MathUtils.lerp(
        cyanPlasmaLightRef.current.intensity,
        targetCyan,
        damp
      );
    }

    if (rimLightRef.current) {
      const targetRim = 6 + activation * 16;
      rimLightRef.current.intensity = THREE.MathUtils.lerp(
        rimLightRef.current.intensity,
        targetRim,
        damp
      );
    }

    if (destSpotRef.current) {
      const targetDest = 2 + destReveal * 28;
      destSpotRef.current.intensity = THREE.MathUtils.lerp(
        destSpotRef.current.intensity,
        targetDest,
        damp
      );
    }
  });

  return (
    <>
      <fogExp2 attach="fog" args={["#05070d", 0.028]} />

      <ambientLight intensity={0.56} color="#d8e5ff" />
      <directionalLight position={[6, 6, 5]} intensity={2.4} color="#fff1c6" />
      <directionalLight position={[-6, 3, -3]} intensity={1.15} color="#168cff" />

      {/* Warm Gold Archway Rim & Bevel Illumination (strong even at 0% Arrival) */}
      <pointLight
        ref={goldKeyRef}
        position={[portalCenterX, 0.45, 1.85]}
        intensity={11}
        color="#ffd36a"
        distance={13}
      />

      {/* Synchronized Electric Cyan Plasma Light Casting Specular Arc Reflections on Ring */}
      <pointLight
        ref={cyanPlasmaLightRef}
        position={[portalCenterX, 0.2, 1.35]}
        intensity={0}
        color="#42d8ff"
        distance={11}
      />

      {/* Cool Sapphire & Violet Rim Contrast Light */}
      <pointLight
        ref={rimLightRef}
        position={[portalCenterX - 2.3, 0.85, 2.2]}
        intensity={8}
        color="#00d9ff"
        distance={13}
      />

      {/* Destination Sanctuary Illumination */}
      <pointLight
        ref={destSpotRef}
        position={[portalCenterX, 1.65, -5.6]}
        intensity={2}
        color="#fff0c8"
        distance={14}
      />

      <Environment resolution={preset.envResolution}>
        <Lightformer
          form="rect"
          intensity={3.0}
          position={[5, 4, 4]}
          scale={[6, 2.5, 1]}
          color="#fff2cc"
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          position={[-5, 1, 4]}
          scale={[5, 2.2, 1]}
          color="#00d9ff"
        />
        <Lightformer
          form="ring"
          intensity={2.0}
          position={[0, 4, -5]}
          scale={6}
          color="#8758f5"
        />
      </Environment>
    </>
  );
}
