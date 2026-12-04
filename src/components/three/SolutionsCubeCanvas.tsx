"use client";

import React, { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
} from "@react-three/drei";
import * as THREE from "three";
import { NormalizedGlb } from "@/components/three/NormalizedGlb";
import {
  type QualityTier,
  QUALITY_PRESETS,
  chapterProgress,
} from "@/lib/three/cinematic-engine";

const NEURAL_CUBE_URL = "/models/neural-cube-pedestal.glb";
const PODIUM_URL = "/models/circular-podium.glb";

const BRACKET_CORNERS: [number, number, number][] = [
  [-1, 1, 1],
  [1, 1, 1],
  [-1, 1, -1],
  [1, 1, -1],
];

/**
 * Intelligence Cube Exploded-View Assembly:
 * - Grounded stationary `circular-podium.glb` plinth (never floats arbitrarily)
 * - Central sculpted `/models/neural-cube-pedestal.glb` core
 * - Independently animatable optical-glass shields & brushed-titanium brackets that
 *   open outward along real 3D paths from `exploded=true` or scroll progress (0->1)
 *   and reassemble cleanly.
 */
function IntelligenceCubeExplodedAssembly({
  exploded,
  scrollProgressRef,
  reducedMotion,
}: {
  exploded: boolean;
  scrollProgressRef?: React.MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const bracketsRef = useRef<(THREE.Group | null)[]>([]);
  const glassLeftRef = useRef<THREE.Mesh>(null);
  const glassRightRef = useRef<THREE.Mesh>(null);
  const coreLightRef = useRef<THREE.PointLight>(null);
  const cubeCoreRef = useRef<THREE.Group>(null);
  const explodeValRef = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    // Compute smooth target expansion (either manual toggle OR bell-curve scroll sequence open->inspect->reassemble)
    let targetExpand = exploded ? 1 : 0;
    if (!exploded && scrollProgressRef) {
      const p = scrollProgressRef.current;
      const openPhase = chapterProgress(p, 0.15, 0.45);
      const closePhase = 1 - chapterProgress(p, 0.65, 0.95);
      targetExpand = Math.max(targetExpand, Math.min(openPhase, closePhase));
    }

    explodeValRef.current = THREE.MathUtils.lerp(
      explodeValRef.current,
      targetExpand,
      1 - Math.exp(-5.5 * dt)
    );
    const e = explodeValRef.current;

    // 1. Titanium Corner Containment Brackets separate diagonally outward
    BRACKET_CORNERS.forEach(([sx, sy, sz], idx) => {
      const grp = bracketsRef.current[idx];
      if (!grp) return;
      const baseR = 1.02 + e * 0.56;
      grp.position.set(sx * baseR, 0.35 + sy * (0.42 + e * 0.32), sz * baseR);
      grp.rotation.y = e * 0.25 * sx;
    });

    // 2. Optical Glass Enclosure Doors swing & slide open to reveal internal core
    if (glassLeftRef.current) {
      glassLeftRef.current.position.x = -0.96 - e * 0.58;
      glassLeftRef.current.rotation.y = -e * 0.65;
    }
    if (glassRightRef.current) {
      glassRightRef.current.position.x = 0.96 + e * 0.58;
      glassRightRef.current.rotation.y = e * 0.65;
    }

    // 3. Processor core illumination intensifies when enclosure opens
    if (coreLightRef.current) {
      coreLightRef.current.intensity = THREE.MathUtils.lerp(12, 34, e);
    }

    // 4. Central neural cube rises slightly into inspection hover while plinth stays grounded
    if (cubeCoreRef.current) {
      cubeCoreRef.current.position.y = THREE.MathUtils.lerp(0.28, 0.52, e);
      if (!reducedMotion) {
        cubeCoreRef.current.rotation.y += dt * 0.18;
      }
    }
  });

  return (
    <group position={[0, -0.55, 0]}>
      {/* Stationary Grounded Exhibition Plinth */}
      <NormalizedGlb
        url={PODIUM_URL}
        targetSize={3.2}
        position={[0, -1.05, 0]}
        materialPolicy="preserveOriginal"
        envMapIntensity={1.55}
      />

      {/* Central Sculpted Neural Cube Core (honestly animated as an integrated assembly) */}
      <group ref={cubeCoreRef} position={[0, 0.28, 0]}>
        <NormalizedGlb
          url={NEURAL_CUBE_URL}
          targetSize={2.45}
          materialPolicy="preserveOriginal"
          envMapIntensity={1.85}
        />
      </group>

      {/* Separable Brushed-Titanium Hardware Corner Brackets */}
      {BRACKET_CORNERS.map((corner, idx) => (
        <group
          key={corner.join(",")}
          ref={(el) => {
            bracketsRef.current[idx] = el;
          }}
        >
          <mesh castShadow>
            <boxGeometry args={[0.16, 0.56, 0.16]} />
            <meshStandardMaterial
              color="#c8d0de"
              metalness={0.9}
              roughness={0.18}
              envMapIntensity={1.8}
            />
          </mesh>
          <mesh position={[0, 0.31, 0]}>
            <boxGeometry args={[0.19, 0.045, 0.19]} />
            <meshStandardMaterial
              color="#d4af37"
              metalness={0.94}
              roughness={0.16}
            />
          </mesh>
        </group>
      ))}

      {/* Physical Reflective Optical-Glass Enclosure Panels */}
      <mesh ref={glassLeftRef} position={[-0.96, 0.38, 0]}>
        <boxGeometry args={[0.04, 1.55, 1.48]} />
        <meshPhysicalMaterial
          color="#9ad8ff"
          metalness={0.18}
          roughness={0.07}
          clearcoat={1}
          clearcoatRoughness={0.05}
          reflectivity={1}
          transparent
          opacity={0.28}
          envMapIntensity={2.3}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={glassRightRef} position={[0.96, 0.38, 0]}>
        <boxGeometry args={[0.04, 1.55, 1.48]} />
        <meshPhysicalMaterial
          color="#d2beff"
          metalness={0.18}
          roughness={0.07}
          clearcoat={1}
          clearcoatRoughness={0.05}
          reflectivity={1}
          transparent
          opacity={0.28}
          envMapIntensity={2.3}
          depthWrite={false}
        />
      </mesh>

      <pointLight
        ref={coreLightRef}
        position={[0, 0.55, 0.45]}
        intensity={14}
        color="#FFD36A"
        distance={8}
      />
    </group>
  );
}

export default function SolutionsCubeCanvas({
  isVisible = true,
  exploded = false,
  scrollProgressRef,
  reducedMotion = false,
  qualityTier = "high",
}: {
  isVisible?: boolean;
  exploded?: boolean;
  scrollProgressRef?: React.MutableRefObject<number>;
  reducedMotion?: boolean;
  qualityTier?: QualityTier;
}) {
  const preset = QUALITY_PRESETS[qualityTier];

  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={preset.dpr}
      shadows={preset.shadows}
      camera={{ position: [0, 0.65, 5.95], fov: 40 }}
      gl={{
        antialias: preset.antialias,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.14,
      }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
    >
      <Environment resolution={preset.envResolution}>
        <Lightformer
          form="ring"
          intensity={3.4}
          color="#FFD36A"
          scale={[8, 8, 1]}
          position={[0, 5, 2]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#00D9FF"
          scale={[6, 2, 1]}
          position={[-5, 2, 3]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#8758F5"
          scale={[6, 2, 1]}
          position={[5, 2, 3]}
          target={[0, 0, 0]}
        />
      </Environment>

      <ambientLight intensity={0.6} color="#D8DEE8" />
      <directionalLight position={[3, 5, 4]} intensity={2.6} color="#FFF3D6" />
      <pointLight position={[-3.2, 0.8, 2.4]} intensity={22} color="#00D9FF" distance={12} />
      <pointLight position={[3.2, 0.8, 2.4]} intensity={22} color="#8758F5" distance={12} />

      <Suspense fallback={null}>
        <IntelligenceCubeExplodedAssembly
          exploded={exploded}
          scrollProgressRef={scrollProgressRef}
          reducedMotion={reducedMotion}
        />
      </Suspense>

      {preset.shadows && (
        <ContactShadows
          position={[0, -1.78, 0]}
          opacity={0.5}
          scale={7}
          blur={2.4}
          far={4}
          color="#040712"
        />
      )}

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI * 0.3}
        maxPolarAngle={Math.PI * 0.55}
        rotateSpeed={0.5}
        enableDamping
      />
    </Canvas>
  );
}
