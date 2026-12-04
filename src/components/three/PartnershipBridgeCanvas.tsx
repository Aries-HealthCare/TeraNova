"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import {
  type QualityTier,
  QUALITY_PRESETS,
  smoothstep01,
} from "@/lib/three/cinematic-engine";

function BridgeArchitectureScene({
  scrollProgressRef,
}: {
  scrollProgressRef?: React.MutableRefObject<number>;
}) {
  const { camera } = useThree();
  const pulseRef = useRef<THREE.Group>(null);
  const posRef = useRef(new THREE.Vector3());
  const lookRef = useRef(new THREE.Vector3(0, 0.45, -14));

  const ribZOffsets = useMemo(() => [3.5, 1.8, 0.1, -1.6, -3.3, -5.0], []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = scrollProgressRef?.current ?? 0;
    const t = state.clock.getElapsedTime();
    const s = smoothstep01(p);

    // Camera travels smoothly down the bridge axis from entry pavilion (+6.2) toward destination pavilion (-4.2)
    const camZ = THREE.MathUtils.lerp(6.2, -4.0, s);
    const camY = THREE.MathUtils.lerp(1.38, 1.05, s);
    posRef.current.set(state.pointer.x * 0.12, camY, camZ);
    camera.position.lerp(posRef.current, 1 - Math.exp(-7 * dt));

    lookRef.current.set(0, 0.65, -14);
    camera.lookAt(lookRef.current);

    // Golden light pulse travelling seamlessly along the bridge toward destination pavilion
    if (pulseRef.current) {
      const cycleZ = 5.0 - ((t * 3.2) % 12.0);
      pulseRef.current.position.z = cycleZ;
    }
  });

  return (
    <group>
      {/* Arrival Cliff Pavilion (Near Side) */}
      <group position={[0, 0.1, 6.8]}>
        <mesh position={[-2.2, 0.6, 0]}>
          <boxGeometry args={[1.4, 2.8, 2.2]} />
          <meshStandardMaterial color="#0b1326" metalness={0.84} roughness={0.24} />
        </mesh>
        <mesh position={[2.2, 0.6, 0]}>
          <boxGeometry args={[1.4, 2.8, 2.2]} />
          <meshStandardMaterial color="#0b1326" metalness={0.84} roughness={0.24} />
        </mesh>
      </group>

      {/* Main Obsidian & Brushed-Gold Suspension Bridge Deck */}
      <mesh position={[0, -0.35, -0.5]} receiveShadow>
        <boxGeometry args={[2.35, 0.14, 14.5]} />
        <meshStandardMaterial color="#0b1326" metalness={0.86} roughness={0.22} />
      </mesh>
      <mesh position={[-1.14, -0.22, -0.5]}>
        <boxGeometry args={[0.08, 0.16, 14.5]} />
        <meshStandardMaterial color="#d4af37" metalness={0.94} roughness={0.16} />
      </mesh>
      <mesh position={[1.14, -0.22, -0.5]}>
        <boxGeometry args={[0.08, 0.16, 14.5]} />
        <meshStandardMaterial color="#d4af37" metalness={0.94} roughness={0.16} />
      </mesh>

      {/* Sequential Illuminated Architectural Arch Ribs along Bridge Span */}
      {ribZOffsets.map((z) => (
        <group key={z} position={[0, 0.65, z]}>
          <mesh position={[-1.18, 0, 0]}>
            <boxGeometry args={[0.065, 1.9, 0.1]} />
            <meshStandardMaterial color="#070c18" metalness={0.86} roughness={0.22} />
          </mesh>
          <mesh position={[1.18, 0, 0]}>
            <boxGeometry args={[0.065, 1.9, 0.1]} />
            <meshStandardMaterial color="#070c18" metalness={0.86} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.96, 0]}>
            <boxGeometry args={[2.45, 0.08, 0.12]} />
            <meshStandardMaterial
              color="#d4af37"
              metalness={0.94}
              roughness={0.16}
              emissive="#ffd36a"
              emissiveIntensity={0.22}
            />
          </mesh>
        </group>
      ))}

      {/* Moving Golden Light Wave Sweeping Down the Bridge Structure */}
      <group ref={pulseRef} position={[0, 0.25, 2]}>
        <pointLight intensity={18} color="#ffd36a" distance={7} />
        <mesh position={[-1.12, -0.42, 0]}>
          <boxGeometry args={[0.05, 0.08, 0.95]} />
          <meshBasicMaterial color="#ffd36a" />
        </mesh>
        <mesh position={[1.12, -0.42, 0]}>
          <boxGeometry args={[0.05, 0.08, 0.95]} />
          <meshBasicMaterial color="#ffd36a" />
        </mesh>
      </group>

      {/* Destination Agency Pavilion at Far End of Bridge */}
      <group position={[0, 0.6, -8.2]}>
        <mesh>
          <boxGeometry args={[4.4, 2.8, 2.4]} />
          <meshStandardMaterial color="#0d1730" metalness={0.86} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.1, 1.24]}>
          <boxGeometry args={[1.65, 1.95, 0.06]} />
          <meshStandardMaterial
            color="#ffd36a"
            emissive="#ffb830"
            emissiveIntensity={0.55}
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>
      </group>
    </group>
  );
}

export default function PartnershipBridgeCanvas({
  isVisible = true,
  scrollProgressRef,
  qualityTier = "high",
}: {
  isVisible?: boolean;
  scrollProgressRef?: React.MutableRefObject<number>;
  qualityTier?: QualityTier;
}) {
  const preset = QUALITY_PRESETS[qualityTier];

  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={preset.dpr}
      camera={{ position: [0, 1.15, 6.2], fov: 44, near: 0.1, far: 50 }}
      gl={{
        antialias: preset.antialias,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.15,
      }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
    >
      <fogExp2 attach="fog" args={["#05070d", 0.045]} />
      <ambientLight intensity={0.55} color="#dce7ff" />
      <directionalLight position={[5, 7, 4]} intensity={2.3} color="#fff1c6" />
      <directionalLight position={[-5, 3, -4]} intensity={1.2} color="#168cff" />

      <Environment resolution={preset.envResolution}>
        <Lightformer
          form="rect"
          intensity={3.0}
          position={[5, 4, 3]}
          scale={[6, 2, 1]}
          color="#fff4d2"
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          position={[-5, 2, 3]}
          scale={[6, 2, 1]}
          color="#00d9ff"
        />
      </Environment>

      <BridgeArchitectureScene scrollProgressRef={scrollProgressRef} />
    </Canvas>
  );
}
