"use client";

import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer } from "@react-three/drei";
import * as THREE from "three";

/**
 * Sevensense & Portals inspired precision titanium & optical-glass computational
 * hardware gimbal for the Solutions & Engineering Ecosystem page.
 */
function PrecisionHardwareAssembly() {
  const rootRef = useRef<THREE.Group>(null);
  const gimbalARef = useRef<THREE.Mesh>(null);
  const gimbalBRef = useRef<THREE.Mesh>(null);
  const cubeRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    if (rootRef.current) {
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        t * 0.22 + state.pointer.x * 0.35,
        dt * 3
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        -state.pointer.y * 0.2,
        dt * 3
      );
    }
    if (gimbalARef.current) gimbalARef.current.rotation.z = t * 0.34;
    if (gimbalBRef.current) gimbalBRef.current.rotation.x = -t * 0.28;
    if (cubeRef.current) {
      cubeRef.current.rotation.y = -t * 0.32;
      cubeRef.current.rotation.x = t * 0.18;
    }
  });

  return (
    <Float speed={1.3} rotationIntensity={0.18} floatIntensity={0.35}>
      <group ref={rootRef}>
        {/* Brushed titanium precision optical cube */}
        <mesh ref={cubeRef}>
          <boxGeometry args={[1.38, 1.38, 1.38]} />
          <meshPhysicalMaterial
            color="#121C36"
            metalness={0.86}
            roughness={0.16}
            clearcoat={1}
            clearcoatRoughness={0.08}
            emissive="#1A3B8F"
            emissiveIntensity={0.35}
          />
        </mesh>

        {/* Translucent outer precision CAD cage */}
        <mesh>
          <boxGeometry args={[1.72, 1.72, 1.72]} />
          <meshStandardMaterial
            color="#C5CEE0"
            wireframe
            transparent
            opacity={0.32}
          />
        </mesh>

        {/* Machined titanium gimbal rings */}
        <mesh ref={gimbalARef} rotation={[Math.PI / 3, 0.3, 0]}>
          <torusGeometry args={[2.05, 0.028, 24, 140]} />
          <meshPhysicalMaterial
            color="#E2E8F5"
            metalness={0.96}
            roughness={0.14}
            emissive="#2E74FF"
            emissiveIntensity={0.45}
          />
        </mesh>

        <mesh ref={gimbalBRef} rotation={[-Math.PI / 2.8, 0.5, 0.4]}>
          <torusGeometry args={[2.35, 0.014, 20, 140]} />
          <meshStandardMaterial
            color="#9B82FF"
            emissive="#9B82FF"
            emissiveIntensity={0.85}
            transparent
            opacity={0.75}
          />
        </mesh>
      </group>
    </Float>
  );
}

export default function PrecisionHardwareCanvas({ isVisible }: { isVisible: boolean }) {
  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 5.8], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <ambientLight intensity={0.4} />
      <pointLight position={[5, 4, 4]} intensity={28} color="#2E74FF" />
      <pointLight position={[-5, -3, 3]} intensity={22} color="#9B82FF" />
      <Environment resolution={128}>
        <Lightformer
          form="rect"
          intensity={3}
          position={[5, 4, 2]}
          scale={[6, 2, 1]}
          color="#F7F8FC"
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          position={[-5, -3, 3]}
          scale={[6, 2, 1]}
          color="#2E74FF"
        />
      </Environment>
      <PrecisionHardwareAssembly />
    </Canvas>
  );
}
