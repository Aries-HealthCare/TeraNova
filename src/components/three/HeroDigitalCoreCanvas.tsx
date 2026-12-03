"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, Sparkles } from "@react-three/drei";
import * as THREE from "three";

interface PointerRef {
  x: number;
  y: number;
}

function DigitalCoreAssembly({ pointer }: { pointer: React.MutableRefObject<PointerRef> }) {
  const rootRef = useRef<THREE.Group>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);
  const latticeRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const entranceProgress = useRef(0);

  const satelliteNodes = useMemo(() => {
    const items: Array<{ angle: number; radius: number; y: number; color: string; size: number }> = [];
    const palette = ["#00D9FF", "#7957FF", "#3478F6", "#F5F7FF"];
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      items.push({
        angle,
        radius: 2.15 + (i % 3) * 0.28,
        y: Math.sin(i * 1.4) * 0.65,
        color: palette[i % palette.length],
        size: i % 3 === 0 ? 0.055 : 0.035,
      });
    }
    return items;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    // Smooth cinematic scale-in on mount
    if (entranceProgress.current < 1) {
      entranceProgress.current = Math.min(1, entranceProgress.current + dt * 0.9);
    }
    const easeOut = 1 - Math.pow(1 - entranceProgress.current, 3);

    if (rootRef.current) {
      const targetScale = 0.72 + 0.28 * easeOut;
      rootRef.current.scale.setScalar(targetScale);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        t * 0.16 + pointer.current.x * 0.42,
        dt * 3.5
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        pointer.current.y * 0.28,
        dt * 3.5
      );
    }

    if (innerCoreRef.current) {
      innerCoreRef.current.rotation.y = -t * 0.28;
      innerCoreRef.current.rotation.z = t * 0.14;
    }

    if (latticeRef.current) {
      latticeRef.current.rotation.y = t * 0.22;
      latticeRef.current.rotation.x = -t * 0.12;
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.34;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.24;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.z = t * 0.18;
    }
  });

  return (
    <Float speed={1.4} rotationIntensity={0.18} floatIntensity={0.42}>
      <group ref={rootRef}>
        {/* Primary dark metallic brushed core sphere */}
        <mesh ref={innerCoreRef}>
          <icosahedronGeometry args={[1.18, 5]} />
          <meshPhysicalMaterial
            color="#0B142C"
            metalness={0.94}
            roughness={0.16}
            clearcoat={1}
            clearcoatRoughness={0.12}
            reflectivity={1}
            emissive="#1A2C6B"
            emissiveIntensity={0.42}
          />
        </mesh>

        {/* Inner glowing plasma heart visible through subtle precision facets */}
        <mesh>
          <sphereGeometry args={[0.78, 32, 32]} />
          <meshBasicMaterial color="#3478F6" transparent opacity={0.18} />
        </mesh>

        {/* Outer architectural geodesic metallic wireframe shell */}
        <mesh ref={latticeRef}>
          <icosahedronGeometry args={[1.38, 2]} />
          <meshStandardMaterial
            color="#A4C4FF"
            wireframe
            metalness={0.85}
            roughness={0.2}
            emissive="#3478F6"
            emissiveIntensity={0.55}
            transparent
            opacity={0.42}
          />
        </mesh>

        {/* Primary tilted cyber-blue orbital ring */}
        <group rotation={[Math.PI / 2.6, 0.32, 0.18]}>
          <mesh ref={ring1Ref}>
            <torusGeometry args={[1.88, 0.018, 24, 160]} />
            <meshPhysicalMaterial
              color="#D8E6FF"
              metalness={0.92}
              roughness={0.14}
              emissive="#3478F6"
              emissiveIntensity={0.85}
            />
          </mesh>
        </group>

        {/* Secondary electric-violet orbital ring */}
        <group rotation={[-Math.PI / 3.1, -0.45, 0.62]}>
          <mesh ref={ring2Ref}>
            <torusGeometry args={[2.18, 0.014, 24, 160]} />
            <meshPhysicalMaterial
              color="#DFD4FF"
              metalness={0.9}
              roughness={0.18}
              emissive="#7957FF"
              emissiveIntensity={0.95}
            />
          </mesh>
        </group>

        {/* Outer whisper-thin luminous cyan telemetry ring */}
        <group rotation={[Math.PI / 1.82, 0.72, -0.34]}>
          <mesh ref={ring3Ref}>
            <torusGeometry args={[2.46, 0.009, 16, 160]} />
            <meshStandardMaterial
              color="#00D9FF"
              emissive="#00D9FF"
              emissiveIntensity={1.15}
              transparent
              opacity={0.78}
            />
          </mesh>
        </group>

        {/* Orbiting luminous satellites */}
        {satelliteNodes.map((node, index) => (
          <mesh
            key={index}
            position={[
              Math.cos(node.angle) * node.radius,
              node.y,
              Math.sin(node.angle) * node.radius,
            ]}
          >
            <sphereGeometry args={[node.size, 16, 16]} />
            <meshBasicMaterial color={node.color} />
          </mesh>
        ))}

        {/* Floating luminous light particles */}
        <Sparkles
          count={64}
          scale={[5.6, 4.8, 5.6]}
          size={2.4}
          speed={0.35}
          opacity={0.72}
          color="#00D9FF"
        />
        <Sparkles
          count={38}
          scale={[4.8, 4.2, 4.8]}
          size={2.1}
          speed={0.25}
          opacity={0.62}
          color="#7957FF"
        />
      </group>
    </Float>
  );
}

export default function HeroDigitalCoreCanvas({ isVisible }: { isVisible: boolean }) {
  const pointer = useRef<PointerRef>({ x: 0, y: 0 });

  return (
    <div
      className="h-full w-full"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointer.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        pointer.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      }}
      onPointerLeave={() => {
        pointer.current.x = 0;
        pointer.current.y = 0;
      }}
    >
      <Canvas
        frameloop={isVisible ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 6.2], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.35} />
        <pointLight position={[5, 4, 5]} intensity={32} color="#3478F6" />
        <pointLight position={[-5, -3, 4]} intensity={26} color="#7957FF" />
        <pointLight position={[0, 5, -3]} intensity={18} color="#00D9FF" />

        {/* Procedural studio environment reflections — zero external HDR network fetches */}
        <Environment resolution={128}>
          <group rotation={[-Math.PI / 3, 0, 1]}>
            <Lightformer
              form="ring"
              intensity={2.4}
              position={[0, 5, -2]}
              scale={10}
              color="#3478F6"
            />
            <Lightformer
              form="rect"
              intensity={2.8}
              position={[-6, 2, 4]}
              scale={[8, 2, 1]}
              color="#7957FF"
            />
            <Lightformer
              form="rect"
              intensity={3.2}
              position={[6, -2, 4]}
              scale={[6, 2, 1]}
              color="#00D9FF"
            />
            <Lightformer
              form="circle"
              intensity={2}
              position={[0, -5, 2]}
              scale={6}
              color="#F5F7FF"
            />
          </group>
        </Environment>

        <DigitalCoreAssembly pointer={pointer} />
      </Canvas>
    </div>
  );
}
