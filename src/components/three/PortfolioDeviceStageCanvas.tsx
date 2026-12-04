"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  RoundedBox,
  Sparkles,
} from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { NormalizedGlb } from "@/components/three/NormalizedGlb";
import { type QualityTier, QUALITY_PRESETS } from "@/lib/three/cinematic-engine";
import {
  createResponsiveDeviceTexture,
  type DeviceFormFactor,
  type DeviceScreenSpec,
} from "@/lib/three/device-screen-textures";

const PODIUM_URL = "/models/circular-podium.glb";
const STAGE_Y = -0.44;

// Exact close-up cinematic camera targets computed directly along each device's face normal
// so selecting Desktop, Tablet, or Mobile smoothly zooms in macro-tight & face-on!
const DEVICE_CAMERAS: Record<
  DeviceFormFactor,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  // Flagship Studio Desktop Display — wide balanced luxury framing showing full Pro Display + podium
  desktop: {
    pos: [0.0, 0.54, 3.85],
    target: [0.0, 0.22, -0.1],
  },
  // Close-up face-on macro zoom directly onto the Champagne-Gold Pro Tablet
  tablet: {
    pos: [-0.35, 0.22, 2.51],
    target: [-1.36, 0.14, 0.36],
  },
  // Close-up face-on macro zoom directly onto the Titanium Flagship Smartphone
  mobile: {
    pos: [0.41, 0.14, 2.39],
    target: [1.34, 0.08, 0.42],
  },
};

function PortfolioDevicesEnsemble({
  spec,
  deviceMode,
  onSelectDevice,
  controlsRef,
  isUserInteractingRef,
}: {
  spec: DeviceScreenSpec;
  deviceMode: DeviceFormFactor;
  onSelectDevice?: (mode: DeviceFormFactor) => void;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  isUserInteractingRef: React.MutableRefObject<boolean>;
}) {
  const { camera } = useThree();
  const camPosOut = useMemo(() => new THREE.Vector3(), []);
  const camTargetOut = useMemo(() => new THREE.Vector3(), []);
  const desktopGroupRef = useRef<THREE.Group>(null);
  const tabletGroupRef = useRef<THREE.Group>(null);
  const mobileGroupRef = useRef<THREE.Group>(null);
  const haloRingRef = useRef<THREE.Mesh>(null);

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

  // Whenever the user selects a new device tab, yield immediately back to smooth automated camera glide
  useEffect(() => {
    isUserInteractingRef.current = false;
  }, [deviceMode, isUserInteractingRef]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const damp = 1 - Math.exp(-5.4 * dt);

    // Subtle luxury elevation & breathing hover on the actively inspected device
    if (desktopGroupRef.current) {
      const targetY =
        (deviceMode === "desktop" ? 0.90 : 0.85) +
        (deviceMode === "desktop" ? Math.sin(t * 1.6) * 0.014 : 0);
      desktopGroupRef.current.position.y = THREE.MathUtils.lerp(
        desktopGroupRef.current.position.y,
        targetY,
        damp
      );
    }

    if (tabletGroupRef.current) {
      const targetY =
        (deviceMode === "tablet" ? 0.62 : 0.54) +
        (deviceMode === "tablet" ? Math.sin(t * 1.8) * 0.015 : 0);
      tabletGroupRef.current.position.y = THREE.MathUtils.lerp(
        tabletGroupRef.current.position.y,
        targetY,
        damp
      );
    }

    if (mobileGroupRef.current) {
      const targetY =
        (deviceMode === "mobile" ? 0.56 : 0.48) +
        (deviceMode === "mobile" ? Math.sin(t * 2.0) * 0.015 : 0);
      mobileGroupRef.current.position.y = THREE.MathUtils.lerp(
        mobileGroupRef.current.position.y,
        targetY,
        damp
      );
    }

    // Move subtle glowing spotlight ring on the podium underneath the currently focused device
    if (haloRingRef.current) {
      const haloPos: [number, number] =
        deviceMode === "tablet"
          ? [-1.36, 0.36]
          : deviceMode === "mobile"
            ? [1.34, 0.42]
            : [0.0, -0.18];
      const haloScale =
        deviceMode === "mobile" ? 0.46 : deviceMode === "tablet" ? 0.64 : 1.05;

      haloRingRef.current.position.x = THREE.MathUtils.lerp(
        haloRingRef.current.position.x,
        haloPos[0],
        damp
      );
      haloRingRef.current.position.z = THREE.MathUtils.lerp(
        haloRingRef.current.position.z,
        haloPos[1],
        damp
      );
      haloRingRef.current.scale.setScalar(
        THREE.MathUtils.lerp(haloRingRef.current.scale.x, haloScale, damp)
      );
    }

    // Smooth cinematic zoom & target sync WITH OrbitControls (never fighting controls.target!)
    if (!isUserInteractingRef.current) {
      const cfg = DEVICE_CAMERAS[deviceMode];
      camPosOut.set(...cfg.pos);
      camTargetOut.set(...cfg.target);

      camera.position.lerp(camPosOut, damp);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(camTargetOut, damp);
        controlsRef.current.update();
      } else {
        camera.lookAt(camTargetOut);
      }
    }
  });

  return (
    <group position={[0, STAGE_Y, 0]}>
      {/* Grounded Luxury Metallic Podium — isolated in Suspense so the 3 devices render immediately on Frame 1 */}
      <Suspense
        fallback={
          <mesh position={[0, -0.34, 0.04]} receiveShadow>
            <cylinderGeometry args={[2.05, 2.2, 0.24, 64]} />
            <meshStandardMaterial
              color="#141b2d"
              metalness={0.85}
              roughness={0.28}
            />
          </mesh>
        }
      >
        <NormalizedGlb
          url={PODIUM_URL}
          targetSize={4.25}
          position={[0, -0.34, 0.04]}
          materialPolicy="preserveOriginal"
          envMapIntensity={1.85}
        />
      </Suspense>

      {/* Luminous Focus Halo Ring Sliding Under Active Device */}
      <mesh
        ref={haloRingRef}
        position={[0, 0.04, -0.18]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.52, 0.62, 64]} />
        <meshBasicMaterial
          color="#ffd36a"
          transparent
          opacity={0.55}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* 1. Flagship Studio Pro Desktop Display */}
      <group
        ref={desktopGroupRef}
        position={[0.0, 0.88, -0.22]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectDevice?.("desktop");
        }}
        onPointerOver={() => {
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "auto";
        }}
      >
        {/* Sculpted Brushed-Titanium Pro Stand Neck */}
        <RoundedBox
          args={[0.2, 0.44, 0.055]}
          radius={0.015}
          smoothness={4}
          position={[0, -0.66, -0.05]}
          castShadow
        >
          <meshStandardMaterial color="#cfd7e6" metalness={0.92} roughness={0.18} />
        </RoundedBox>
        {/* Weighted Champagne-Gold Base Plate */}
        <RoundedBox
          args={[0.72, 0.036, 0.4]}
          radius={0.014}
          smoothness={4}
          position={[0, -0.86, 0.03]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#d4af37" metalness={0.94} roughness={0.18} />
        </RoundedBox>
        {/* Outer Chamfered Titanium Aluminum Chassis */}
        <RoundedBox
          args={[1.92, 1.18, 0.052]}
          radius={0.028}
          smoothness={4}
          castShadow
        >
          <meshStandardMaterial color="#d8dfec" metalness={0.92} roughness={0.16} />
        </RoundedBox>
        {/* Subtle Champagne-Gold Trim Accent */}
        <RoundedBox
          args={[1.94, 1.2, 0.022]}
          radius={0.028}
          smoothness={4}
          position={[0, 0, -0.004]}
        >
          <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.15} />
        </RoundedBox>
        {/* Glossy Obsidian Glass Front Bezel */}
        <RoundedBox
          args={[1.86, 1.13, 0.012]}
          radius={0.018}
          smoothness={3}
          position={[0, 0, 0.024]}
        >
          <meshStandardMaterial color="#050811" metalness={0.25} roughness={0.08} />
        </RoundedBox>
        {/* Crisp 1536x960 Retina Desktop Screen */}
        <mesh position={[0, 0, 0.032]}>
          <planeGeometry args={[1.78, 1.07]} />
          <meshBasicMaterial map={textures.desktop} toneMapped={false} />
        </mesh>
      </group>

      {/* 2. Champagne-Gold Pro Tablet (Left) */}
      <group
        ref={tabletGroupRef}
        position={[-1.36, 0.56, 0.36]}
        rotation={[-0.04, 0.44, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectDevice?.("tablet");
        }}
        onPointerOver={() => {
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "auto";
        }}
      >
        {/* Subtle Angled Aluminum Folio Kickstand */}
        <RoundedBox
          args={[0.42, 0.44, 0.025]}
          radius={0.01}
          position={[0, -0.26, -0.14]}
          rotation={[0.45, 0, 0]}
        >
          <meshStandardMaterial color="#9aa6bd" metalness={0.86} roughness={0.24} />
        </RoundedBox>
        {/* Sculpted Anodized Champagne-Gold Unibody */}
        <RoundedBox
          args={[0.78, 0.98, 0.038]}
          radius={0.032}
          smoothness={4}
          castShadow
        >
          <meshStandardMaterial color="#d8b556" metalness={0.94} roughness={0.17} />
        </RoundedBox>
        {/* Glossy Obsidian Front Glass Bezel */}
        <RoundedBox
          args={[0.74, 0.94, 0.01]}
          radius={0.022}
          smoothness={3}
          position={[0, 0, 0.018]}
        >
          <meshStandardMaterial color="#050811" metalness={0.22} roughness={0.08} />
        </RoundedBox>
        {/* Crisp 1024x1280 Retina Tablet Screen */}
        <mesh position={[0, 0, 0.025]}>
          <planeGeometry args={[0.69, 0.89]} />
          <meshBasicMaterial map={textures.tablet} toneMapped={false} />
        </mesh>
      </group>

      {/* 3. Titanium Flagship Smartphone (Right) */}
      <group
        ref={mobileGroupRef}
        position={[1.34, 0.48, 0.42]}
        rotation={[-0.05, -0.44, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectDevice?.("mobile");
        }}
        onPointerOver={() => {
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "auto";
        }}
      >
        {/* Sculpted Titanium & Gold-Rim Chassis */}
        <RoundedBox
          args={[0.44, 0.88, 0.04]}
          radius={0.048}
          smoothness={5}
          castShadow
        >
          <meshStandardMaterial color="#c9a853" metalness={0.95} roughness={0.16} />
        </RoundedBox>
        {/* Deep Obsidian Ceramic Front Glass */}
        <RoundedBox
          args={[0.41, 0.85, 0.012]}
          radius={0.038}
          smoothness={4}
          position={[0, 0, 0.018]}
        >
          <meshStandardMaterial color="#04070f" metalness={0.25} roughness={0.06} />
        </RoundedBox>
        {/* Tactile Side Volume / Power Buttons */}
        <mesh position={[0.224, 0.14, 0]}>
          <boxGeometry args={[0.012, 0.11, 0.012]} />
          <meshStandardMaterial color="#e5c774" metalness={0.95} roughness={0.18} />
        </mesh>
        {/* Crisp 720x1440 Retina Mobile Screen */}
        <mesh position={[0, 0, 0.026]}>
          <planeGeometry args={[0.38, 0.81]} />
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
  onSelectDevice,
  qualityTier = "high",
}: {
  isVisible?: boolean;
  spec: DeviceScreenSpec;
  deviceMode?: DeviceFormFactor;
  onSelectDevice?: (mode: DeviceFormFactor) => void;
  qualityTier?: QualityTier;
}) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const isUserInteractingRef = useRef(false);
  const preset = QUALITY_PRESETS[qualityTier];

  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={preset.dpr}
      shadows={preset.shadows}
      camera={{ position: [0.0, 0.54, 3.85], fov: 36, near: 0.1, far: 40 }}
      gl={{
        antialias: preset.antialias,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.18,
      }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
    >
      <ambientLight intensity={0.68} color="#dce7ff" />
      <directionalLight position={[4.5, 6.5, 5]} intensity={2.7} color="#fff2cb" />
      <directionalLight position={[-5, 3, -2]} intensity={1.45} color="#00d9ff" />
      <pointLight position={[0, 1.8, 2.4]} intensity={12} color="#ffd36a" distance={9} />

      <Environment resolution={preset.envResolution}>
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
          position={[0, 5, -2]}
          scale={5}
          color="#a78bfa"
        />
      </Environment>

      <PortfolioDevicesEnsemble
        spec={spec}
        deviceMode={deviceMode}
        onSelectDevice={onSelectDevice}
        controlsRef={controlsRef}
        isUserInteractingRef={isUserInteractingRef}
      />

      {preset.particleScale > 0 && (
        <Sparkles
          count={Math.round(28 * preset.particleScale)}
          scale={[5.5, 2.8, 3.5]}
          position={[0, 0.4, 0]}
          size={1.7}
          speed={0.22}
          color="#ffe39a"
          opacity={0.48}
        />
      )}

      {preset.shadows && (
        <ContactShadows
          position={[0, -0.82, 0]}
          opacity={0.62}
          scale={7.5}
          blur={2.2}
          far={3.5}
          color="#03060f"
        />
      )}

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        enableZoom={true}
        minDistance={1.15}
        maxDistance={4.8}
        enableDamping
        dampingFactor={0.07}
        minPolarAngle={Math.PI * 0.22}
        maxPolarAngle={Math.PI * 0.56}
        rotateSpeed={0.55}
        onStart={() => {
          isUserInteractingRef.current = true;
        }}
      />
    </Canvas>
  );
}
