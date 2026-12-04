"use client";

import React, { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  OrbitControls,
  Sparkles,
  useGLTF,
} from "@react-three/drei";
import * as THREE from "three";
import { NormalizedGlb } from "@/components/three/NormalizedGlb";

const PORTAL_URL = "/models/portal-gateway.glb";
const CRYSTAL_URL = "/models/optical-crystal.glb";

function ArchitecturalPortalScene() {
  const portalGroupRef = useRef<THREE.Group>(null);
  const orbitCrystalRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    if (portalGroupRef.current) {
      portalGroupRef.current.rotation.y = Math.sin(t * 0.28) * 0.26;
    }
    if (orbitCrystalRef.current) {
      orbitCrystalRef.current.rotation.y += dt * 0.45;
    }
  });

  return (
    <group position={[0, -0.08, 0]}>
      <Float speed={1.15} rotationIntensity={0.08} floatIntensity={0.14}>
        <group ref={portalGroupRef} position={[0, -0.35, 0]}>
          <NormalizedGlb
            url={PORTAL_URL}
            targetSize={3.55}
            envMapIntensity={1.65}
            metalnessBoost={0.06}
            roughnessScale={0.9}
          />
        </group>

        {/* Orbiting optical crystal satellites */}
        <group ref={orbitCrystalRef}>
          <group position={[1.72, 0.62, 0.35]} rotation={[0.3, 0.6, 0.2]}>
            <NormalizedGlb
              url={CRYSTAL_URL}
              targetSize={0.52}
              envMapIntensity={2.5}
              metalnessBoost={0.15}
              roughnessScale={0.55}
            />
          </group>
          <group position={[-1.68, -0.54, 0.42]} rotation={[-0.25, 1.1, -0.2]}>
            <NormalizedGlb
              url={CRYSTAL_URL}
              targetSize={0.42}
              envMapIntensity={2.5}
              metalnessBoost={0.15}
              roughnessScale={0.55}
            />
          </group>
        </group>
      </Float>

      {/* Subtle architectural plinth reflection ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.66, 0]}>
        <ringGeometry args={[1.25, 1.55, 64]} />
        <meshBasicMaterial
          color="#f5c76b"
          transparent
          opacity={0.34}
          side={THREE.DoubleSide}
        />
      </mesh>

      <Sparkles
        count={48}
        scale={[4.8, 4.2, 3.6]}
        size={2.2}
        speed={0.28}
        opacity={0.72}
        color="#ffe6a8"
      />
    </group>
  );
}

export default function AboutAbstractCanvas({ isVisible }: { isVisible: boolean }) {
  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={[1, 2]}
      camera={{ position: [0, 0.2, 5.2], fov: 42 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
    >
      <ambientLight intensity={0.62} color="#dbe7ff" />
      <directionalLight position={[5, 6, 5]} intensity={2.7} color="#fff1c6" />
      <directionalLight position={[-5, 2, 3]} intensity={1.35} color="#00d9ff" />
      <pointLight position={[0, 0.3, 2.4]} intensity={14} color="#ffd36a" distance={10} />
      <pointLight position={[-3, -2, 3]} intensity={12} color="#8758f5" distance={10} />

      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={3.5}
          position={[5, 4, 4]}
          scale={[6, 2.5, 1]}
          color="#fff3ce"
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          position={[-5, 1, 3]}
          scale={[6, 2, 1]}
          color="#00d9ff"
        />
        <Lightformer
          form="ring"
          intensity={2.2}
          position={[0, 4, -3]}
          scale={5}
          color="#a855f7"
        />
      </Environment>

      <Suspense fallback={null}>
        <ArchitecturalPortalScene />
      </Suspense>

      <ContactShadows
        position={[0, -1.72, 0]}
        opacity={0.5}
        scale={6}
        blur={2.4}
        far={4}
        color="#040712"
      />

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI * 0.28}
        maxPolarAngle={Math.PI * 0.68}
        rotateSpeed={0.65}
      />
    </Canvas>
  );
}

useGLTF.preload(PORTAL_URL);
useGLTF.preload(CRYSTAL_URL);
