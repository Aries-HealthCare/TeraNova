"use client";

import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, Sparkles, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { NormalizedGlb } from "@/components/three/NormalizedGlb";

const CRYSTAL_URL = "/models/optical-crystal.glb";

function FloatingOpticalCrystal({
  position,
  targetSize = 0.55,
  speed = 1.0,
  initialRotation = [0.25, 0.4, 0.15] as [number, number, number],
  reducedMotion,
}: {
  position: [number, number, number];
  targetSize?: number;
  speed?: number;
  initialRotation?: [number, number, number];
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (reducedMotion || !groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    groupRef.current.rotation.y += dt * 0.42 * speed;
    groupRef.current.rotation.x += dt * 0.18 * speed;
  });

  return (
    <Float
      speed={reducedMotion ? 0 : 1.45 * speed}
      floatIntensity={reducedMotion ? 0 : 0.36}
      rotationIntensity={0}
    >
      <group ref={groupRef} position={position} rotation={initialRotation}>
        <NormalizedGlb
          url={CRYSTAL_URL}
          targetSize={targetSize}
          envMapIntensity={2.6}
          metalnessBoost={0.18}
          roughnessScale={0.55}
        />
      </group>
    </Float>
  );
}

function PortalAtmosphere({
  scrollProgressRef,
  reducedMotion,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!rootRef.current) return;
    const p = scrollProgressRef.current;
    const targetZ = p * 1.35;
    const targetX = reducedMotion ? 0 : state.pointer.x * 0.22;
    const targetY = reducedMotion ? 0 : state.pointer.y * 0.15;
    rootRef.current.position.z = THREE.MathUtils.lerp(
      rootRef.current.position.z,
      targetZ,
      0.06
    );
    rootRef.current.position.x = THREE.MathUtils.lerp(
      rootRef.current.position.x,
      targetX,
      0.04
    );
    rootRef.current.position.y = THREE.MathUtils.lerp(
      rootRef.current.position.y,
      targetY,
      0.04
    );
  });

  return (
    <group ref={rootRef} position={[0.42, 0.06, 0]}>
      {/* Real PBR Optical Glass Crystals framed cleanly around the architectural gateway */}
      <Suspense fallback={null}>
        <FloatingOpticalCrystal
          position={[-0.96, 1.32, 0.2]}
          targetSize={0.62}
          speed={0.95}
          initialRotation={[0.3, 0.5, 0.12]}
          reducedMotion={reducedMotion}
        />
        <FloatingOpticalCrystal
          position={[1.78, -1.04, 0.32]}
          targetSize={0.68}
          speed={0.82}
          initialRotation={[-0.2, 1.2, 0.25]}
          reducedMotion={reducedMotion}
        />
        <FloatingOpticalCrystal
          position={[1.76, 1.48, -0.25]}
          targetSize={0.42}
          speed={1.15}
          initialRotation={[0.5, -0.8, 0.18]}
          reducedMotion={reducedMotion}
        />
      </Suspense>

      {/* Subtle cinematic stardust atmosphere */}
      <Sparkles
        count={70}
        scale={[10, 6.2, 4]}
        size={2.8}
        speed={reducedMotion ? 0 : 0.36}
        color="#fff1c6"
        opacity={0.78}
      />
      <Sparkles
        count={40}
        scale={[9, 5.5, 3.5]}
        size={2.2}
        speed={reducedMotion ? 0 : 0.44}
        color="#00f0ff"
        opacity={0.62}
      />
    </group>
  );
}

export default function PortalEnergyOverlayCanvas({
  isVisible = true,
  scrollProgressRef,
  reducedMotion = false,
}: {
  isVisible?: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion?: boolean;
}) {
  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={[1, 2]}
      camera={{ position: [0, 0, 6.4], fov: 44 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.28,
      }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
    >
      <ambientLight intensity={0.65} color="#dce7ff" />
      <directionalLight position={[5, 6, 5]} intensity={2.6} color="#fff2cc" />
      <pointLight position={[-4, 2, 4]} intensity={16} color="#00e5ff" distance={14} />
      <pointLight position={[3, -3, 4]} intensity={14} color="#a855f7" distance={14} />

      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={3.4}
          position={[5, 4, 4]}
          scale={[6, 2.5, 1]}
          color="#fff4d2"
        />
        <Lightformer
          form="rect"
          intensity={2.8}
          position={[-5, 1, 4]}
          scale={[5, 2.2, 1]}
          color="#00e5ff"
        />
        <Lightformer
          form="ring"
          intensity={2.4}
          position={[0, -4, 3]}
          scale={5}
          color="#a855f7"
        />
      </Environment>

      <PortalAtmosphere
        scrollProgressRef={scrollProgressRef}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}

useGLTF.preload(CRYSTAL_URL);
