"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";

type AmbientVariant = "founder" | "about" | "industries" | "portfolio" | "contact";

function FloatingPrism({
  position,
  scale = 0.25,
  color = "#00f0ff",
}: {
  position: [number, number, number];
  scale?: number;
  color?: string;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const edges = useMemo(
    () => new THREE.EdgesGeometry(new THREE.OctahedronGeometry(1, 0)),
    []
  );

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * 0.45;
    ref.current.rotation.x += delta * 0.22;
  });

  return (
    <Float speed={1.6} floatIntensity={0.45} rotationIntensity={0}>
      <mesh ref={ref} position={position} scale={scale}>
        <octahedronGeometry args={[0.92, 0]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.22}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
        <lineSegments geometry={edges}>
          <lineBasicMaterial
            color="#fff1c6"
            transparent
            opacity={0.78}
            blending={THREE.AdditiveBlending}
          />
        </lineSegments>
      </mesh>
    </Float>
  );
}

function OrbitalArcs({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * 0.14;
    ref.current.rotation.z += delta * 0.04;
  });

  return (
    <group ref={ref} position={position} scale={scale} rotation={[0.42, 0.2, 0.18]}>
      <mesh>
        <torusGeometry args={[1.65, 0.0055, 10, 96]} />
        <meshBasicMaterial
          color="#f5c76b"
          transparent
          opacity={0.24}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh rotation={[0.85, 0.6, 0]}>
        <torusGeometry args={[1.82, 0.0045, 10, 96]} />
        <meshBasicMaterial
          color="#e879f9"
          transparent
          opacity={0.2}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh rotation={[-0.7, 0.9, 0.3]}>
        <torusGeometry args={[1.52, 0.0045, 10, 96]} />
        <meshBasicMaterial
          color="#00f0ff"
          transparent
          opacity={0.2}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function VariantScene({ variant }: { variant: AmbientVariant }) {
  const rootRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!rootRef.current) return;
    rootRef.current.position.x = THREE.MathUtils.lerp(
      rootRef.current.position.x,
      state.pointer.x * 0.22,
      0.04
    );
    rootRef.current.position.y = THREE.MathUtils.lerp(
      rootRef.current.position.y,
      state.pointer.y * 0.14,
      0.04
    );
  });

  return (
    <group ref={rootRef}>
      {variant === "industries" && (
        <OrbitalArcs position={[2.25, 1.35, -0.5]} scale={1.15} />
      )}
      {variant === "founder" && (
        <OrbitalArcs position={[1.45, 0.95, -0.8]} scale={0.95} />
      )}
      {variant === "about" && (
        <OrbitalArcs position={[-0.2, 0.72, -0.8]} scale={1.08} />
      )}
      {variant === "contact" && (
        <OrbitalArcs position={[0.05, 0.55, -0.8]} scale={0.92} />
      )}
      {variant === "portfolio" && (
        <>
          <FloatingPrism position={[-3.2, 1.25, 0]} scale={0.28} color="#00f0ff" />
          <FloatingPrism position={[3.3, 1.35, 0]} scale={0.34} color="#c026d3" />
        </>
      )}

      {/* Luminous HDR Golden & Cyan Floating Stardust */}
      <Sparkles
        count={65}
        scale={[11, 6, 3.5]}
        size={3.0}
        speed={0.35}
        color="#fff1c6"
        opacity={0.78}
      />
      <Sparkles
        count={38}
        scale={[10, 5.5, 3]}
        size={2.6}
        speed={0.45}
        color="#00f0ff"
        opacity={0.68}
      />
      <Sparkles
        count={28}
        scale={[9.5, 5, 3]}
        size={2.4}
        speed={0.4}
        color="#e879f9"
        opacity={0.62}
      />
    </group>
  );
}

export default function Ambient3DParticlesCanvas({
  isVisible = true,
  variant = "about",
}: {
  isVisible?: boolean;
  variant?: AmbientVariant;
}) {
  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 6.2], fov: 44 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
    >
      <VariantScene variant={variant} />
    </Canvas>
  );
}
