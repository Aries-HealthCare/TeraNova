"use client";

import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, Sparkles } from "@react-three/drei";
import * as THREE from "three";

function AbstractSculptureMesh() {
  const knotRef = useRef<THREE.Mesh>(null);
  const frameRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (knotRef.current) {
      knotRef.current.rotation.x = t * 0.22;
      knotRef.current.rotation.y = t * 0.31;
    }
    if (frameRef.current) {
      frameRef.current.rotation.y = -t * 0.16;
      frameRef.current.rotation.z = t * 0.12;
    }
  });

  return (
    <Float speed={1.2} rotationIntensity={0.25} floatIntensity={0.35}>
      <group>
        <mesh ref={knotRef}>
          <torusKnotGeometry args={[1.08, 0.32, 160, 28, 2, 3]} />
          <meshPhysicalMaterial
            color="#0F1937"
            metalness={0.92}
            roughness={0.14}
            clearcoat={1}
            clearcoatRoughness={0.08}
            emissive="#253A88"
            emissiveIntensity={0.4}
          />
        </mesh>

        <mesh ref={frameRef}>
          <octahedronGeometry args={[2.05, 1]} />
          <meshStandardMaterial
            color="#7957FF"
            wireframe
            emissive="#7957FF"
            emissiveIntensity={0.65}
            transparent
            opacity={0.28}
          />
        </mesh>

        <Sparkles
          count={42}
          scale={[4.4, 4.4, 4.4]}
          size={2}
          speed={0.28}
          opacity={0.65}
          color="#00D9FF"
        />
      </group>
    </Float>
  );
}

export default function AboutAbstractCanvas({ isVisible }: { isVisible: boolean }) {
  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 5.4], fov: 44 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <ambientLight intensity={0.35} />
      <pointLight position={[4, 4, 4]} intensity={28} color="#00D9FF" />
      <pointLight position={[-4, -3, 3]} intensity={24} color="#7957FF" />
      <Environment resolution={128}>
        <Lightformer
          form="rect"
          intensity={2.6}
          position={[5, 3, 2]}
          scale={[6, 2, 1]}
          color="#3478F6"
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          position={[-5, -2, 3]}
          scale={[6, 2, 1]}
          color="#7957FF"
        />
      </Environment>
      <AbstractSculptureMesh />
    </Canvas>
  );
}
