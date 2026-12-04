"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { type QualityTier, QUALITY_PRESETS } from "@/lib/three/cinematic-engine";

type AmbientVariant = "founder" | "about" | "industries" | "portfolio" | "contact";

/**
 * Refined Minimal Atmospheric Depth Dust:
 * Strictly excludes wireframe primitive octahedrons and generic torus rings,
 * providing subtle directional golden and cyan motes only when hardware permits.
 */
function AtmosphericDepthField({
  particleScale,
}: {
  particleScale: number;
}) {
  const rootRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!rootRef.current) return;
    rootRef.current.position.x = THREE.MathUtils.lerp(
      rootRef.current.position.x,
      state.pointer.x * 0.16,
      0.04
    );
    rootRef.current.position.y = THREE.MathUtils.lerp(
      rootRef.current.position.y,
      state.pointer.y * 0.1,
      0.04
    );
  });

  const goldCount = Math.max(10, Math.round(28 * particleScale));
  const cyanCount = Math.max(6, Math.round(14 * particleScale));

  return (
    <group ref={rootRef}>
      <Sparkles
        count={goldCount}
        scale={[11, 6, 3.5]}
        size={2.2}
        speed={0.25}
        color="#fff1c6"
        opacity={0.55}
      />
      <Sparkles
        count={cyanCount}
        scale={[10, 5.5, 3]}
        size={1.9}
        speed={0.3}
        color="#00d9ff"
        opacity={0.45}
      />
    </group>
  );
}

export default function Ambient3DParticlesCanvas({
  isVisible = true,
  qualityTier = "high",
}: {
  isVisible?: boolean;
  variant?: AmbientVariant;
  qualityTier?: QualityTier;
}) {
  const preset = QUALITY_PRESETS[qualityTier];
  if (preset.particleScale <= 0) return null;

  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={preset.dpr}
      camera={{ position: [0, 0, 6.2], fov: 44 }}
      gl={{
        antialias: preset.antialias,
        alpha: true,
        powerPreference: "high-performance",
      }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
    >
      <AtmosphericDepthField particleScale={preset.particleScale} />
    </Canvas>
  );
}
