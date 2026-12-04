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
import { type QualityTier, QUALITY_PRESETS } from "@/lib/three/cinematic-engine";

const PODIUM_URL = "/models/circular-podium.glb";

/**
 * Clean Luxury Architectural Monolith Pavilion for About Us:
 * Grounded dark volcanic plinth (`circular-podium.glb`), brushed-gold & titanium
 * architectural columns, and an interior optical-glass prism monolith.
 * (No misplaced Home portal, no random octahedrons, no TorusKnot.)
 */
function ArchitecturalPavilionMonolith() {
  const monolithRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    if (monolithRef.current) {
      monolithRef.current.rotation.y += dt * 0.16;
      monolithRef.current.position.y = 0.52 + Math.sin(t * 0.9) * 0.06;
    }
  });

  return (
    <group position={[0, -0.55, 0]}>
      {/* Grounded Exhibition Podium */}
      <NormalizedGlb
        url={PODIUM_URL}
        targetSize={3.1}
        position={[0, -0.42, 0]}
        materialPolicy="preserveOriginal"
        envMapIntensity={1.6}
      />

      {/* Four Symmetrical Architectural Obsidian & Brushed-Gold Columns */}
      {[
        [-0.95, 0.58, -0.65],
        [0.95, 0.58, -0.65],
        [-0.95, 0.58, 0.65],
        [0.95, 0.58, 0.65],
      ].map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh castShadow>
            <boxGeometry args={[0.16, 1.85, 0.16]} />
            <meshStandardMaterial
              color="#0b1326"
              metalness={0.78}
              roughness={0.28}
            />
          </mesh>
          <mesh position={[0, 0.96, 0]}>
            <boxGeometry args={[0.2, 0.06, 0.2]} />
            <meshStandardMaterial
              color="#d4af37"
              metalness={0.94}
              roughness={0.18}
            />
          </mesh>
        </group>
      ))}

      {/* Crown Architectural Canopy Frame */}
      <mesh position={[0, 1.58, 0]} castShadow>
        <boxGeometry args={[2.18, 0.09, 1.56]} />
        <meshStandardMaterial color="#1a243d" metalness={0.88} roughness={0.22} />
      </mesh>
      <mesh position={[0, 1.63, 0]}>
        <boxGeometry args={[2.22, 0.025, 1.6]} />
        <meshStandardMaterial color="#ffd36a" metalness={0.95} roughness={0.15} />
      </mesh>

      {/* Center Optical-Glass Architectural Core */}
      <group ref={monolithRef} position={[0, 0.52, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.68, 1.18, 0.68]} />
          <meshPhysicalMaterial
            color="#bae6fd"
            metalness={0.16}
            roughness={0.07}
            clearcoat={1}
            clearcoatRoughness={0.04}
            reflectivity={1}
            transparent
            opacity={0.34}
            envMapIntensity={2.3}
            depthWrite={false}
          />
        </mesh>
        <mesh>
          <boxGeometry args={[0.32, 0.72, 0.32]} />
          <meshStandardMaterial
            color="#d4af37"
            metalness={0.95}
            roughness={0.14}
            emissive="#ffd36a"
            emissiveIntensity={0.25}
          />
        </mesh>
      </group>
    </group>
  );
}

export default function AboutStudioCanvas({
  isVisible = true,
  qualityTier = "high",
}: {
  isVisible?: boolean;
  qualityTier?: QualityTier;
}) {
  const preset = QUALITY_PRESETS[qualityTier];

  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={preset.dpr}
      shadows={preset.shadows}
      camera={{ position: [0, 0.75, 4.9], fov: 40 }}
      gl={{
        antialias: preset.antialias,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.12,
      }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
    >
      <ambientLight intensity={0.58} color="#dbe7ff" />
      <directionalLight position={[5, 6, 5]} intensity={2.6} color="#fff1c6" />
      <directionalLight position={[-5, 2, 3]} intensity={1.3} color="#00d9ff" />
      <pointLight position={[0, 0.6, 2.4]} intensity={14} color="#ffd36a" distance={10} />

      <Environment resolution={preset.envResolution}>
        <Lightformer
          form="rect"
          intensity={3.4}
          position={[5, 4, 4]}
          scale={[6, 2.5, 1]}
          color="#fff3ce"
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          position={[-5, 1, 3]}
          scale={[6, 2, 1]}
          color="#00d9ff"
        />
      </Environment>

      <Suspense fallback={null}>
        <ArchitecturalPavilionMonolith />
      </Suspense>

      {preset.shadows && (
        <ContactShadows
          position={[0, -1.2, 0]}
          opacity={0.5}
          scale={6}
          blur={2.4}
          far={4}
          color="#040712"
        />
      )}

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI * 0.28}
        maxPolarAngle={Math.PI * 0.62}
        rotateSpeed={0.6}
      />
    </Canvas>
  );
}
