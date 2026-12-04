"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
} from "@react-three/drei";
import * as THREE from "three";
import { NormalizedGlb } from "@/components/three/NormalizedGlb";
import { type QualityTier, QUALITY_PRESETS } from "@/lib/three/cinematic-engine";
import {
  createResponsiveDeviceTexture,
  type DeviceFormFactor,
  type DeviceScreenSpec,
} from "@/lib/three/device-screen-textures";

const PODIUM_URL = "/models/circular-podium.glb";

const DEVICE_CAMERAS: Record<
  DeviceFormFactor,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  desktop: { pos: [-0.25, 1.32, 4.65], target: [-0.2, 0.38, 0] },
  tablet: { pos: [-1.85, 1.1, 3.6], target: [-1.2, 0.25, 0.35] },
  mobile: { pos: [1.85, 1.0, 3.45], target: [1.22, 0.2, 0.42] },
};

function PortfolioDevicesEnsemble({
  spec,
  deviceMode,
  isUserInteractingRef,
}: {
  spec: DeviceScreenSpec;
  deviceMode: DeviceFormFactor;
  isUserInteractingRef: React.MutableRefObject<boolean>;
}) {
  const { camera } = useThree();
  const camPosOut = useMemo(() => new THREE.Vector3(), []);
  const camTargetOut = useMemo(() => new THREE.Vector3(), []);
  const smoothTarget = useMemo(() => new THREE.Vector3(0, 0.35, 0), []);

  const textures = useMemo(() => {
    const desktop = createResponsiveDeviceTexture(spec, "desktop");
    const tablet = createResponsiveDeviceTexture(spec, "tablet");
    const mobile = createResponsiveDeviceTexture(spec, "mobile");
    return { desktop, tablet, mobile };
  }, [spec]);

  useEffect(() => {
    return () => {
      textures.desktop.dispose();
      textures.tablet.dispose();
      textures.mobile.dispose();
    };
  }, [textures]);

  useFrame((_, delta) => {
    if (isUserInteractingRef.current) return;
    const dt = Math.min(delta, 0.05);
    const cfg = DEVICE_CAMERAS[deviceMode];
    camPosOut.set(...cfg.pos);
    camTargetOut.set(...cfg.target);
    camera.position.lerp(camPosOut, dt * 3.8);
    smoothTarget.lerp(camTargetOut, dt * 3.8);
    camera.lookAt(smoothTarget);
  });

  return (
    <group position={[0, -0.5, 0]}>
      {/* Grounded Podium Stage */}
      <NormalizedGlb
        url={PODIUM_URL}
        targetSize={4.1}
        position={[0, -0.35, 0]}
        materialPolicy="preserveOriginal"
        envMapIntensity={1.65}
      />

      {/* Flagship Studio Desktop Display Monitor */}
      <group position={[-0.2, 0.72, -0.18]}>
        {/* Sculpted Brushed-Titanium Stand */}
        <mesh position={[0, -0.56, -0.06]}>
          <boxGeometry args={[0.16, 0.38, 0.08]} />
          <meshStandardMaterial color="#b9c3d4" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0, -0.74, 0.02]}>
          <boxGeometry args={[0.56, 0.03, 0.34]} />
          <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.2} />
        </mesh>
        {/* Ultra-thin Metallic Chassis */}
        <mesh castShadow>
          <boxGeometry args={[1.64, 1.04, 0.04]} />
          <meshStandardMaterial color="#c8d0de" metalness={0.9} roughness={0.18} />
        </mesh>
        {/* Live 16:10 Desktop Concept Screen */}
        <mesh position={[0, 0, 0.023]}>
          <planeGeometry args={[1.54, 0.96]} />
          <meshBasicMaterial map={textures.desktop} toneMapped={false} />
        </mesh>
      </group>

      {/* Responsive Tablet Stand */}
      <group position={[-1.24, 0.42, 0.38]} rotation={[0.04, 0.46, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.66, 0.84, 0.03]} />
          <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0, 0.017]}>
          <planeGeometry args={[0.6, 0.78]} />
          <meshBasicMaterial map={textures.tablet} toneMapped={false} />
        </mesh>
      </group>

      {/* Flagship Smartphone Showcase */}
      <group position={[1.22, 0.38, 0.44]} rotation={[-0.04, -0.45, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.35, 0.72, 0.032]} />
          <meshStandardMaterial color="#18233a" metalness={0.86} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[0.31, 0.67]} />
          <meshBasicMaterial map={textures.mobile} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

export default function PortfolioDeviceStageCanvas({
  isVisible = true,
  spec,
  deviceMode = "desktop",
  qualityTier = "high",
}: {
  isVisible?: boolean;
  spec: DeviceScreenSpec;
  deviceMode?: DeviceFormFactor;
  qualityTier?: QualityTier;
}) {
  const isUserInteractingRef = useRef(false);
  const preset = QUALITY_PRESETS[qualityTier];

  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={preset.dpr}
      shadows={preset.shadows}
      camera={{ position: [-0.25, 1.32, 4.65], fov: 40 }}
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
      <directionalLight position={[-5, 3, -2]} intensity={1.3} color="#00d9ff" />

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
        <PortfolioDevicesEnsemble
          spec={spec}
          deviceMode={deviceMode}
          isUserInteractingRef={isUserInteractingRef}
        />
      </Suspense>

      {preset.shadows && (
        <ContactShadows
          position={[0, -1.16, 0]}
          opacity={0.55}
          scale={8}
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
        onStart={() => {
          isUserInteractingRef.current = true;
        }}
        onEnd={() => {
          isUserInteractingRef.current = false;
        }}
      />
    </Canvas>
  );
}
