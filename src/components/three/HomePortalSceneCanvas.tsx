"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  Sparkles,
  useGLTF,
} from "@react-three/drei";
import * as THREE from "three";
import { NormalizedGlb } from "@/components/three/NormalizedGlb";
import {
  type CameraKeyframe,
  type QualityTier,
  QUALITY_PRESETS,
  chapterProgress,
  sampleCameraTrack,
} from "@/lib/three/cinematic-engine";
import { createResponsiveDeviceTexture } from "@/lib/three/device-screen-textures";

const PORTAL_URL = "/models/portal-gateway.glb";
const CRYSTAL_URL = "/models/optical-crystal.glb";
const PODIUM_URL = "/models/circular-podium.glb";

const PORTAL_CENTER_X = 0.38;

const HOME_CAMERA_KEYFRAMES: readonly CameraKeyframe[] = [
  { at: 0.0, position: [0.05, 0.42, 6.85], target: [PORTAL_CENTER_X, -0.05, 0], fov: 42 },
  { at: 0.15, position: [0.18, 0.34, 6.15], target: [PORTAL_CENTER_X, -0.02, 0], fov: 42 },
  { at: 0.35, position: [0.3, 0.24, 4.35], target: [PORTAL_CENTER_X, 0.04, -1.6], fov: 44 },
  { at: 0.55, position: [PORTAL_CENTER_X, 0.16, 1.85], target: [PORTAL_CENTER_X, 0.04, -4.8], fov: 46 },
  { at: 0.75, position: [PORTAL_CENTER_X, 0.14, -1.75], target: [PORTAL_CENTER_X, -0.08, -6.2], fov: 44 },
  { at: 1.0, position: [PORTAL_CENTER_X, 0.52, -3.15], target: [PORTAL_CENTER_X, -0.18, -6.2], fov: 40 },
];

/**
 * Physical laptop, tablet, and smartphone exhibition mounted on the circular
 * podium behind the portal archway, revealed at 55%–100% scroll progress.
 */
function DigitalEngineeringWorld({
  scrollProgressRef,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const worldRef = useRef<THREE.Group>(null);
  const laptopLidRef = useRef<THREE.Group>(null);

  const textures = useMemo(() => {
    const laptop = createResponsiveDeviceTexture(
      {
        projectName: "MotionPeak Studio",
        headline: "Precision Recovery Architecture",
        subheadline: "Interactive biomechanical booking & real-time 3D platform",
        accentColor: "#00D9FF",
        imageUrl: "/images/portfolio/motionpeak-physiotherapy.jpg",
        industry: "Healthcare",
      },
      "desktop"
    );
    const tablet = createResponsiveDeviceTexture(
      {
        projectName: "Ivory Dental",
        headline: "Restorative Care Experience",
        subheadline: "Bespoke patient portal & conversion architecture",
        accentColor: "#FFD36A",
        imageUrl: "/images/portfolio/ivory-dental-studio.jpg",
        industry: "Dental Clinics",
      },
      "tablet"
    );
    const mobile = createResponsiveDeviceTexture(
      {
        projectName: "Aurelia Interiors",
        headline: "Sculpted Luxury Living",
        subheadline: "Mobile-first gallery & architectural inquiry engine",
        accentColor: "#8758F5",
        imageUrl: "/images/portfolio/aurelia-interiors.jpg",
        industry: "Interior Design",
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

  useFrame(() => {
    const p = scrollProgressRef.current;
    const worldReveal = chapterProgress(p, 0.32, 0.72);
    if (worldRef.current) {
      worldRef.current.position.y = THREE.MathUtils.lerp(-1.25, -0.58, worldReveal);
      worldRef.current.scale.setScalar(THREE.MathUtils.lerp(0.001, 1.0, worldReveal));
      worldRef.current.rotation.y = (p - 0.75) * 0.24;
    }
    if (laptopLidRef.current) {
      // Hinge opens realistically from closed (+78 deg) -> ergonomic open stance (-0.24 rad / 104 deg)
      const openAngle = THREE.MathUtils.lerp(Math.PI * 0.44, -0.24, chapterProgress(p, 0.56, 0.92));
      laptopLidRef.current.rotation.x = openAngle;
    }
  });

  return (
    <group ref={worldRef} position={[PORTAL_CENTER_X, -0.78, -6.2]}>
      {/* Grounded Real PBR Circular Exhibition Podium */}
      <NormalizedGlb
        url={PODIUM_URL}
        targetSize={3.1}
        position={[0, -0.26, 0]}
        materialPolicy="preserveOriginal"
        envMapIntensity={1.65}
      />

      {/* Precision Brushed-Titanium Hinged Laptop */}
      <group position={[0, 0.08, 0]}>
        {/* Lower Unibody Base */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.08, 0.036, 0.72]} />
          <meshStandardMaterial color="#b9c3d4" metalness={0.88} roughness={0.22} />
        </mesh>
        {/* Dark Recessed Keyboard Deck */}
        <mesh position={[0, 0.02, -0.06]}>
          <boxGeometry args={[0.92, 0.008, 0.34]} />
          <meshStandardMaterial color="#0b101d" metalness={0.25} roughness={0.65} />
        </mesh>
        {/* Force-Touch Trackpad */}
        <mesh position={[0, 0.02, 0.21]}>
          <boxGeometry args={[0.34, 0.006, 0.18]} />
          <meshStandardMaterial color="#8f9bb0" metalness={0.6} roughness={0.28} />
        </mesh>
        {/* Correctly Positioned Rear Hinge Pivot */}
        <group ref={laptopLidRef} position={[0, 0.022, -0.35]}>
          {/* Machined Titanium Lid Back */}
          <mesh position={[0, 0.34, 0]} castShadow>
            <boxGeometry args={[1.08, 0.68, 0.024]} />
            <meshStandardMaterial color="#cdd5e3" metalness={0.9} roughness={0.18} />
          </mesh>
          {/* Illuminated Retina Concept UI Screen */}
          <mesh position={[0, 0.34, 0.015]}>
            <planeGeometry args={[1.01, 0.62]} />
            <meshBasicMaterial map={textures.laptop} toneMapped={false} />
          </mesh>
        </group>
      </group>

      {/* Left Angled Responsive Tablet Hardware */}
      <group position={[-0.94, 0.34, 0.28]} rotation={[0.08, 0.38, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.52, 0.68, 0.026]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0, 0.015]}>
          <planeGeometry args={[0.47, 0.62]} />
          <meshBasicMaterial map={textures.tablet} toneMapped={false} />
        </mesh>
      </group>

      {/* Right Angled Flagship Smartphone Hardware */}
      <group position={[0.9, 0.3, 0.32]} rotation={[-0.06, -0.4, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.28, 0.56, 0.026]} />
          <meshStandardMaterial color="#1a243d" metalness={0.84} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0, 0.015]}>
          <planeGeometry args={[0.25, 0.52]} />
          <meshBasicMaterial map={textures.mobile} toneMapped={false} />
        </mesh>
      </group>

      <pointLight position={[0, 1.4, 0.9]} intensity={14} color="#FFD36A" distance={8} />
      <pointLight position={[-1.4, 0.9, 0.8]} intensity={10} color="#00D9FF" distance={7} />
    </group>
  );
}

function HomePortalChoreography({
  scrollProgressRef,
  reducedMotion,
  qualityTier,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  qualityTier: QualityTier;
}) {
  const { camera } = useThree();
  const goldLightRef = useRef<THREE.PointLight>(null);
  const cyanLightRef = useRef<THREE.PointLight>(null);
  const crystalLeftRef = useRef<THREE.Group>(null);
  const crystalRightRef = useRef<THREE.Group>(null);

  const camPosRef = useRef(new THREE.Vector3());
  const camTargetRef = useRef(new THREE.Vector3());
  const smoothTargetRef = useRef(new THREE.Vector3(PORTAL_CENTER_X, 0, 0));

  const preset = QUALITY_PRESETS[qualityTier];

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = scrollProgressRef.current;

    // 1. Sample deterministic 5-chapter camera path (forward & reverse)
    const camPos = camPosRef.current;
    const camTarget = camTargetRef.current;
    sampleCameraTrack(p, HOME_CAMERA_KEYFRAMES, camPos, camTarget);

    // Gentle pointer parallax only when stationary near 0–35%
    const pointerWeight = (1 - chapterProgress(p, 0.35, 0.65)) * (reducedMotion ? 0 : 1);
    camPos.set(
      camPos.x + state.pointer.x * 0.16 * pointerWeight,
      camPos.y + state.pointer.y * 0.1 * pointerWeight,
      camPos.z
    );

    const damp = 1 - Math.exp(-7 * dt);
    camera.position.lerp(camPos, damp);
    smoothTargetRef.current.lerp(camTarget, damp);
    camera.lookAt(smoothTargetRef.current);

    // 2. Chapter 2 (15–35%): Golden surface illumination ramps up cleanly
    const goldActivation = chapterProgress(p, 0.12, 0.38);
    const fadeBehind = 1 - chapterProgress(p, 0.62, 0.85);
    if (goldLightRef.current) {
      goldLightRef.current.intensity = THREE.MathUtils.lerp(8, 34, goldActivation) * fadeBehind;
    }
    if (cyanLightRef.current) {
      cyanLightRef.current.intensity = THREE.MathUtils.lerp(6, 22, goldActivation);
    }

    // 3. Flanking optical crystals peel radially out as camera approaches threshold
    const peel = chapterProgress(p, 0.25, 0.6);
    if (crystalLeftRef.current) {
      crystalLeftRef.current.position.x = THREE.MathUtils.lerp(-2.25, -3.6, peel);
      crystalLeftRef.current.position.y = THREE.MathUtils.lerp(1.25, 1.85, peel);
      if (!reducedMotion) crystalLeftRef.current.rotation.y += dt * 0.38;
    }
    if (crystalRightRef.current) {
      crystalRightRef.current.position.x = THREE.MathUtils.lerp(2.75, 4.1, peel);
      crystalRightRef.current.position.y = THREE.MathUtils.lerp(-0.85, -1.35, peel);
      if (!reducedMotion) crystalRightRef.current.rotation.y -= dt * 0.34;
    }
  });

  return (
    <>
      <ambientLight intensity={0.62} color="#dce7ff" />
      <directionalLight position={[5, 6, 5]} intensity={2.45} color="#fff1c6" />
      <directionalLight position={[-5, 3, -2]} intensity={1.15} color="#168cff" />
      <pointLight
        ref={goldLightRef}
        position={[PORTAL_CENTER_X, 1.35, 2.1]}
        intensity={12}
        color="#FFD36A"
        distance={14}
      />
      <pointLight
        ref={cyanLightRef}
        position={[-2.2, 0.2, 2.4]}
        intensity={8}
        color="#00D9FF"
        distance={12}
      />

      <Environment resolution={preset.envResolution}>
        <Lightformer
          form="rect"
          intensity={3.2}
          position={[5, 4, 4]}
          scale={[6, 2.5, 1]}
          color="#fff2cc"
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          position={[-5, 1, 4]}
          scale={[5, 2.2, 1]}
          color="#00D9FF"
        />
        <Lightformer
          form="ring"
          intensity={2.2}
          position={[0, 4, -4]}
          scale={6}
          color="#8758F5"
        />
      </Environment>

      <Suspense fallback={null}>
        {/* PRIMARY HERO ASSET: Real Solid PBR Portal Gateway */}
        <group position={[PORTAL_CENTER_X, -0.45, 0]}>
          <NormalizedGlb
            url={PORTAL_URL}
            targetSize={4.85}
            materialPolicy="preserveOriginal"
            envMapIntensity={1.75}
            castShadow={preset.shadows}
            receiveShadow={preset.shadows}
          />
        </group>

        {/* Flanking Optical Glass Crystals (Physical IOR transmission policy) */}
        <Float speed={reducedMotion ? 0 : 1.35} floatIntensity={0.28} rotationIntensity={0}>
          <group ref={crystalLeftRef} position={[-2.25, 1.25, 0.35]} rotation={[0.25, 0.45, 0.12]}>
            <NormalizedGlb
              url={CRYSTAL_URL}
              targetSize={0.72}
              materialPolicy="opticalGlass"
            />
          </group>
        </Float>

        <Float speed={reducedMotion ? 0 : 1.2} floatIntensity={0.26} rotationIntensity={0}>
          <group ref={crystalRightRef} position={[2.75, -0.85, 0.45]} rotation={[-0.2, 1.1, 0.2]}>
            <NormalizedGlb
              url={CRYSTAL_URL}
              targetSize={0.78}
              materialPolicy="opticalGlass"
            />
          </group>
        </Float>

        {/* Behind-the-Portal Digital Engineering Hardware Sanctuary (55%–100% Reveal) */}
        <DigitalEngineeringWorld scrollProgressRef={scrollProgressRef} />
      </Suspense>

      {preset.shadows && (
        <ContactShadows
          position={[PORTAL_CENTER_X, -1.65, -3.5]}
          opacity={0.45}
          scale={12}
          blur={2.4}
          far={4}
          color="#040712"
        />
      )}

      {preset.particleScale > 0 && (
        <Sparkles
          count={Math.round(44 * preset.particleScale)}
          scale={[10, 5.5, 9]}
          size={2.2}
          speed={reducedMotion ? 0 : 0.28}
          color="#fff1c6"
          opacity={0.62}
        />
      )}
    </>
  );
}

export default function HomePortalSceneCanvas({
  isVisible = true,
  scrollProgressRef,
  reducedMotion = false,
  qualityTier = "high",
}: {
  isVisible?: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion?: boolean;
  qualityTier?: QualityTier;
}) {
  const preset = QUALITY_PRESETS[qualityTier];

  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={preset.dpr}
      shadows={preset.shadows}
      camera={{ position: [0.05, 0.42, 6.85], fov: 42, near: 0.08, far: 60 }}
      gl={{
        antialias: preset.antialias,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.18,
      }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
    >
      <HomePortalChoreography
        scrollProgressRef={scrollProgressRef}
        reducedMotion={reducedMotion}
        qualityTier={qualityTier}
      />
    </Canvas>
  );
}

// Preload ONLY the primary Home Hero portal and crystal assets
useGLTF.preload(PORTAL_URL);
useGLTF.preload(CRYSTAL_URL);
