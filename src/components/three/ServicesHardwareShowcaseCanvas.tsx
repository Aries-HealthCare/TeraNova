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
import {
  type CameraKeyframe,
  type QualityTier,
  QUALITY_PRESETS,
  sampleCameraTrack,
} from "@/lib/three/cinematic-engine";
import { createResponsiveDeviceTexture } from "@/lib/three/device-screen-textures";

export type ServiceDeviceFocus = "laptop" | "tablet" | "mobile";

const PODIUM_URL = "/models/circular-podium.glb";

const DEVICE_CAMERA_TARGETS: Record<
  ServiceDeviceFocus,
  { pos: [number, number, number]; look: [number, number, number] }
> = {
  laptop: { pos: [0.1, 1.35, 4.45], look: [0, 0.25, 0] },
  tablet: { pos: [-1.85, 1.15, 3.85], look: [-0.95, 0.25, 0.2] },
  mobile: { pos: [1.85, 1.05, 3.75], look: [0.95, 0.22, 0.2] },
};

const SCROLL_PATH: readonly CameraKeyframe[] = [
  { at: 0.0, position: [0.15, 1.35, 4.55], target: [0, 0.2, 0], fov: 40 },
  { at: 0.5, position: [-0.25, 1.5, 4.15], target: [0, 0.24, 0], fov: 40 },
  { at: 1.0, position: [0.35, 1.28, 4.35], target: [0, 0.22, 0], fov: 40 },
];

function ServicesMultiDeviceStage({
  deviceFocus,
  scrollProgressRef,
  isUserInteractingRef,
}: {
  deviceFocus: ServiceDeviceFocus;
  scrollProgressRef?: React.MutableRefObject<number>;
  isUserInteractingRef: React.MutableRefObject<boolean>;
}) {
  const { camera } = useThree();
  const laptopLidRef = useRef<THREE.Group>(null);
  const tabletRef = useRef<THREE.Group>(null);
  const mobileRef = useRef<THREE.Group>(null);
  const camPosOut = useMemo(() => new THREE.Vector3(), []);
  const camTargetOut = useMemo(() => new THREE.Vector3(), []);
  const smoothTarget = useMemo(() => new THREE.Vector3(0, 0.25, 0), []);
  const screenGlowRef = useRef(0);

  const textures = useMemo(() => {
    const laptop = createResponsiveDeviceTexture(
      {
        projectName: "MotionPeak Studio",
        headline: "Full-Stack Web & 3D Engineering",
        subheadline: "Clean Next.js App Router, TypeScript APIs & real-time WebGL",
        accentColor: "#00D9FF",
        imageUrl: "/images/portfolio/motionpeak-physiotherapy.jpg",
        industry: "Web Architecture",
      },
      "desktop"
    );
    const tablet = createResponsiveDeviceTexture(
      {
        projectName: "Ivory Dental",
        headline: "UI/UX & Booking Flow Design",
        subheadline: "Touch-first patient triage, accessibility & visual hierarchy",
        accentColor: "#FFD36A",
        imageUrl: "/images/portfolio/ivory-dental-studio.jpg",
        industry: "Experience Design",
      },
      "tablet"
    );
    const mobile = createResponsiveDeviceTexture(
      {
        projectName: "Apex Roofing",
        headline: "Native iOS & Android Applications",
        subheadline: "Offline-resilient field inspections, alerts & client updates",
        accentColor: "#8758F5",
        imageUrl: "/images/portfolio/apex-roofing-solutions.jpg",
        industry: "Mobile Systems",
      },
      "mobile"
    );
    return { laptop, tablet, mobile };
  }, []);

  useEffect(() => {
    return () => {
      textures.laptop.dispose();
      textures.tablet.dispose();
      textures.mobile.dispose();
    };
  }, [textures]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    // Hinged laptop opens realistically from closed (+75 deg) -> upright 104 deg ergonomic stance (-0.24 rad)
    screenGlowRef.current = Math.min(1, screenGlowRef.current + dt * 0.85);
    if (laptopLidRef.current) {
      const targetAngle = -0.24;
      laptopLidRef.current.rotation.x = THREE.MathUtils.lerp(
        laptopLidRef.current.rotation.x,
        targetAngle,
        dt * 3.5
      );
    }

    // Gentle inspectable rotation on satellite tablet & smartphone
    if (tabletRef.current) {
      tabletRef.current.rotation.y =
        0.42 + Math.sin(t * 0.6) * 0.08 + (deviceFocus === "tablet" ? -0.15 : 0);
    }
    if (mobileRef.current) {
      mobileRef.current.rotation.y =
        -0.44 - Math.sin(t * 0.7) * 0.08 + (deviceFocus === "mobile" ? 0.15 : 0);
    }

    // Focus camera cleanly without fighting OrbitControls drag
    if (!isUserInteractingRef.current) {
      if (deviceFocus !== "laptop") {
        const focusCfg = DEVICE_CAMERA_TARGETS[deviceFocus];
        camPosOut.set(...focusCfg.pos);
        camTargetOut.set(...focusCfg.look);
      } else if (scrollProgressRef) {
        sampleCameraTrack(
          scrollProgressRef.current,
          SCROLL_PATH,
          camPosOut,
          camTargetOut
        );
      } else {
        const focusCfg = DEVICE_CAMERA_TARGETS.laptop;
        camPosOut.set(...focusCfg.pos);
        camTargetOut.set(...focusCfg.look);
      }
      camera.position.lerp(camPosOut, dt * 3.2);
      smoothTarget.lerp(camTargetOut, dt * 3.2);
      camera.lookAt(smoothTarget);
    }
  });

  return (
    <group position={[0, -0.45, 0]}>
      {/* Circular Podium Used Strictly as Exhibition Platform */}
      <NormalizedGlb
        url={PODIUM_URL}
        targetSize={3.6}
        position={[0, -0.32, 0]}
        materialPolicy="preserveOriginal"
        envMapIntensity={1.65}
      />

      {/* Primary CenterPiece: Brushed-Titanium Hinged Laptop */}
      <group position={[0, 0.08, 0.05]}>
        {/* Lower Machined Unibody Deck */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.38, 0.044, 0.92]} />
          <meshStandardMaterial color="#cfd6e3" metalness={0.88} roughness={0.2} />
        </mesh>
        {/* Keyboard Recess */}
        <mesh position={[0, 0.024, -0.09]}>
          <boxGeometry args={[1.18, 0.008, 0.44]} />
          <meshStandardMaterial color="#090d16" metalness={0.25} roughness={0.7} />
        </mesh>
        {/* Force-Touch Glass Trackpad */}
        <mesh position={[0, 0.024, 0.25]}>
          <boxGeometry args={[0.42, 0.006, 0.24]} />
          <meshStandardMaterial color="#96a3b8" metalness={0.55} roughness={0.26} />
        </mesh>
        {/* Correctly Positioned Rear Hinge Axis */}
        <mesh position={[0, 0.025, -0.45]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.022, 0.022, 0.94, 16]} />
          <meshStandardMaterial color="#d4af37" metalness={0.94} roughness={0.18} />
        </mesh>
        <group ref={laptopLidRef} position={[0, 0.026, -0.45]} rotation={[-0.18, 0, 0]}>
          <mesh position={[0, 0.44, 0]} castShadow>
            <boxGeometry args={[1.38, 0.88, 0.028]} />
            <meshStandardMaterial color="#dce2ee" metalness={0.9} roughness={0.16} />
          </mesh>
          <mesh position={[0, 0.44, 0.017]}>
            <planeGeometry args={[1.29, 0.8]} />
            <meshBasicMaterial map={textures.laptop} toneMapped={false} />
          </mesh>
        </group>
      </group>

      {/* Left Platform Satellite: Responsive Gold-Trimmed Tablet */}
      <group ref={tabletRef} position={[-1.18, 0.56, 0.25]} rotation={[0.06, 0.42, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.68, 0.88, 0.03]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0, 0.017]}>
          <planeGeometry args={[0.62, 0.81]} />
          <meshBasicMaterial map={textures.tablet} toneMapped={false} />
        </mesh>
      </group>

      {/* Right Platform Satellite: Titanium Smartphone */}
      <group ref={mobileRef} position={[1.18, 0.5, 0.3]} rotation={[-0.04, -0.44, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.35, 0.72, 0.03]} />
          <meshStandardMaterial color="#182238" metalness={0.86} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0, 0.017]}>
          <planeGeometry args={[0.315, 0.67]} />
          <meshBasicMaterial map={textures.mobile} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

export default function ServicesHardwareShowcaseCanvas({
  isVisible = true,
  deviceFocus = "laptop",
  scrollProgressRef,
  qualityTier = "high",
}: {
  isVisible?: boolean;
  deviceFocus?: ServiceDeviceFocus;
  scrollProgressRef?: React.MutableRefObject<number>;
  qualityTier?: QualityTier;
}) {
  const isUserInteractingRef = useRef(false);
  const preset = QUALITY_PRESETS[qualityTier];

  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={preset.dpr}
      shadows={preset.shadows}
      camera={{ position: [0.15, 1.35, 4.55], fov: 40 }}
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
      <directionalLight position={[-5, 3, -3]} intensity={1.35} color="#00d9ff" />
      <pointLight position={[0, 1.5, 2.2]} intensity={14} color="#ffd36a" distance={10} />

      <Environment resolution={preset.envResolution}>
        <Lightformer
          form="rect"
          intensity={3.4}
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
        <ServicesMultiDeviceStage
          deviceFocus={deviceFocus}
          scrollProgressRef={scrollProgressRef}
          isUserInteractingRef={isUserInteractingRef}
        />
      </Suspense>

      {preset.shadows && (
        <ContactShadows
          position={[0, -1.06, 0]}
          opacity={0.55}
          scale={7.5}
          blur={2.4}
          far={4}
          color="#040712"
        />
      )}

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI * 0.24}
        maxPolarAngle={Math.PI * 0.52}
        rotateSpeed={0.6}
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
