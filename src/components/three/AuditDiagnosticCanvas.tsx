"use client";

import React, { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
} from "@react-three/drei";
import * as THREE from "three";
import { NormalizedGlb } from "@/components/three/NormalizedGlb";
import { type QualityTier, QUALITY_PRESETS } from "@/lib/three/cinematic-engine";

const PODIUM_URL = "/models/circular-podium.glb";

function DiagnosticScannerRig({ reducedMotion }: { reducedMotion: boolean }) {
  const stackRef = useRef<THREE.Group>(null);
  const laserBarRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    if (stackRef.current && !reducedMotion) {
      stackRef.current.rotation.y += dt * 0.14;
    }

    if (laserBarRef.current) {
      const yScan = reducedMotion ? 0.45 : Math.sin(t * 1.45) * 0.65 + 0.55;
      laserBarRef.current.position.y = yScan;
    }
  });

  return (
    <group position={[0, -0.58, 0]}>
      {/* Grounded Podium Stage */}
      <NormalizedGlb
        url={PODIUM_URL}
        targetSize={3.2}
        position={[0, -0.35, 0]}
        materialPolicy="preserveOriginal"
        envMapIntensity={1.65}
      />

      {/* Stacked Optical-Glass Diagnostic Architecture Planes */}
      <group ref={stackRef}>
        {[
          { y: 0.15, w: 1.55, d: 1.05, col: "#00d9ff" },
          { y: 0.55, w: 1.38, d: 0.92, col: "#ffd36a" },
          { y: 0.95, w: 1.18, d: 0.78, col: "#8758f5" },
        ].map((layer, idx) => (
          <group key={idx} position={[0, layer.y, 0]}>
            <mesh>
              <boxGeometry args={[layer.w, 0.025, layer.d]} />
              <meshPhysicalMaterial
                color={layer.col}
                metalness={0.16}
                roughness={0.08}
                clearcoat={1}
                transparent
                opacity={0.3}
                depthWrite={false}
              />
            </mesh>
            {/* Gold Edge Trim */}
            <mesh position={[0, 0, layer.d / 2]}>
              <boxGeometry args={[layer.w, 0.032, 0.02]} />
              <meshStandardMaterial color="#d4af37" metalness={0.94} roughness={0.18} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Moving Precision Golden Laser Emitter & Beam Sweeping Layers */}
      <group ref={laserBarRef} position={[0, 0.55, 0]}>
        <mesh>
          <boxGeometry args={[1.95, 0.02, 0.035]} />
          <meshStandardMaterial
            color="#ffd36a"
            emissive="#ffd36a"
            emissiveIntensity={2.2}
          />
        </mesh>
        <mesh position={[-0.98, 0, 0]}>
          <boxGeometry args={[0.08, 0.08, 0.12]} />
          <meshStandardMaterial color="#b9c3d4" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0.98, 0, 0]}>
          <boxGeometry args={[0.08, 0.08, 0.12]} />
          <meshStandardMaterial color="#b9c3d4" metalness={0.9} roughness={0.2} />
        </mesh>
        <pointLight intensity={10} color="#ffd36a" distance={5} />
      </group>
    </group>
  );
}

export default function AuditDiagnosticCanvas({
  isVisible = true,
  reducedMotion = false,
  qualityTier = "high",
}: {
  isVisible?: boolean;
  reducedMotion?: boolean;
  qualityTier?: QualityTier;
}) {
  const preset = QUALITY_PRESETS[qualityTier];

  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={preset.dpr}
      shadows={preset.shadows}
      camera={{ position: [0.35, 1.15, 4.55], fov: 40 }}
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
      <directionalLight position={[5, 7, 5]} intensity={2.5} color="#fff1c6" />
      <directionalLight position={[-4, 3, -2]} intensity={1.3} color="#00d9ff" />

      <Environment resolution={preset.envResolution}>
        <Lightformer
          form="rect"
          intensity={3.2}
          position={[5, 5, 3]}
          scale={[6, 2.5, 1]}
          color="#fff4d2"
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          position={[-5, 2, 3]}
          scale={[6, 2, 1]}
          color="#00d9ff"
        />
      </Environment>

      <Suspense fallback={null}>
        <DiagnosticScannerRig reducedMotion={reducedMotion} />
      </Suspense>

      {preset.shadows && (
        <ContactShadows
          position={[0, -1.06, 0]}
          opacity={0.5}
          scale={7}
          blur={2.4}
          far={4}
          color="#040712"
        />
      )}

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI * 0.24}
        maxPolarAngle={Math.PI * 0.54}
        rotateSpeed={0.55}
      />
    </Canvas>
  );
}
