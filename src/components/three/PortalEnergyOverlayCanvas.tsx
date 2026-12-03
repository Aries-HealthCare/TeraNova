"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";

const DIAMOND_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const DIAMOND_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec2 vUv;
  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewPos);
    float fresnel = pow(1.0 - abs(dot(n, v)), 1.9);
    vec2 edgeD = min(vUv, 1.0 - vUv);
    float bevel = 1.0 - smoothstep(0.0, 0.12, min(edgeD.x, edgeD.y));
    float spec = pow(max(0.0, dot(reflect(-v, n), normalize(vec3(0.4, 0.8, 0.5)))), 14.0);

    float shift = 0.5 + 0.5 * sin(uTime * 1.3 + vUv.x * 4.0 + vUv.y * 3.0);
    vec3 cyan = vec3(0.08, 0.94, 1.0);
    vec3 mag  = vec3(0.92, 0.42, 1.0);
    vec3 gold = vec3(1.0, 0.93, 0.68);

    vec3 col = mix(cyan, mag, shift) * (0.35 + fresnel * 1.15)
             + gold * (bevel * 1.35 + spec * 1.6);
    float alpha = clamp(0.22 + fresnel * 0.62 + bevel * 0.68 + spec * 0.5, 0.0, 0.95);
    gl_FragColor = vec4(col, alpha);
  }
`;

function DiamondCrystalCube({
  position,
  scale = 0.5,
  speed = 1.1,
  reducedMotion,
}: {
  position: [number, number, number];
  scale?: number;
  speed?: number;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const shaderRef = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const edges = useMemo(
    () => new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, 1.02, 1.02)),
    []
  );

  useFrame((state, delta) => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = state.clock.getElapsedTime();
    }
    if (reducedMotion || !groupRef.current) return;
    groupRef.current.rotation.x += delta * 0.34 * speed;
    groupRef.current.rotation.y += delta * 0.48 * speed;
  });

  return (
    <Float
      speed={reducedMotion ? 0 : 1.5 * speed}
      floatIntensity={reducedMotion ? 0 : 0.42}
      rotationIntensity={0}
    >
      <group ref={groupRef} position={position} scale={scale}>
        <mesh>
          <boxGeometry args={[1, 1, 1]} />
          <shaderMaterial
            ref={shaderRef}
            vertexShader={DIAMOND_VERT}
            fragmentShader={DIAMOND_FRAG}
            uniforms={uniforms}
            transparent
            depthWrite={false}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <lineSegments geometry={edges}>
          <lineBasicMaterial
            color="#fff7df"
            transparent
            opacity={0.95}
            blending={THREE.AdditiveBlending}
          />
        </lineSegments>
        {/* Bright diamond core sparkle */}
        <mesh scale={0.42}>
          <octahedronGeometry args={[0.9, 0]} />
          <meshBasicMaterial
            color="#ffffff"
            transparent
            opacity={0.65}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>
    </Float>
  );
}

function PortalAtmosphere({
  scrollProgressRef,
  reducedMotion,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!rootRef.current) return;
    const p = scrollProgressRef.current;
    const targetZ = p * 1.4;
    const targetX = reducedMotion ? 0 : state.pointer.x * 0.24;
    const targetY = reducedMotion ? 0 : state.pointer.y * 0.16;
    rootRef.current.position.z = THREE.MathUtils.lerp(
      rootRef.current.position.z,
      targetZ,
      0.06
    );
    rootRef.current.position.x = THREE.MathUtils.lerp(
      rootRef.current.position.x,
      targetX,
      0.04
    );
    rootRef.current.position.y = THREE.MathUtils.lerp(
      rootRef.current.position.y,
      targetY,
      0.04
    );
  });

  return (
    <group ref={rootRef} position={[0.42, 0.06, 0]}>
      {/* Delicate diamond-faceted iridescent crystal cubes framed cleanly in open sky around the portal */}
      <DiamondCrystalCube
        position={[-1.02, 1.32, 0.2]}
        scale={0.34}
        speed={1.0}
        reducedMotion={reducedMotion}
      />
      <DiamondCrystalCube
        position={[1.82, -1.08, 0.3]}
        scale={0.38}
        speed={0.85}
        reducedMotion={reducedMotion}
      />
      <DiamondCrystalCube
        position={[1.55, 1.38, -0.3]}
        scale={0.25}
        speed={1.2}
        reducedMotion={reducedMotion}
      />

      {/* Luminous golden, cyan & violet stardust particles */}
      <Sparkles
        count={95}
        scale={[10, 6.2, 4]}
        size={3.4}
        speed={reducedMotion ? 0 : 0.4}
        color="#fff1c6"
        opacity={0.88}
      />
      <Sparkles
        count={55}
        scale={[9, 5.5, 3.5]}
        size={2.8}
        speed={reducedMotion ? 0 : 0.5}
        color="#00f0ff"
        opacity={0.78}
      />
      <Sparkles
        count={40}
        scale={[8.5, 5, 3]}
        size={2.6}
        speed={reducedMotion ? 0 : 0.45}
        color="#e879f9"
        opacity={0.72}
      />
    </group>
  );
}

export default function PortalEnergyOverlayCanvas({
  isVisible = true,
  scrollProgressRef,
  reducedMotion = false,
}: {
  isVisible?: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion?: boolean;
}) {
  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={[1, 2]}
      camera={{ position: [0, 0, 6.4], fov: 44 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.25,
      }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
    >
      <PortalAtmosphere
        scrollProgressRef={scrollProgressRef}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}
