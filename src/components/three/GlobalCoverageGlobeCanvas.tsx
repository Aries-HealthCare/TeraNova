"use client";

import React, { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  OrbitControls,
  Sparkles,
} from "@react-three/drei";
import * as THREE from "three";
import { NormalizedGlb } from "@/components/three/NormalizedGlb";
import { globalMarkets } from "@/data/site-content";

const ATMOSPHERE_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const ATMOSPHERE_FRAG = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    vec3 n = normalize(vNormal);
    vec3 v = normalize(vViewPos);
    float rim = pow(1.0 - max(0.0, dot(n, v)), 3.2);
    vec3 blueAtmo = vec3(0.08, 0.56, 1.0);
    vec3 goldHorizon = vec3(1.0, 0.83, 0.42);
    vec3 col = mix(blueAtmo, goldHorizon, clamp(n.x * 0.65 + 0.35, 0.0, 1.0));
    gl_FragColor = vec4(col * 1.4, rim * 0.88);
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
 * Photorealistic Textured 3D Planet Earth using the uploaded Meshy PBR Earth GLB
 * (`/models/realistic-earth.glb`) with Fresnel atmospheric scattering, golden solar
 * rim illumination, and subtle interactive market beacons hovering above the surface.
 */
function PhotorealisticEarthAssembly({
  activeMarketId,
  onSelectMarket,
}: {
  activeMarketId: string;
  onSelectMarket: (id: string) => void;
}) {
  const planetGroupRef = useRef<THREE.Group>(null);
  const EARTH_RADIUS = 1.68;

  const marketNodes = useMemo(
    () =>
      globalMarkets.map((m) => ({
        ...m,
        pos: latLngToVector3(m.lat, m.lng, EARTH_RADIUS * 1.045),
      })),
    []
  );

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
          .multiplyScalar(EARTH_RADIUS * 1.24);
        const curve = new THREE.QuadraticBezierCurve3(hubPos, mid, m.pos);
        return {
          id: m.id,
          geometry: new THREE.TubeGeometry(curve, 32, 0.008, 6, false),
        };
      });
  }, [marketNodes, hubPos]);

  useFrame((_, delta) => {
    if (!planetGroupRef.current) return;
    planetGroupRef.current.rotation.y += delta * 0.12;
  });

  return (
    <group ref={planetGroupRef}>
      {/* Solid Photorealistic PBR Textured Planet Earth GLB */}
      <NormalizedGlb
        url="/models/realistic-earth.glb"
        targetSize={EARTH_RADIUS * 2}
        envMapIntensity={1.55}
      />

      {/* Natural Blue & Golden Horizon Atmospheric Scattering Shell */}
      <mesh>
        <sphereGeometry args={[EARTH_RADIUS * 1.055, 48, 48]} />
        <shaderMaterial
          vertexShader={ATMOSPHERE_VERT}
          fragmentShader={ATMOSPHERE_FRAG}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.FrontSide}
        />
      </mesh>

      {/* Subtle Golden Orbital Delivery Arcs above the real Earth surface */}
      {goldenArcs.map((arc) => {
        const active = arc.id === activeMarketId;
        return (
          <mesh key={arc.id} geometry={arc.geometry}>
            <meshBasicMaterial
              color={active ? "#FFD36A" : "#00D9FF"}
              transparent
              opacity={active ? 0.85 : 0.28}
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
}: {
  isVisible?: boolean;
  activeMarketId: string;
  onSelectMarket: (id: string) => void;
}) {
  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.25, 5.45], fov: 40 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.12,
      }}
      style={{ width: "100%", height: "100%", background: "transparent" }}
    >
      <Environment resolution={128}>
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

      {/* Directional Golden Sunlight + Deep Space Ambient Fill */}
      <ambientLight intensity={0.48} color="#93B8F0" />
      <directionalLight position={[6, 3, 5]} intensity={3.2} color="#FFF1D0" />
      <directionalLight position={[-5, -2, -4]} intensity={0.9} color="#3B82F6" />

      <Suspense fallback={null}>
        <PhotorealisticEarthAssembly
          activeMarketId={activeMarketId}
          onSelectMarket={onSelectMarket}
        />
      </Suspense>

      <Sparkles
        count={48}
        scale={[6.5, 5.5, 4]}
        size={2.2}
        speed={0.25}
        color="#F5D58A"
        opacity={0.55}
      />

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        rotateSpeed={0.55}
        dampingFactor={0.07}
        enableDamping
      />
    </Canvas>
  );
}
