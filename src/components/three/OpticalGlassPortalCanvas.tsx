"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, Sparkles } from "@react-three/drei";
import * as THREE from "three";

interface PortalProps {
  isVisible: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
}

function OpticalGatewayCluster({
  scrollProgressRef,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);

  const monoliths = useMemo(
    () => [
      { pos: [-0.55, 1.85, -0.8] as [number, number, number], size: [0.44, 0.44, 0.44] as [number, number, number], rot: [0.4, 0.6, 0.2] as [number, number, number] },
      { pos: [2.15, 1.48, -0.6] as [number, number, number], size: [0.56, 0.56, 0.56] as [number, number, number], rot: [0.2, 0.9, 0.3] as [number, number, number] },
      { pos: [2.45, -1.05, 0.1] as [number, number, number], size: [0.48, 0.48, 0.48] as [number, number, number], rot: [0.5, 0.4, 0.7] as [number, number, number] },
      { pos: [-0.45, -1.72, -1.1] as [number, number, number], size: [0.38, 0.38, 0.38] as [number, number, number], rot: [0.7, 0.1, 0.3] as [number, number, number] },
      { pos: [1.35, 2.2, -1.4] as [number, number, number], size: [0.36, 0.36, 0.36] as [number, number, number], rot: [0.3, 0.5, 0.4] as [number, number, number] },
    ],
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const p = scrollProgressRef.current;

    // Camera pushes smoothly forward through the luminous architectural gateway on scroll
    const targetZ = THREE.MathUtils.lerp(6.4, 2.9, p);
    const targetY = THREE.MathUtils.lerp(0.05, 0.32, p);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, dt * 4.5);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, dt * 4.5);
    state.camera.lookAt(0.35, 0, 0);

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        state.pointer.x * 0.18 + p * 0.42,
        dt * 3
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -state.pointer.y * 0.11,
        dt * 3
      );
    }

    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.12 + p * 1.1;
      const ringScale = 1 + p * 0.36;
      ringRef.current.scale.setScalar(ringScale);
    }

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = -t * 0.08 - p * 0.7;
      outerRingRef.current.scale.setScalar(1 + p * 0.52);
    }
  });

  return (
    <group ref={groupRef} position={[1.55, 0, 0]}>
      {/* Monumental luminous optical portal ring (Argus-inspired) */}
      <mesh ref={ringRef} rotation={[0.08, -0.22, 0]}>
        <torusGeometry args={[1.95, 0.012, 24, 180]} />
        <meshPhysicalMaterial
          color="#F7F8FC"
          metalness={0.94}
          roughness={0.12}
          emissive="#2E74FF"
          emissiveIntensity={0.85}
          transparent
          opacity={0.72}
        />
      </mesh>

      <mesh ref={outerRingRef} rotation={[-0.14, -0.18, 0.25]}>
        <torusGeometry args={[2.35, 0.007, 16, 180]} />
        <meshStandardMaterial
          color="#C5CEE0"
          emissive="#9B82FF"
          emissiveIntensity={0.62}
          transparent
          opacity={0.38}
        />
      </mesh>

      {/* Floating translucent sapphire optical glass cubes framed around the gateway */}
      {monoliths.map((item, idx) => (
        <Float
          key={idx}
          speed={1.1 + idx * 0.12}
          rotationIntensity={0.34}
          floatIntensity={0.4}
        >
          <group position={item.pos} rotation={item.rot}>
            <mesh>
              <boxGeometry args={item.size} />
              <meshPhysicalMaterial
                color={idx % 2 === 0 ? "#1D4ED8" : "#93C5FD"}
                metalness={0.22}
                roughness={0.08}
                clearcoat={1}
                clearcoatRoughness={0.06}
                emissive={idx % 2 === 0 ? "#2E74FF" : "#9B82FF"}
                emissiveIntensity={0.22}
                transparent
                opacity={0.34}
              />
            </mesh>
            <mesh>
              <boxGeometry args={item.size} />
              <meshBasicMaterial
                color="#DBEAFE"
                wireframe
                transparent
                opacity={0.28}
              />
            </mesh>
          </group>
        </Float>
      ))}

      {/* Subtle atmospheric dust motes */}
      <Sparkles
        count={48}
        scale={[7.5, 5.2, 5.2]}
        size={1.9}
        speed={0.22}
        opacity={0.55}
        color="#C5CEE0"
      />
    </group>
  );
}

export default function OpticalGlassPortalCanvas({
  isVisible,
  scrollProgressRef,
}: PortalProps) {
  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.05, 6.4], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <ambientLight intensity={0.38} />
      <pointLight position={[5, 4, 5]} intensity={32} color="#2E74FF" />
      <pointLight position={[-4, -2, 4]} intensity={20} color="#9B82FF" />
      <pointLight position={[0, 5, -3]} intensity={22} color="#F7F8FC" />

      <Environment resolution={128}>
        <Lightformer
          form="ring"
          intensity={2.4}
          position={[0, 5, 2]}
          scale={10}
          color="#F7F8FC"
        />
        <Lightformer
          form="rect"
          intensity={2.8}
          position={[6, 1, 4]}
          scale={[6, 2.5, 1]}
          color="#2E74FF"
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          position={[-6, -2, 3]}
          scale={[6, 2, 1]}
          color="#9B82FF"
        />
      </Environment>

      <OpticalGatewayCluster scrollProgressRef={scrollProgressRef} />
    </Canvas>
  );
}
