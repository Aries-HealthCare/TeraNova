"use client";

import React, { Suspense, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
} from "@react-three/drei";
import * as THREE from "three";
import { NormalizedGlb } from "@/components/three/NormalizedGlb";
import {
  type CameraKeyframe,
  type QualityTier,
  QUALITY_PRESETS,
  sampleCameraTrack,
} from "@/lib/three/cinematic-engine";

const PODIUM_URL = "/models/circular-podium.glb";
const CRYSTAL_URL = "/models/optical-crystal.glb";

const PRICING_CAM_TRACK: readonly CameraKeyframe[] = [
  { at: 0.0, position: [0, 1.35, 6.9], target: [0, -0.15, 0], fov: 38 },
  { at: 0.5, position: [0.28, 1.5, 6.2], target: [0, -0.1, 0], fov: 38 },
  { at: 1.0, position: [-0.25, 1.25, 6.5], target: [0, -0.15, 0], fov: 38 },
];

function ThreePricingPlatformsScene({
  scrollProgressRef,
}: {
  scrollProgressRef?: React.MutableRefObject<number>;
}) {
  const { camera } = useThree();
  const camPosRef = useRef(new THREE.Vector3());
  const camTargetRef = useRef(new THREE.Vector3());
  const smoothTargetRef = useRef(new THREE.Vector3(0, -0.15, 0));

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = scrollProgressRef?.current ?? 0;
    const camPos = camPosRef.current;
    const camTarget = camTargetRef.current;
    sampleCameraTrack(p, PRICING_CAM_TRACK, camPos, camTarget);
    camPos.set(camPos.x + state.pointer.x * 0.14, camPos.y, camPos.z);
    camera.position.lerp(camPos, dt * 3.5);
    smoothTargetRef.current.lerp(camTarget, dt * 3.5);
    camera.lookAt(smoothTargetRef.current);
  });

  return (
    <group position={[0, -0.82, 0]}>
      {/* Left Starter Launch Podium ($999 Tier) */}
      <NormalizedGlb
        url={PODIUM_URL}
        targetSize={2.15}
        position={[-2.65, -0.12, -0.35]}
        materialPolicy="preserveOriginal"
        envMapIntensity={1.5}
      />

      {/* Center Flagship Elevated Podium ($2,499 Tier) */}
      <NormalizedGlb
        url={PODIUM_URL}
        targetSize={2.55}
        position={[0, 0.22, 0.2]}
        materialPolicy="gold"
        envMapIntensity={1.9}
      />
      <NormalizedGlb
        url={CRYSTAL_URL}
        targetSize={0.78}
        position={[0, 0.92, 0.2]}
        materialPolicy="opticalGlass"
      />

      {/* Right Enterprise Transformation Podium ($4,999+ Tier) */}
      <NormalizedGlb
        url={PODIUM_URL}
        targetSize={2.15}
        position={[2.65, -0.12, -0.35]}
        materialPolicy="preserveOriginal"
        envMapIntensity={1.5}
      />
    </group>
  );
}

export default function PricingPlatformsCanvas({
  isVisible = true,
  scrollProgressRef,
  qualityTier = "high",
}: {
  isVisible?: boolean;
  scrollProgressRef?: React.MutableRefObject<number>;
  qualityTier?: QualityTier;
}) {
  const preset = QUALITY_PRESETS[qualityTier];

  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={preset.dpr}
      shadows={preset.shadows}
      camera={{ position: [0, 1.35, 6.9], fov: 38 }}
      gl={{
        antialias: preset.antialias,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.1,
      }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
    >
      <ambientLight intensity={0.55} color="#dce7ff" />
      <directionalLight position={[0, 8, 5]} intensity={2.4} color="#fff1c6" />
      <pointLight position={[0, 1.5, 2]} intensity={14} color="#ffd36a" distance={10} />
      <pointLight position={[-3.5, 1.2, 2]} intensity={8} color="#00d9ff" distance={9} />
      <pointLight position={[3.5, 1.2, 2]} intensity={8} color="#8758f5" distance={9} />

      <Environment resolution={preset.envResolution}>
        <Lightformer
          form="rect"
          intensity={3.2}
          position={[4, 5, 3]}
          scale={[7, 2.5, 1]}
          color="#fff4d2"
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          position={[-4, 3, 3]}
          scale={[6, 2, 1]}
          color="#00d9ff"
        />
      </Environment>

      <Suspense fallback={null}>
        <ThreePricingPlatformsScene scrollProgressRef={scrollProgressRef} />
      </Suspense>

      {preset.shadows && (
        <ContactShadows
          position={[0, -1.2, 0]}
          opacity={0.5}
          scale={11}
          blur={2.5}
          far={4}
          color="#040712"
        />
      )}
    </Canvas>
  );
}
