"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { chapterProgress } from "@/lib/three/cinematic-engine";

const SEGMENT_COUNT = 12;

/**
 * Illuminated Segmented Golden & Electric-Cyan Portal Rim seated inside `/models/portal-gateway.glb`.
 * Matches the uploaded reference video:
 * - No dark mechanical iris shutters blocking the core;
 * - Outer brushed-titanium collar + inner champagne-gold collar;
 * - 12 segmented warm-gold inner emissive arc blocks;
 * - Electric-cyan plasma inner discharge ring synchronizing with arc ignition;
 * - Twin atmospheric diagonal studio light shafts at arrival (fading cleanly by 0.42).
 */
export function PortalOpeningMechanism({
  scrollProgressRef,
  position = [0, -0.14, 0.04],
  apertureRadius = 1.04,
  reducedMotion = false,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  position?: [number, number, number];
  apertureRadius?: number;
  reducedMotion?: boolean;
}) {
  const outerLockRingRef = useRef<THREE.Mesh>(null);
  const innerLockRingRef = useRef<THREE.Mesh>(null);
  const goldSegmentsRef = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const cyanPlasmaMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const segmentAngles = useMemo(
    () => Array.from({ length: SEGMENT_COUNT }, (_, i) => (i * Math.PI * 2) / SEGMENT_COUNT),
    []
  );

  // Sculpted warm gold inner rim arc segment (~22 deg arc each with clean gaps)
  const arcSegmentGeometry = useMemo(() => {
    const arcSpan = (Math.PI * 2) / SEGMENT_COUNT;
    const thetaLength = arcSpan * 0.72;
    const innerR = apertureRadius * 0.94;
    const outerR = apertureRadius * 1.01;
    const shape = new THREE.Shape();
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      const a = -thetaLength * 0.5 + (thetaLength * i) / steps;
      const x = Math.cos(a) * outerR;
      const y = Math.sin(a) * outerR;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    for (let i = steps; i >= 0; i--) {
      const a = -thetaLength * 0.5 + (thetaLength * i) / steps;
      const x = Math.cos(a) * innerR;
      const y = Math.sin(a) * innerR;
      shape.lineTo(x, y);
    }
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.045,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
    geo.translate(0, 0, -0.022);
    return geo;
  }, [apertureRadius]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = scrollProgressRef.current;
    const t = state.clock.getElapsedTime();
    const damp = 1 - Math.exp(-8 * dt);

    const ignition = chapterProgress(p, 0.06, 0.28);
    const postCrossFade = 1 - chapterProgress(p, 0.58, 0.72);

    // Subtle counter-rotation during arc activation & approach
    const spinBase = p * 1.15 + (reducedMotion ? 0 : t * 0.08);
    if (outerLockRingRef.current) {
      outerLockRingRef.current.rotation.z = spinBase * 0.45;
    }
    if (innerLockRingRef.current) {
      innerLockRingRef.current.rotation.z = -spinBase * 0.65;
    }

    // 12 warm gold recessed rim segments: 0.85 at 0% -> 3.2 at 15%-60%
    const targetGoldIntensity = (0.85 + ignition * 2.35) * Math.max(0.15, postCrossFade);
    for (let i = 0; i < SEGMENT_COUNT; i++) {
      const mat = goldSegmentsRef.current[i];
      if (!mat) continue;
      const wave = reducedMotion ? 1.0 : 0.9 + 0.1 * Math.sin(t * 4.5 + i * 0.75);
      mat.emissiveIntensity = THREE.MathUtils.lerp(
        mat.emissiveIntensity,
        targetGoldIntensity * wave,
        damp
      );
    }

    // Inner electric cyan plasma ring: 0.0 at 0% -> 2.6 across 0.10-0.55
    const plasmaRamp =
      chapterProgress(p, 0.08, 0.26) * (1 - chapterProgress(p, 0.54, 0.68));
    if (cyanPlasmaMatRef.current) {
      const shimmer = reducedMotion ? 1.0 : 0.88 + 0.12 * Math.sin(t * 11.0);
      cyanPlasmaMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        cyanPlasmaMatRef.current.emissiveIntensity,
        2.6 * plasmaRamp * shimmer,
        damp
      );
      cyanPlasmaMatRef.current.opacity = Math.max(0.02, plasmaRamp * 0.92);
    }
  });

  return (
    <group position={position}>
      {/* Counter-rotating Brushed Titanium Outer Collar */}
      <mesh ref={outerLockRingRef}>
        <torusGeometry args={[apertureRadius * 1.035, 0.038, 16, 64]} />
        <meshStandardMaterial color="#c7d1e0" metalness={0.9} roughness={0.2} />
      </mesh>

      {/* Counter-rotating Champagne Gold Inner Collar */}
      <mesh ref={innerLockRingRef}>
        <torusGeometry args={[apertureRadius * 0.985, 0.026, 16, 64]} />
        <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.16} />
      </mesh>

      {/* 12 Segmented Recessed Warm-Gold Emissive Rim Blocks */}
      {segmentAngles.map((angle, i) => (
        <mesh
          key={i}
          geometry={arcSegmentGeometry}
          rotation={[0, 0, angle]}
          position={[0, 0, -0.008]}
        >
          <meshStandardMaterial
            ref={(el) => {
              goldSegmentsRef.current[i] = el;
            }}
            color="#ffd36a"
            emissive="#ffae2b"
            emissiveIntensity={0.85}
            metalness={0.82}
            roughness={0.2}
          />
        </mesh>
      ))}

      {/* Inner Electric-Cyan Plasma Activation Ring */}
      <mesh position={[0, 0, -0.016]}>
        <torusGeometry args={[apertureRadius * 0.93, 0.018, 14, 64]} />
        <meshStandardMaterial
          ref={cyanPlasmaMatRef}
          color="#7aefff"
          emissive="#38d8ff"
          emissiveIntensity={0.0}
          metalness={0.4}
          roughness={0.18}
          transparent
          opacity={0.02}
        />
      </mesh>

      {/* Removed sharp rectangular spotlight planes so background remains seamless */}
    </group>
  );
}
