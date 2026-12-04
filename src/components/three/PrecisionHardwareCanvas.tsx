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

const PODIUM_URL = "/models/circular-podium.glb";
const CRYSTAL_URL = "/models/optical-crystal.glb";

/**
 * Interactive 3D Exhibition Stage combining the photorealistic PBR
 * circular-podium.glb hardware pedestal with a hovering optical-crystal.glb core.
 */
function PodiumExhibitionStage() {
  const stageRef = useRef<THREE.Group>(null);
  const crystalRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (stageRef.current) {
      stageRef.current.rotation.y += dt * 0.16;
    }
    if (crystalRef.current) {
      crystalRef.current.rotation.y -= dt * 0.52;
      crystalRef.current.rotation.x = Math.sin(state.clock.getElapsedTime() * 0.9) * 0.18;
    }
  });

  return (
    <group position={[0, -0.25, 0]}>
      <group ref={stageRef}>
        {/* Photorealistic 3D architectural exhibition podium */}
        <NormalizedGlb
          url={PODIUM_URL}
          targetSize={3.1}
          position={[0, -0.78, 0]}
          envMapIntensity={2.0}
          metalnessBoost={0.1}
          roughnessScale={0.85}
        />

        {/* Subtle luminous gold halo on top of podium */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]}>
          <ringGeometry args={[0.72, 1.05, 64]} />
          <meshBasicMaterial
            color="#ffd36a"
            transparent
            opacity={0.42}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Levitating Optical Glass Crystal focal artifact above the podium */}
      <Float speed={1.65} rotationIntensity={0.14} floatIntensity={0.28}>
        <group ref={crystalRef} position={[0, 0.88, 0]}>
          <NormalizedGlb
            url={CRYSTAL_URL}
            targetSize={1.28}
            envMapIntensity={2.6}
            metalnessBoost={0.16}
            roughnessScale={0.52}
          />
        </group>
      </Float>

      <Sparkles
        count={52}
        scale={[4.2, 3.6, 4.2]}
        size={2.2}
        speed={0.32}
        opacity={0.75}
        color="#ffe8a8"
      />
    </group>
  );
}

export default function PrecisionHardwareCanvas({ isVisible }: { isVisible: boolean }) {
  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={[1, 2]}
      camera={{ position: [0, 1.1, 5.45], fov: 40 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.1,
      }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
    >
      <ambientLight intensity={0.62} color="#dce7ff" />
      <directionalLight position={[5, 7, 5]} intensity={2.7} color="#fff1c6" />
      <directionalLight position={[-5, 3, -3]} intensity={1.4} color="#00d9ff" />
      <pointLight position={[0, 1.2, 2.2]} intensity={14} color="#ffd36a" distance={10} />
      <pointLight position={[-3, 0.5, 3]} intensity={12} color="#8758f5" distance={10} />

      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={3.6}
          position={[5, 5, 3]}
          scale={[6, 2.5, 1]}
          color="#fff4d2"
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          position={[-5, 2, 3]}
          scale={[6, 2, 1]}
          color="#00d9ff"
        />
        <Lightformer
          form="ring"
          intensity={2.2}
          position={[0, 5, 0]}
          scale={5}
          color="#a855f7"
        />
      </Environment>

      <Suspense fallback={null}>
        <PodiumExhibitionStage />
      </Suspense>

      <ContactShadows
        position={[0, -1.58, 0]}
        opacity={0.55}
        scale={6.5}
        blur={2.4}
        far={4}
        color="#040712"
      />

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI * 0.22}
        maxPolarAngle={Math.PI * 0.56}
        rotateSpeed={0.65}
      />
    </Canvas>
  );
}

useGLTF.preload(PODIUM_URL);
useGLTF.preload(CRYSTAL_URL);
