"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Environment,
  Float,
  Lightformer,
  Sparkles,
} from "@react-three/drei";
import * as THREE from "three";

const FRESNEL_VERTEX = /* glsl */ `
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

const CRYSTAL_CUBE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec2 vUv;
  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPos);
    float fresnel = pow(1.0 - abs(dot(normal, viewDir)), 2.1);

    vec2 edgeDist = min(vUv, 1.0 - vUv);
    float edge = 1.0 - smoothstep(0.0, 0.085, min(edgeDist.x, edgeDist.y));

    float gx = smoothstep(0.95, 1.0, abs(sin(vUv.x * 3.14159 * 6.0)));
    float gy = smoothstep(0.95, 1.0, abs(sin(vUv.y * 3.14159 * 6.0)));
    float grid = max(gx, gy) * 0.2;

    float sweep = 0.5 + 0.5 * sin(uTime * 1.1 + vUv.x * 3.0 + vUv.y * 2.0);
    vec3 colViolet = vec3(0.53, 0.34, 0.96);
    vec3 colCyan   = vec3(0.0, 0.85, 1.0);
    vec3 colGold   = vec3(0.96, 0.84, 0.54);

    vec3 baseCol = mix(colViolet, colCyan, sweep);
    vec3 rimCol  = mix(colGold, colCyan, 0.35);

    vec3 finalCol = baseCol * (0.24 + fresnel * 1.18 + grid) + rimCol * (edge * 1.5 + fresnel * 0.6);
    float alpha = clamp(0.16 + fresnel * 0.65 + edge * 0.72 + grid * 0.22, 0.0, 0.94);
    gl_FragColor = vec4(finalCol, alpha);
  }
`;

function EnergyFilaments() {
  const groupRef = useRef<THREE.Group>(null);

  const tubes = useMemo(() => {
    const specs: Array<{ pts: [number, number, number][]; color: string }> = [
      { pts: [[-1.08, 0.52, 0], [-2.1, 0.85, 0.2], [-3.2, 1.15, 0.1]], color: "#00D9FF" },
      { pts: [[-1.08, 0.18, 0.1], [-2.1, 0.15, 0.3], [-3.2, 0.12, 0.15]], color: "#F5D58A" },
      { pts: [[-1.08, -0.22, 0], [-2.05, -0.52, 0.2], [-3.2, -0.82, 0.1]], color: "#8758F5" },
      { pts: [[1.08, 0.52, 0], [2.1, 0.85, 0.2], [3.2, 1.15, 0.1]], color: "#00D9FF" },
      { pts: [[1.08, 0.18, 0.1], [2.1, 0.15, 0.3], [3.2, 0.12, 0.15]], color: "#F5D58A" },
      { pts: [[1.08, -0.22, 0], [2.05, -0.52, 0.2], [3.2, -0.82, 0.1]], color: "#8758F5" },
    ];
    return specs.map((s) => {
      const curve = new THREE.CatmullRomCurve3(
        s.pts.map((p) => new THREE.Vector3(...p))
      );
      return {
        geo: new THREE.TubeGeometry(curve, 36, 0.022, 8, false),
        color: s.color,
      };
    });
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.children.forEach((child, idx) => {
      const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
      mat.opacity = 0.55 + 0.35 * Math.sin(t * 2.2 + idx * 1.1);
    });
  });

  return (
    <group ref={groupRef} position={[0, 0.18, -0.1]}>
      {tubes.map((tube, idx) => (
        <mesh key={idx} geometry={tube.geo}>
          <meshBasicMaterial
            color={tube.color}
            transparent
            opacity={0.78}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Official TeraNova TN Shield hovering at the heart of the Fresnel crystal cube.
 * Replaces the legacy standalone T logo per official brand guidelines.
 */
function OfficialTNShieldCore({ reducedMotion }: { reducedMotion: boolean }) {
  const [shieldTex, setShieldTex] = useState<THREE.Texture | null>(null);
  const coreGroupRef = useRef<THREE.Group>(null);
  const haloRingRef = useRef<THREE.Mesh>(null);

  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load("/images/brand/tn-shield-mark.png", (tex) => {
      if (!active) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      setShieldTex(tex);
    });
    return () => {
      active = false;
    };
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (reducedMotion) return;
    if (coreGroupRef.current) {
      coreGroupRef.current.rotation.y = Math.sin(t * 0.75) * 0.28;
      const s = 1 + Math.sin(t * 2.0) * 0.035;
      coreGroupRef.current.scale.setScalar(s);
    }
    if (haloRingRef.current) {
      haloRingRef.current.rotation.z += delta * 0.42;
    }
  });

  return (
    <group ref={coreGroupRef} position={[0, 0.34, 0.16]}>
      {/* Warm golden inner aura behind the official TN shield */}
      <mesh position={[0, 0, -0.06]}>
        <circleGeometry args={[0.78, 48]} />
        <meshBasicMaterial
          color="#FFD36A"
          transparent
          opacity={0.26}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      {/* Orbital gold-cyan energy halo circling the shield */}
      <mesh ref={haloRingRef} rotation={[0.45, 0.3, 0]}>
        <torusGeometry args={[0.84, 0.018, 12, 72]} />
        <meshBasicMaterial
          color="#F5D58A"
          transparent
          opacity={0.9}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      {/* Official High-Resolution Transparent TN Shield Plane */}
      {shieldTex && (
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[1.42, 1.42]} />
          <meshBasicMaterial
            map={shieldTex}
            transparent
            alphaTest={0.04}
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
}

function HolographicCubeAssembly({ reducedMotion }: { reducedMotion: boolean }) {
  const outerRef = useRef<THREE.Group>(null);
  const pedestalRingRef = useRef<THREE.Mesh>(null);
  const cubeMatRef = useRef<THREE.ShaderMaterial>(null);

  const cubeUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const outerEdges = useMemo(
    () => new THREE.EdgesGeometry(new THREE.BoxGeometry(2.14, 2.14, 2.14)),
    []
  );
  const innerEdges = useMemo(
    () => new THREE.EdgesGeometry(new THREE.BoxGeometry(1.74, 1.74, 1.74)),
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (cubeMatRef.current) cubeMatRef.current.uniforms.uTime.value = t;
    if (reducedMotion) return;

    if (outerRef.current) {
      const targetY = 0.56 + Math.sin(t * 0.5) * 0.24 + state.pointer.x * 0.3;
      const targetX = 0.24 + Math.cos(t * 0.42) * 0.07 - state.pointer.y * 0.2;
      outerRef.current.rotation.y = THREE.MathUtils.lerp(
        outerRef.current.rotation.y,
        targetY,
        0.05
      );
      outerRef.current.rotation.x = THREE.MathUtils.lerp(
        outerRef.current.rotation.x,
        targetX,
        0.05
      );
    }

    if (pedestalRingRef.current) {
      pedestalRingRef.current.rotation.z += delta * 0.45;
    }
  });

  return (
    <group position={[0, -0.05, 0]}>
      <EnergyFilaments />

      <Float
        speed={reducedMotion ? 0 : 1.65}
        rotationIntensity={0}
        floatIntensity={reducedMotion ? 0 : 0.25}
      >
        <group ref={outerRef} position={[0, 0.32, 0]} rotation={[0.24, 0.56, 0]}>
          <mesh>
            <boxGeometry args={[2.1, 2.1, 2.1]} />
            <shaderMaterial
              ref={cubeMatRef}
              vertexShader={FRESNEL_VERTEX}
              fragmentShader={CRYSTAL_CUBE_FRAGMENT}
              uniforms={cubeUniforms}
              transparent
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>

          <lineSegments geometry={outerEdges}>
            <lineBasicMaterial
              color="#FFD36A"
              transparent
              opacity={0.95}
              blending={THREE.AdditiveBlending}
            />
          </lineSegments>

          <lineSegments geometry={innerEdges}>
            <lineBasicMaterial
              color="#00D9FF"
              transparent
              opacity={0.72}
              blending={THREE.AdditiveBlending}
            />
          </lineSegments>
        </group>

        <OfficialTNShieldCore reducedMotion={reducedMotion} />
      </Float>

      {/* Multi-Tier Brushed 24k Gold & Luminous Cyan Illuminated Pedestal */}
      <group position={[0, -1.32, 0]}>
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[1.38, 1.48, 0.18, 64]} />
          <meshStandardMaterial
            color="#D4AF37"
            metalness={0.96}
            roughness={0.12}
            envMapIntensity={2.3}
          />
        </mesh>
        <mesh position={[0, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.4, 0.032, 16, 80]} />
          <meshBasicMaterial color="#00D9FF" blending={THREE.AdditiveBlending} />
        </mesh>

        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[1.76, 1.9, 0.2, 64]} />
          <meshStandardMaterial
            color="#C99B35"
            metalness={0.94}
            roughness={0.15}
            envMapIntensity={2.0}
          />
        </mesh>
        <mesh
          ref={pedestalRingRef}
          position={[0, 0.15, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[1.78, 0.036, 16, 80]} />
          <meshBasicMaterial color="#FFD36A" blending={THREE.AdditiveBlending} />
        </mesh>

        <mesh position={[0, -0.16, 0]}>
          <cylinderGeometry args={[2.22, 2.38, 0.18, 64]} />
          <meshStandardMaterial
            color="#081326"
            metalness={0.88}
            roughness={0.2}
            envMapIntensity={1.6}
          />
        </mesh>
        <mesh position={[0, -0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.24, 0.03, 16, 96]} />
          <meshBasicMaterial color="#8758F5" blending={THREE.AdditiveBlending} />
        </mesh>
        <mesh position={[0, -0.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.56, 0.022, 16, 96]} />
          <meshBasicMaterial
            color="#F5D58A"
            transparent
            opacity={0.82}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      <Sparkles
        count={68}
        scale={[5.6, 4.2, 3.2]}
        size={3.2}
        speed={reducedMotion ? 0 : 0.45}
        color="#FFD36A"
        opacity={0.9}
      />
      <Sparkles
        count={42}
        scale={[4.8, 3.6, 2.6]}
        size={2.8}
        speed={reducedMotion ? 0 : 0.55}
        color="#00D9FF"
        opacity={0.85}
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
      dpr={[1, 2]}
      camera={{ position: [0, 0.52, 6.75], fov: 40 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.25,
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
        <Lightformer
          form="rect"
          intensity={2.0}
          color="#D4AF37"
          scale={[8, 1.5, 1]}
          position={[0, -3, 4]}
          target={[0, 0, 0]}
        />
      </Environment>

      <ambientLight intensity={0.68} color="#D8DEE8" />
      <pointLight position={[0, 2.8, 3.2]} intensity={45} color="#FFD36A" distance={14} />
      <pointLight position={[-3.2, 0.8, 2.4]} intensity={32} color="#00D9FF" distance={12} />
      <pointLight position={[3.2, 0.8, 2.4]} intensity={32} color="#8758F5" distance={12} />
      <pointLight position={[0, -1.6, 2.2]} intensity={24} color="#D4AF37" distance={10} />

      <Suspense fallback={null}>
        <HolographicCubeAssembly reducedMotion={reducedMotion} />
      </Suspense>
    </Canvas>
  );
}
