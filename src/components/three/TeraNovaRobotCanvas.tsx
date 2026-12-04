"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  useAnimations,
  useGLTF,
} from "@react-three/drei";
import * as THREE from "three";
import { clone as cloneSkinnedScene } from "three/examples/jsm/utils/SkeletonUtils.js";
import { applyMaterialPolicyToMesh } from "@/lib/three/material-policies";
import { type QualityTier, QUALITY_PRESETS } from "@/lib/three/cinematic-engine";

export type RobotInteractionMode = "Idle" | "Wave_One_Hand";

const ROBOT_URL = "/models/teranova-robot.glb";

/**
 * Rigged & Grounded TeraNova AI Companion (`/models/teranova-robot.glb`, Mixamo 24-bone Armature).
 * - Explicitly verifies requested clip names against `animations` (never falls back silently to Running).
 * - `"Idle"`: grounded standing stance with procedural torso breathing (`mixamorig:Spine` / `Spine1`)
 *   and natural clamped cursor head-tracking (`mixamorig:Neck` / `mixamorig:Head`), zero spinning!
 * - `"Wave_One_Hand"`: plays the verified 4.1s welcoming gesture with smooth cross-fading.
 */
function RiggedTeraNovaRobot({
  mode,
  interactionPulse,
  reducedMotion,
}: {
  mode: RobotInteractionMode;
  interactionPulse: number;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(ROBOT_URL);

  const cloned = useMemo(() => {
    const clone = cloneSkinnedScene(scene);
    const clonedMaterials: THREE.Material[] = [];
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        clonedMaterials.push(
          ...applyMaterialPolicyToMesh(mesh, "preserveOriginal", 1.75)
        );
      }
    });

    clone.updateMatrixWorld(true);

    const spineBone = clone.getObjectByName("mixamorig:Spine") as THREE.Bone | undefined;
    const spine1Bone = clone.getObjectByName("mixamorig:Spine1") as THREE.Bone | undefined;
    const neckBone = clone.getObjectByName("mixamorig:Neck") as THREE.Bone | undefined;
    const headBone = clone.getObjectByName("mixamorig:Head") as THREE.Bone | undefined;

    return {
      clone,
      // Binary GLB standing height is verified 1.65 units (Armature root scale 0.01), minY = 0
      scale: 1.36,
      clonedMaterials,
      spineBone,
      spine1Bone,
      neckBone,
      headBone,
    };
  }, [scene]);

  useEffect(() => {
    return () => {
      cloned.clonedMaterials.forEach((m) => m.dispose());
    };
  }, [cloned]);

  const bonesRef = useRef<{
    spine?: THREE.Bone;
    spine1?: THREE.Bone;
    neck?: THREE.Bone;
    head?: THREE.Bone;
  }>({});

  useEffect(() => {
    bonesRef.current = {
      spine: cloned.clone.getObjectByName("mixamorig:Spine") as THREE.Bone | undefined,
      spine1: cloned.clone.getObjectByName("mixamorig:Spine1") as THREE.Bone | undefined,
      neck: cloned.clone.getObjectByName("mixamorig:Neck") as THREE.Bone | undefined,
      head: cloned.clone.getObjectByName("mixamorig:Head") as THREE.Bone | undefined,
    };
  }, [cloned.clone]);

  const { actions } = useAnimations(animations, groupRef);
  const verifiedClipSet = useMemo(
    () => new Set(animations.map((a) => a.name)),
    [animations]
  );

  // Trigger verified skeletal clip strictly by exact clip name — never fallback to animations[0]
  useEffect(() => {
    if (reducedMotion || mode === "Idle") return;
    if (!verifiedClipSet.has(mode)) {
      if (process.env.NODE_ENV !== "production") {
        console.warn(`[TeraNovaRobot] Requested animation clip "${mode}" not found in GLB.`);
      }
      return;
    }
    const action = actions[mode];
    if (!action) return;
    action.reset().setEffectiveTimeScale(1).fadeIn(0.42).play();
    return () => {
      action.fadeOut(0.42);
    };
  }, [actions, mode, verifiedClipSet, reducedMotion, interactionPulse]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    // Subtle grounded chest breathing & head tracking (only active in Grounded Idle)
    const bones = bonesRef.current;
    if (mode === "Idle") {
      if (bones.spine) {
        bones.spine.rotation.x = THREE.MathUtils.lerp(
          bones.spine.rotation.x,
          Math.sin(t * 1.45) * 0.025,
          dt * 4
        );
      }
      if (bones.spine1) {
        bones.spine1.rotation.x = THREE.MathUtils.lerp(
          bones.spine1.rotation.x,
          Math.cos(t * 1.45) * 0.018,
          dt * 4
        );
      }
    }

    // Safe clamped neck & head cursor attentiveness
    const targetHeadYaw = THREE.MathUtils.clamp(state.pointer.x * 0.28, -0.3, 0.3);
    const targetHeadPitch = THREE.MathUtils.clamp(-state.pointer.y * 0.14, -0.16, 0.16);
    if (bones.neck && mode === "Idle") {
      bones.neck.rotation.y = THREE.MathUtils.lerp(
        bones.neck.rotation.y,
        targetHeadYaw * 0.45,
        dt * 4.5
      );
      bones.neck.rotation.x = THREE.MathUtils.lerp(
        bones.neck.rotation.x,
        targetHeadPitch * 0.45,
        dt * 4.5
      );
    }
    if (bones.head && mode === "Idle") {
      bones.head.rotation.y = THREE.MathUtils.lerp(
        bones.head.rotation.y,
        targetHeadYaw * 0.55,
        dt * 4.5
      );
      bones.head.rotation.x = THREE.MathUtils.lerp(
        bones.head.rotation.x,
        targetHeadPitch * 0.55,
        dt * 4.5
      );
    }
  });

  return (
    <group ref={groupRef} position={[0, -1.16, 0]}>
      <group scale={cloned.scale}>
        <primitive object={cloned.clone} position={[0, 0, 0]} />
      </group>
    </group>
  );
}

export default function TeraNovaRobotCanvas({
  isVisible = true,
  mode = "Idle",
  interactionPulse = 0,
  reducedMotion = false,
  qualityTier = "high",
}: {
  isVisible?: boolean;
  mode?: RobotInteractionMode;
  interactionPulse?: number;
  reducedMotion?: boolean;
  qualityTier?: QualityTier;
}) {
  const preset = QUALITY_PRESETS[qualityTier];

  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={preset.dpr}
      shadows={preset.shadows}
      camera={{ position: [0, 0.22, 5.2], fov: 39 }}
      gl={{
        antialias: preset.antialias,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.18,
      }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
    >
      <Environment resolution={preset.envResolution}>
        <Lightformer
          form="ring"
          intensity={3.0}
          color="#FFD36A"
          scale={[6, 6, 1]}
          position={[0, 5, 3]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#00D9FF"
          scale={[5, 3, 1]}
          position={[-4, 2, 3]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#8758F5"
          scale={[5, 3, 1]}
          position={[4, 2, 3]}
          target={[0, 0, 0]}
        />
      </Environment>

      <ambientLight intensity={0.62} color="#D8DEE8" />
      <directionalLight position={[3, 5, 4]} intensity={2.45} color="#FFF3D6" />
      <pointLight position={[-3, 1, 2]} intensity={16} color="#00D9FF" distance={10} />
      <pointLight position={[3, 1, 2]} intensity={16} color="#8758F5" distance={10} />

      <Suspense fallback={null}>
        <RiggedTeraNovaRobot
          mode={mode}
          interactionPulse={interactionPulse}
          reducedMotion={reducedMotion}
        />
      </Suspense>

      {/* Grounded Architectural Gold Stage Disc */}
      <group position={[0, -1.22, 0]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[1.15, 1.28, 0.1, 64]} />
          <meshStandardMaterial
            color="#0B1328"
            metalness={0.85}
            roughness={0.22}
            envMapIntensity={1.6}
          />
        </mesh>
        <mesh position={[0, 0.055, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.14, 0.02, 16, 72]} />
          <meshBasicMaterial color="#FFD36A" />
        </mesh>
      </group>

      {preset.shadows && (
        <ContactShadows
          position={[0, -1.16, 0]}
          opacity={0.55}
          scale={4.5}
          blur={2.2}
          far={2.5}
        />
      )}

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI * 0.34}
        maxPolarAngle={Math.PI * 0.56}
        rotateSpeed={0.55}
        enableDamping
      />
    </Canvas>
  );
}
