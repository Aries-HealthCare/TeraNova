"use client";

import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Environment,
  Float,
  Lightformer,
  OrbitControls,
  Sparkles,
} from "@react-three/drei";
import * as THREE from "three";
import { NormalizedGlb } from "@/components/three/NormalizedGlb";

function EnergyFilaments() {
  const groupRef = useRef<THREE.Group>(null);

  const tubes = useMemo(() => {
    const specs: Array<{ pts: [number, number, number][]; color: string }> = [
      { pts: [[-1.18, 0.58, 0], [-2.15, 0.9, 0.2], [-3.3, 1.18, 0.1]], color: "#00D9FF" },
      { pts: [[-1.18, 0.18, 0.1], [-2.15, 0.15, 0.3], [-3.3, 0.12, 0.15]], color: "#FFD36A" },
      { pts: [[-1.18, -0.22, 0], [-2.1, -0.52, 0.2], [-3.3, -0.82, 0.1]], color: "#8758F5" },
      { pts: [[1.18, 0.58, 0], [2.15, 0.9, 0.2], [3.3, 1.18, 0.1]], color: "#00D9FF" },
      { pts: [[1.18, 0.18, 0.1], [2.15, 0.15, 0.3], [3.3, 0.12, 0.15]], color: "#FFD36A" },
      { pts: [[1.18, -0.22, 0], [2.1, -0.52, 0.2], [3.3, -0.82, 0.1]], color: "#8758F5" },
    ];
    return specs.map((s) => {
      const curve = new THREE.CatmullRomCurve3(
        s.pts.map((p) => new THREE.Vector3(...p))
      );
      return {
        geo: new THREE.TubeGeometry(curve, 32, 0.018, 8, false),
        color: s.color,
      };
    });
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.children.forEach((child, idx) => {
      const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      mat.opacity = 0.45 + 0.35 * Math.sin(t * 2.2 + idx * 1.1);
    });
  });

  return (
    <group ref={groupRef} position={[0, 0.15, -0.25]}>
      {tubes.map((tube, idx) => (
        <mesh key={idx} geometry={tube.geo}>
          <meshBasicMaterial
            color={tube.color}
            transparent
            opacity={0.7}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Photorealistic Solid 3D Neural Cube & Metallic Pedestal (`/models/neural-cube-pedestal.glb`)
 * illuminated with golden HDR studio reflections, subtle floating motion, and energy arcs.
 */
function RealNeuralCubeAssembly({ reducedMotion }: { reducedMotion: boolean }) {
  const modelGroupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (modelGroupRef.current) {
      const targetY = Math.sin(t * 0.48) * 0.38 + state.pointer.x * 0.32;
      const targetX = 0.08 + Math.cos(t * 0.4) * 0.04 - state.pointer.y * 0.16;
      modelGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        modelGroupRef.current.rotation.y,
        targetY,
        0.05
      );
      modelGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        modelGroupRef.current.rotation.x,
        targetX,
        0.05
      );
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.38;
    }
  });

  return (
    <group position={[0, -0.1, 0]}>
      <EnergyFilaments />

      <Float
        speed={reducedMotion ? 0 : 1.4}
        rotationIntensity={0}
        floatIntensity={reducedMotion ? 0 : 0.18}
      >
        <group ref={modelGroupRef}>
          <NormalizedGlb
            url="/models/neural-cube-pedestal.glb"
            targetSize={3.35}
            envMapIntensity={2.1}
            metalnessBoost={0.12}
            roughnessScale={0.85}
          />
        </group>
      </Float>

      {/* Luminous Golden & Cyan Floor Accent Halo Ring */}
      <mesh
        ref={ringRef}
        position={[0, -1.52, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[1.92, 0.025, 16, 96]} />
        <meshBasicMaterial
          color="#FFD36A"
          transparent
          opacity={0.82}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh position={[0, -1.58, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.24, 0.018, 16, 96]} />
        <meshBasicMaterial
          color="#00D9FF"
          transparent
          opacity={0.68}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <Sparkles
        count={56}
        scale={[5.4, 4.2, 3.2]}
        size={3.0}
        speed={reducedMotion ? 0 : 0.4}
        color="#FFD36A"
        opacity={0.85}
      />
      <Sparkles
        count={36}
        scale={[4.8, 3.6, 2.6]}
        size={2.5}
        speed={reducedMotion ? 0 : 0.48}
        color="#00D9FF"
        opacity={0.78}
      />
    </group>
  );
}

export default function SolutionsCubeCanvas({
  isVisible = true,
  reducedMotion = false,
}: {
  isVisible?: boolean;
  reducedMotion?: boolean;
}) {
  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.5, 6.25], fov: 40 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.14,
      }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
    >
      <Environment resolution={128}>
        <Lightformer
          form="ring"
          intensity={3.6}
          color="#FFD36A"
          scale={[8, 8, 1]}
          position={[0, 5, 2]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#00D9FF"
          scale={[6, 2, 1]}
          position={[-5, 2, 3]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.8}
          color="#8758F5"
          scale={[6, 2, 1]}
          position={[5, 2, 3]}
          target={[0, 0, 0]}
        />
      </Environment>

      <ambientLight intensity={0.65} color="#D8DEE8" />
      <directionalLight position={[3, 5, 4]} intensity={2.8} color="#FFF3D6" />
      <pointLight position={[-3.2, 0.8, 2.4]} intensity={28} color="#00D9FF" distance={12} />
      <pointLight position={[3.2, 0.8, 2.4]} intensity={28} color="#8758F5" distance={12} />

      <Suspense fallback={null}>
        <RealNeuralCubeAssembly reducedMotion={reducedMotion} />
      </Suspense>

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI * 0.34}
        maxPolarAngle={Math.PI * 0.56}
        rotateSpeed={0.5}
        enableDamping
      />
    </Canvas>
  );
}
