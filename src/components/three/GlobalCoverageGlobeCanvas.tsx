"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { NormalizedGlb } from "@/components/three/NormalizedGlb";
import { globalMarkets } from "@/data/site-content";
import {
  type QualityTier,
  QUALITY_PRESETS,
} from "@/lib/three/cinematic-engine";

const EARTH_URL = "/models/realistic-earth.glb";

const ATMOSPHERE_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec3 vWorldNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const ATMOSPHERE_FRAG = /* glsl */ `
  uniform vec3 uSunDir;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec3 vWorldNormal;
  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewPos);
    float rim = pow(1.0 - max(0.0, dot(n, v)), 3.1);
    float dayFactor = smoothstep(-0.25, 0.45, dot(normalize(vWorldNormal), normalize(uSunDir)));
    vec3 dayAtmo = vec3(0.12, 0.62, 1.0);
    vec3 goldTerminator = vec3(1.0, 0.82, 0.42);
    vec3 nightRim = vec3(0.06, 0.16, 0.42);
    vec3 col = mix(nightRim, mix(dayAtmo, goldTerminator, 0.42 * rim), dayFactor);
    gl_FragColor = vec4(col * 1.35, rim * mix(0.45, 0.9, dayFactor));
  }
`;

function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

/**
 * Generates a lightweight translucent procedural cloud-layer CanvasTexture
 * and unmounted-safely disposed by its caller.
 */
function createCloudLayerTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      const cx = (Math.sin(i * 12.9898) * 0.5 + 0.5) * w;
      const cy = (Math.cos(i * 78.233) * 0.5 + 0.5) * h;
      const rx = 26 + (i % 5) * 14;
      const ry = 8 + (i % 3) * 5;
      const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, rx);
      g.addColorStop(0, "rgba(255,255,255,0.22)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function PhotorealisticEarthAssembly({
  activeMarketId,
  onSelectMarket,
  isUserInteractingRef,
  lastInteractionTimeRef,
  scrollProgressRef,
}: {
  activeMarketId: string;
  onSelectMarket: (id: string) => void;
  isUserInteractingRef: React.MutableRefObject<boolean>;
  lastInteractionTimeRef: React.MutableRefObject<number>;
  scrollProgressRef?: React.MutableRefObject<number>;
}) {
  const { camera } = useThree();
  const planetGroupRef = useRef<THREE.Group>(null);
  const cloudMeshRef = useRef<THREE.Mesh>(null);
  const atmoShaderRef = useRef<THREE.ShaderMaterial>(null);
  const EARTH_RADIUS = 1.68;

  const cloudTex = useMemo(() => createCloudLayerTexture(), []);
  const atmoUniforms = useMemo(
    () => ({
      uSunDir: { value: new THREE.Vector3(6, 3, 5).normalize() },
    }),
    []
  );

  useEffect(() => {
    return () => {
      cloudTex.dispose();
    };
  }, [cloudTex]);

  const marketNodes = useMemo(
    () =>
      globalMarkets.map((m) => ({
        ...m,
        pos: latLngToVector3(m.lat, m.lng, EARTH_RADIUS * 1.045),
      })),
    []
  );

  // Align active market cleanly to camera when button is clicked
  const desiredYaw = useMemo(() => {
    const active = globalMarkets.find((m) => m.id === activeMarketId);
    if (!active) return null;
    const p = latLngToVector3(active.lat, active.lng, 1);
    return -Math.atan2(p.x, p.z);
  }, [activeMarketId]);

  const hubPos = useMemo(
    () => latLngToVector3(20.59, 78.96, EARTH_RADIUS * 1.045),
    []
  );

  const goldenArcs = useMemo(() => {
    return marketNodes
      .filter((m) => m.id !== "india")
      .map((m) => {
        const mid = hubPos
          .clone()
          .add(m.pos)
          .multiplyScalar(0.5)
          .normalize()
          .multiplyScalar(EARTH_RADIUS * 1.22);
        const curve = new THREE.QuadraticBezierCurve3(hubPos, mid, m.pos);
        return {
          id: m.id,
          geometry: new THREE.TubeGeometry(curve, 32, 0.007, 6, false),
        };
      });
  }, [marketNodes, hubPos]);

  useEffect(() => {
    return () => {
      goldenArcs.forEach((a) => a.geometry.dispose());
    };
  }, [goldenArcs]);

  const prevMarketRef = useRef(activeMarketId);
  const focusTimerRef = useRef(0);

  useEffect(() => {
    if (prevMarketRef.current !== activeMarketId) {
      prevMarketRef.current = activeMarketId;
      focusTimerRef.current = 1.6;
    }
  }, [activeMarketId]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    if (cloudMeshRef.current) {
      cloudMeshRef.current.rotation.y += dt * 0.04;
    }

    // Subtle scroll-controlled camera distance without fighting user OrbitControls
    if (scrollProgressRef && !isUserInteractingRef.current) {
      const targetDist = THREE.MathUtils.lerp(5.55, 4.75, scrollProgressRef.current);
      const currDist = camera.position.length();
      if (Math.abs(currDist - targetDist) > 0.01) {
        camera.position.setLength(THREE.MathUtils.lerp(currDist, targetDist, dt * 3.5));
      }
    }

    if (!planetGroupRef.current) return;

    // Prevent fighting user drag controls
    const now = state.clock.getElapsedTime();
    const cooldownActive = now - lastInteractionTimeRef.current < 2.5;
    if (isUserInteractingRef.current) return;

    if (focusTimerRef.current > 0 && desiredYaw !== null) {
      focusTimerRef.current = Math.max(0, focusTimerRef.current - dt);
      const currentY = planetGroupRef.current.rotation.y;
      const diff = Math.atan2(Math.sin(desiredYaw - currentY), Math.cos(desiredYaw - currentY));
      planetGroupRef.current.rotation.y += diff * Math.min(1, dt * 3.2);
    } else if (!cooldownActive) {
      planetGroupRef.current.rotation.y += dt * 0.09;
    }
  });

  return (
    <group ref={planetGroupRef}>
      {/* Solid Photorealistic PBR Textured Planet Earth GLB */}
      <NormalizedGlb
        url={EARTH_URL}
        targetSize={EARTH_RADIUS * 2}
        materialPolicy="preserveOriginal"
        envMapIntensity={1.35}
      />

      {/* Separate Rotating Atmospheric Cloud Layer */}
      <mesh ref={cloudMeshRef}>
        <sphereGeometry args={[EARTH_RADIUS * 1.028, 48, 48]} />
        <meshStandardMaterial
          map={cloudTex}
          transparent
          opacity={0.72}
          depthWrite={false}
          roughness={0.95}
          metalness={0}
        />
      </mesh>

      {/* Solar-Terminator Atmospheric Scattering & Subtle Night Rim */}
      <mesh>
        <sphereGeometry args={[EARTH_RADIUS * 1.06, 48, 48]} />
        <shaderMaterial
          ref={atmoShaderRef}
          uniforms={atmoUniforms}
          vertexShader={ATMOSPHERE_VERT}
          fragmentShader={ATMOSPHERE_FRAG}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.FrontSide}
        />
      </mesh>

      {/* Golden Orbital Delivery Arcs */}
      {goldenArcs.map((arc) => {
        const active = arc.id === activeMarketId;
        return (
          <mesh key={arc.id} geometry={arc.geometry}>
            <meshBasicMaterial
              color={active ? "#FFD36A" : "#00D9FF"}
              transparent
              opacity={active ? 0.85 : 0.24}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        );
      })}

      {/* Interactive 3D Market Beacons */}
      {marketNodes.map((node) => {
        const active = node.id === activeMarketId;
        return (
          <group key={node.id} position={node.pos}>
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                onSelectMarket(node.id);
              }}
            >
              <sphereGeometry args={[active ? 0.068 : 0.044, 16, 16]} />
              <meshStandardMaterial
                color={active ? "#FFD36A" : "#00D9FF"}
                emissive={active ? "#FFD36A" : "#00D9FF"}
                emissiveIntensity={active ? 2.6 : 1.4}
              />
            </mesh>
            {active && (
              <mesh>
                <sphereGeometry args={[0.12, 16, 16]} />
                <meshBasicMaterial
                  color="#FFD36A"
                  transparent
                  opacity={0.32}
                  blending={THREE.AdditiveBlending}
                  depthWrite={false}
                />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}

export default function GlobalCoverageGlobeCanvas({
  isVisible = true,
  activeMarketId,
  onSelectMarket,
  scrollProgressRef,
  qualityTier = "high",
}: {
  isVisible?: boolean;
  activeMarketId: string;
  onSelectMarket: (id: string) => void;
  scrollProgressRef?: React.MutableRefObject<number>;
  qualityTier?: QualityTier;
}) {
  const isUserInteractingRef = useRef(false);
  const lastInteractionTimeRef = useRef(-10);
  const preset = QUALITY_PRESETS[qualityTier];

  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={preset.dpr}
      camera={{ position: [0, 0.25, 5.45], fov: 40 }}
      gl={{
        antialias: preset.antialias,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.12,
      }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
    >
      <Environment resolution={preset.envResolution}>
        <Lightformer
          form="circle"
          intensity={3.4}
          color="#FFD36A"
          scale={[6, 6, 1]}
          position={[6, 3, 5]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#168CFF"
          scale={[8, 4, 1]}
          position={[-6, -2, 3]}
          target={[0, 0, 0]}
        />
      </Environment>

      {/* Directional Golden Sunlight + Deep Space Terminator Fill */}
      <ambientLight intensity={0.44} color="#8ab0eb" />
      <directionalLight position={[6, 3, 5]} intensity={3.2} color="#FFF1D0" />
      <directionalLight position={[-5, -2, -4]} intensity={0.85} color="#3B82F6" />

      <Suspense fallback={null}>
        <PhotorealisticEarthAssembly
          activeMarketId={activeMarketId}
          onSelectMarket={onSelectMarket}
          isUserInteractingRef={isUserInteractingRef}
          lastInteractionTimeRef={lastInteractionTimeRef}
          scrollProgressRef={scrollProgressRef}
        />
      </Suspense>

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        rotateSpeed={0.55}
        dampingFactor={0.07}
        enableDamping
        onStart={() => {
          isUserInteractingRef.current = true;
        }}
        onEnd={() => {
          isUserInteractingRef.current = false;
          lastInteractionTimeRef.current = performance.now() / 1000;
        }}
      />
    </Canvas>
  );
}
