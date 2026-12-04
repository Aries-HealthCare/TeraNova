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
 * Physically calibrated Golden Light Activation & Atmospheric Lighting System:
 * Synchronizes recessed portal aperture lighting, metallic rim reflections,
 * and destination sanctuary showcase lighting smoothly across chapters 01–07.
 */
export function GoldenLightingSystem({
  scrollProgressRef,
  qualityTier,
  portalCenterX,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  qualityTier: QualityTier;
  portalCenterX: number;
}) {
  const goldKeyRef = useRef<THREE.PointLight>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);
  const destSpotRef = useRef<THREE.PointLight>(null);
  const preset = QUALITY_PRESETS[qualityTier];

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = scrollProgressRef.current;

    const activation = chapterProgress(p, 0.1, 0.28);
    const postCrossFade = 1 - chapterProgress(p, 0.62, 0.78);
    const destReveal = chapterProgress(p, 0.35, 0.85);
    const damp = 1 - Math.exp(-7 * dt);

    if (goldKeyRef.current) {
      const targetIntensity = (4 + activation * 28) * postCrossFade;
      goldKeyRef.current.intensity = THREE.MathUtils.lerp(
        goldKeyRef.current.intensity,
        targetIntensity,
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
      const targetDest = 4 + destReveal * 24;
      destSpotRef.current.intensity = THREE.MathUtils.lerp(
        destSpotRef.current.intensity,
        targetDest,
        damp
      );
    }
  });

  return (
    <>
      <fogExp2 attach="fog" args={["#05070d", 0.032]} />

      <ambientLight intensity={0.56} color="#d8e5ff" />
      <directionalLight position={[6, 6, 5]} intensity={2.35} color="#fff1c6" />
      <directionalLight position={[-6, 3, -3]} intensity={1.15} color="#168cff" />

      {/* Synchronized Portal Threshold Golden Channel Light */}
      <pointLight
        ref={goldKeyRef}
        position={[portalCenterX, 0.55, 1.85]}
        intensity={6}
        color="#ffd36a"
        distance={12}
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
        intensity={6}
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
