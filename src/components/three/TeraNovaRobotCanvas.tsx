"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
  Sparkles,
  useAnimations,
  useGLTF,
} from "@react-three/drei";
import * as THREE from "three";

export type RobotAnimationClip = "Wave_One_Hand" | "Walking" | "Running";

function RiggedTeraNovaRobot({
  clipName,
  reducedMotion,
}: {
  clipName: RobotAnimationClip;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF("/models/teranova-robot.glb");
  const { actions } = useAnimations(animations, groupRef);

  const { scale, centerX, minY, centerZ } = useMemo(() => {
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const mats = Array.isArray(mesh.material)
          ? mesh.material
          : [mesh.material];
        mats.forEach((m) => {
          if (
            m instanceof THREE.MeshStandardMaterial ||
            m instanceof THREE.MeshPhysicalMaterial
          ) {
            m.envMapIntensity = 1.75;
            m.needsUpdate = true;
          }
        });
      }
    });

    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    return {
      scale: 2.25 / maxDim,
      centerX: center.x,
      minY: box.min.y,
      centerZ: center.z,
    };
  }, [scene]);

  useEffect(() => {
    if (reducedMotion) return;
    const action = actions[clipName] ?? Object.values(actions)[0];
    if (!action) return;
    action.reset().fadeIn(0.35).play();
    return () => {
      action.fadeOut(0.3);
    };
  }, [actions, clipName, reducedMotion]);

  useFrame((state) => {
    if (!groupRef.current || reducedMotion) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.rotation.y = Math.sin(t * 0.45) * 0.22;
  });

  return (
    <group ref={groupRef} position={[0, -1.16, 0]}>
      <group scale={scale}>
        <primitive
          object={scene}
          position={[-centerX, -minY, -centerZ]}
        />
      </group>
    </group>
  );
}

/**
 * Interactive 3D Rigged & Animated TeraNova Robotic Companion (`/models/teranova-robot.glb`)
 * standing on an illuminated metallic gold ring stage with HDR studio lighting.
 */
export default function TeraNovaRobotCanvas({
  isVisible = true,
  clipName = "Wave_One_Hand",
  reducedMotion = false,
}: {
  isVisible?: boolean;
  clipName?: RobotAnimationClip;
  reducedMotion?: boolean;
}) {
  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.25, 5.25], fov: 40 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.22,
      }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
    >
      <Environment resolution={128}>
        <Lightformer
          form="ring"
          intensity={3.2}
          color="#FFD36A"
          scale={[6, 6, 1]}
          position={[0, 5, 3]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#00D9FF"
          scale={[5, 3, 1]}
          position={[-4, 2, 3]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#8758F5"
          scale={[5, 3, 1]}
          position={[4, 2, 3]}
          target={[0, 0, 0]}
        />
      </Environment>

      <ambientLight intensity={0.65} color="#D8DEE8" />
      <directionalLight position={[3, 5, 4]} intensity={2.6} color="#FFF3D6" />
      <pointLight position={[-3, 1, 2]} intensity={20} color="#00D9FF" distance={10} />
      <pointLight position={[3, 1, 2]} intensity={20} color="#8758F5" distance={10} />

      <Suspense fallback={null}>
        <RiggedTeraNovaRobot clipName={clipName} reducedMotion={reducedMotion} />
      </Suspense>

      {/* Brushed Gold Stage Ring beneath the Robot */}
      <group position={[0, -1.22, 0]}>
        <mesh>
          <cylinderGeometry args={[1.15, 1.28, 0.1, 64]} />
          <meshStandardMaterial
            color="#0B1328"
            metalness={0.85}
            roughness={0.22}
            envMapIntensity={1.6}
          />
        </mesh>
        <mesh position={[0, 0.055, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.14, 0.022, 16, 72]} />
          <meshBasicMaterial color="#FFD36A" blending={THREE.AdditiveBlending} />
        </mesh>
        <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.34, 0.016, 16, 72]} />
          <meshBasicMaterial color="#00D9FF" blending={THREE.AdditiveBlending} />
        </mesh>
      </group>

      <ContactShadows
        position={[0, -1.21, 0]}
        opacity={0.55}
        scale={4.5}
        blur={2.2}
        far={2.5}
      />

      <Sparkles
        count={36}
        scale={[4, 3.8, 2.5]}
        size={2.4}
        speed={reducedMotion ? 0 : 0.35}
        color="#FFD36A"
        opacity={0.75}
      />

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI * 0.32}
        maxPolarAngle={Math.PI * 0.58}
        rotateSpeed={0.55}
        enableDamping
      />
    </Canvas>
  );
}

useGLTF.preload("/models/teranova-robot.glb");
