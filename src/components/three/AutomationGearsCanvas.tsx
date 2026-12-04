"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { type QualityTier, QUALITY_PRESETS } from "@/lib/three/cinematic-engine";

/**
 * Generates an extruded solid involute-style spur gear geometry with hub cutout.
 * Exact pitch radius R = (module * teeth) / 2 guarantees zero tooth intersection
 * when two gears with shared module are placed at center distance R_1 + R_2.
 */
function createPrecisionGearGeometry(
  teeth: number,
  mod: number,
  thickness: number
): THREE.ExtrudeGeometry {
  const pitchR = (mod * teeth) / 2;
  const addendum = mod * 0.85;
  const dedendum = mod * 1.05;
  const outerR = pitchR + addendum;
  const rootR = Math.max(mod * 2, pitchR - dedendum);

  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.3;
    const a3 = a0 + step * 0.52;
    const a4 = a0 + step * 0.64;

    const p0x = Math.cos(a0) * rootR;
    const p0y = Math.sin(a0) * rootR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();

  const bore = new THREE.Path();
  bore.absarc(0, 0, Math.max(0.08, rootR * 0.32), 0, Math.PI * 2, true);
  shape.holes.push(bore);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -thickness / 2);
  return geo;
}

const MODULE = 0.085;
const Z_A = 16; // Pitch R = 0.68
const Z_B = 24; // Pitch R = 1.02
const Z_C = 12; // Pitch R = 0.51

const R_A = (MODULE * Z_A) / 2;
const R_B = (MODULE * Z_B) / 2;
const R_C = (MODULE * Z_C) / 2;

const DIST_AB = R_A + R_B; // 1.70 exact pitch tangent
const DIST_BC = R_B + R_C; // 1.53 exact pitch tangent

function MeshedGearTrain({
  pulseKey,
  reducedMotion,
}: {
  pulseKey: number;
  reducedMotion: boolean;
}) {
  const gearARef = useRef<THREE.Mesh>(null);
  const gearBRef = useRef<THREE.Mesh>(null);
  const gearCRef = useRef<THREE.Mesh>(null);
  const coreLightRef = useRef<THREE.PointLight>(null);
  const speedBoostRef = useRef(0);
  const angleARef = useRef(0);

  const geos = useMemo(() => {
    return {
      a: createPrecisionGearGeometry(Z_A, MODULE, 0.14),
      b: createPrecisionGearGeometry(Z_B, MODULE, 0.16),
      c: createPrecisionGearGeometry(Z_C, MODULE, 0.14),
    };
  }, []);

  useEffect(() => {
    if (pulseKey > 0) {
      speedBoostRef.current = 1.8;
    }
  }, [pulseKey]);

  useEffect(() => {
    return () => {
      geos.a.dispose();
      geos.b.dispose();
      geos.c.dispose();
    };
  }, [geos]);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);

    speedBoostRef.current = THREE.MathUtils.lerp(
      speedBoostRef.current,
      0,
      1 - Math.exp(-3.2 * dt)
    );

    const omegaA = 0.55 + speedBoostRef.current * 1.4;
    angleARef.current += dt * omegaA;
    const thA = angleARef.current;

    // Exact inverse gear ratio synchronization + half-tooth phase alignment
    const thB = -thA * (Z_A / Z_B) + Math.PI / Z_B;
    const thC = -thB * (Z_B / Z_C) + Math.PI / Z_C;

    if (gearARef.current) gearARef.current.rotation.z = thA;
    if (gearBRef.current) gearBRef.current.rotation.z = thB;
    if (gearCRef.current) gearCRef.current.rotation.z = thC;

    if (coreLightRef.current) {
      coreLightRef.current.intensity = 6 + speedBoostRef.current * 14;
    }
  });

  return (
    <group position={[0.1, 0, 0]} rotation={[-0.12, 0.16, 0]}>
      {/* Gear A (Titanium Input Pinion, Left) */}
      <group position={[-DIST_AB, 0.08, 0]}>
        <mesh ref={gearARef} geometry={geos.a} castShadow>
          <meshStandardMaterial color="#cfd6e3" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.2, 24]} />
          <meshStandardMaterial color="#d4af37" metalness={0.94} roughness={0.16} />
        </mesh>
      </group>

      {/* Gear B (Large Dark-Obsidian & Gold Main Drive, Center) */}
      <group position={[0, 0.08, 0]}>
        <mesh ref={gearBRef} geometry={geos.b} castShadow>
          <meshStandardMaterial color="#141e36" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.32, 0.32, 0.22, 32]} />
          <meshStandardMaterial color="#d4af37" metalness={0.94} roughness={0.16} />
        </mesh>
        {/* Glowing Processor Core seated cleanly inside central drive hub */}
        <mesh position={[0, 0, 0.09]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.08, 24]} />
          <meshStandardMaterial
            color="#00d9ff"
            emissive="#00d9ff"
            emissiveIntensity={1.6}
          />
        </mesh>
      </group>

      {/* Gear C (Satin Gold Output Pinion, Right) */}
      <group position={[DIST_BC, 0.08, 0]}>
        <mesh ref={gearCRef} geometry={geos.c} castShadow>
          <meshStandardMaterial color="#d4af37" metalness={0.94} roughness={0.18} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.2, 24]} />
          <meshStandardMaterial color="#b9c3d4" metalness={0.9} roughness={0.18} />
        </mesh>
      </group>

      <pointLight
        ref={coreLightRef}
        position={[0, 0.2, 1.4]}
        intensity={8}
        color="#ffd36a"
        distance={8}
      />
    </group>
  );
}

export default function AutomationGearsCanvas({
  isVisible = true,
  pulseKey = 0,
  reducedMotion = false,
  qualityTier = "high",
}: {
  isVisible?: boolean;
  pulseKey?: number;
  reducedMotion?: boolean;
  qualityTier?: QualityTier;
}) {
  const preset = QUALITY_PRESETS[qualityTier];

  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={preset.dpr}
      camera={{ position: [0, 0.1, 3.85], fov: 36 }}
      gl={{
        antialias: preset.antialias,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.15,
      }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
    >
      <ambientLight intensity={0.62} color="#dce7ff" />
      <directionalLight position={[4, 5, 5]} intensity={2.5} color="#fff1c6" />
      <directionalLight position={[-4, -2, 3]} intensity={1.2} color="#00d9ff" />

      <Environment resolution={preset.envResolution}>
        <Lightformer
          form="rect"
          intensity={3.2}
          position={[4, 4, 4]}
          scale={[6, 2, 1]}
          color="#fff4d2"
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          position={[-4, 1, 3]}
          scale={[5, 2, 1]}
          color="#00d9ff"
        />
      </Environment>

      <MeshedGearTrain pulseKey={pulseKey} reducedMotion={reducedMotion} />
    </Canvas>
  );
}
