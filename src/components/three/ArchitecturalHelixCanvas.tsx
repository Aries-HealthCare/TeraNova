"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

/**
 * DNA-reference-inspired sweeping diagonal architectural helix rendered in
 * matte obsidian, brushed titanium and restrained sapphire/silver precision joints.
 */
function ArchitecturalHelixSculpture() {
  const helixRef = useRef<THREE.Group>(null);

  const rungs = useMemo(() => {
    const list: Array<{
      y: number;
      angle: number;
      a: [number, number, number];
      b: [number, number, number];
    }> = [];
    const count = 22;
    for (let i = 0; i < count; i++) {
      const t = (i / (count - 1)) * 2 - 1;
      const y = t * 4.2;
      const angle = t * Math.PI * 2.15;
      const r = 0.86;
      list.push({
        y,
        angle,
        a: [Math.cos(angle) * r, y, Math.sin(angle) * r],
        b: [-Math.cos(angle) * r, y, -Math.sin(angle) * r],
      });
    }
    return list;
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (helixRef.current) {
      helixRef.current.rotation.y = t * 0.24;
    }
  });

  return (
    <group rotation={[0.18, 0.2, -0.78]} position={[0.4, 0, 0]}>
      <group ref={helixRef}>
        {rungs.map((rung, idx) => (
          <group key={idx}>
            {/* Strand A titanium node */}
            <mesh position={rung.a}>
              <sphereGeometry args={[0.095, 16, 16]} />
              <meshPhysicalMaterial
                color="#0F172A"
                metalness={0.94}
                roughness={0.14}
                clearcoat={1}
                emissive={idx % 3 === 0 ? "#2E74FF" : "#9B82FF"}
                emissiveIntensity={0.45}
              />
            </mesh>
            {/* Strand B ivory-titanium node */}
            <mesh position={rung.b}>
              <sphereGeometry args={[0.095, 16, 16]} />
              <meshPhysicalMaterial
                color="#D5DDF0"
                metalness={0.9}
                roughness={0.18}
                emissive="#38D9FF"
                emissiveIntensity={0.25}
              />
            </mesh>
            {/* Precision architectural bridge rung */}
            <mesh
              position={[0, rung.y, 0]}
              rotation={[0, -rung.angle, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.022, 0.022, 1.72, 12]} />
              <meshPhysicalMaterial
                color="#1E293B"
                metalness={0.92}
                roughness={0.22}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

export default function ArchitecturalHelixCanvas({ isVisible }: { isVisible: boolean }) {
  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6.2], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <ambientLight intensity={0.42} />
      <pointLight position={[4, 4, 4]} intensity={28} color="#38D9FF" />
      <pointLight position={[-4, -3, 3]} intensity={24} color="#9B82FF" />
      <Environment resolution={128}>
        <Lightformer
          form="rect"
          intensity={2.8}
          position={[4, 4, 3]}
          scale={[6, 2, 1]}
          color="#F7F8FC"
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          position={[-4, -2, 3]}
          scale={[6, 2, 1]}
          color="#2E74FF"
        />
      </Environment>
      <ArchitecturalHelixSculpture />
    </Canvas>
  );
}
