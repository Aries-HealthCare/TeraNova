"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { globalMarkets } from "@/data/site-content";

const GLOBE_RADIUS = 1.92;

function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

const ARC_CONNECTIONS: Array<[string, string]> = [
  ["india", "uae"],
  ["india", "singapore"],
  ["india", "uk"],
  ["india", "australia"],
  ["uae", "uk"],
  ["uk", "usa"],
  ["uk", "canada"],
  ["usa", "canada"],
  ["singapore", "australia"],
  ["usa", "singapore"],
];

function GlobeAssembly({
  activeMarketId,
  onSelectMarket,
}: {
  activeMarketId: string;
  onSelectMarket: (id: string) => void;
}) {
  const globeGroupRef = useRef<THREE.Group>(null);

  const marketPositions = useMemo(() => {
    const map = new Map<string, THREE.Vector3>();
    for (const market of globalMarkets) {
      map.set(market.id, latLngToVector3(market.lat, market.lng, GLOBE_RADIUS + 0.03));
    }
    return map;
  }, []);

  // Fibonacci lattice surface dots for a sleek architectural globe look
  const surfaceDotsGeometry = useMemo(() => {
    const count = 900;
    const positions = new Float32Array(count * 3);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < count; i++) {
      const y = 1 - (i / (count - 1)) * 2;
      const radiusAtY = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      const x = Math.cos(theta) * radiusAtY;
      const z = Math.sin(theta) * radiusAtY;
      positions[i * 3] = x * (GLOBE_RADIUS + 0.008);
      positions[i * 3 + 1] = y * (GLOBE_RADIUS + 0.008);
      positions[i * 3 + 2] = z * (GLOBE_RADIUS + 0.008);
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geom;
  }, []);

  // Luminous curved geodesic arcs between target markets
  const arcCurves = useMemo(() => {
    return ARC_CONNECTIONS.map(([fromId, toId]) => {
      const start = marketPositions.get(fromId);
      const end = marketPositions.get(toId);
      if (!start || !end) return null;

      const mid = start.clone().add(end).multiplyScalar(0.5);
      const distance = start.distanceTo(end);
      mid.normalize().multiplyScalar(GLOBE_RADIUS + 0.24 + distance * 0.17);

      const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
      const geom = new THREE.TubeGeometry(curve, 44, 0.009, 6, false);
      return {
        key: `${fromId}-${toId}`,
        fromId,
        toId,
        geometry: geom,
      };
    }).filter((item): item is NonNullable<typeof item> => item !== null);
  }, [marketPositions]);

  useFrame((_, delta) => {
    if (globeGroupRef.current) {
      globeGroupRef.current.rotation.y += Math.min(delta, 0.05) * 0.14;
    }
  });

  return (
    <group ref={globeGroupRef} rotation={[0.22, -1.35, 0.08]}>
      {/* Deep obsidian globe core */}
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS, 48, 48]} />
        <meshPhysicalMaterial
          color="#071024"
          metalness={0.78}
          roughness={0.34}
          clearcoat={0.6}
          emissive="#0C1B3D"
          emissiveIntensity={0.45}
        />
      </mesh>

      {/* Latitude/longitude structural wireframe shell */}
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS + 0.004, 24, 18]} />
        <meshBasicMaterial
          color="#3478F6"
          wireframe
          transparent
          opacity={0.14}
        />
      </mesh>

      {/* Atmospheric rim halo */}
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS + 0.09, 36, 36]} />
        <meshBasicMaterial
          color="#3478F6"
          transparent
          opacity={0.07}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Surface coordinate dots */}
      <points geometry={surfaceDotsGeometry}>
        <pointsMaterial
          color="#A4AEC4"
          size={0.028}
          transparent
          opacity={0.55}
          sizeAttenuation
        />
      </points>

      {/* Luminous connection arcs */}
      {arcCurves.map((arc) => {
        const isHighlighted =
          arc.fromId === activeMarketId || arc.toId === activeMarketId;
        return (
          <mesh key={arc.key} geometry={arc.geometry}>
            <meshBasicMaterial
              color={isHighlighted ? "#00D9FF" : "#7957FF"}
              transparent
              opacity={isHighlighted ? 0.92 : 0.36}
            />
          </mesh>
        );
      })}

      {/* Target market beacon nodes */}
      {globalMarkets.map((market) => {
        const pos = marketPositions.get(market.id);
        if (!pos) return null;
        const isSelected = market.id === activeMarketId;

        return (
          <group key={market.id} position={pos}>
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                onSelectMarket(market.id);
              }}
            >
              <sphereGeometry args={[isSelected ? 0.072 : 0.048, 16, 16]} />
              <meshBasicMaterial color={isSelected ? "#00D9FF" : "#F5F7FF"} />
            </mesh>
            <mesh>
              <sphereGeometry args={[isSelected ? 0.145 : 0.09, 16, 16]} />
              <meshBasicMaterial
                color={isSelected ? "#00D9FF" : "#3478F6"}
                transparent
                opacity={isSelected ? 0.35 : 0.22}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export default function GlobalCoverageGlobeCanvas({
  isVisible,
  activeMarketId,
  onSelectMarket,
}: {
  isVisible: boolean;
  activeMarketId: string;
  onSelectMarket: (id: string) => void;
}) {
  return (
    <Canvas
      frameloop={isVisible ? "always" : "never"}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.2, 5.1], fov: 44 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <ambientLight intensity={0.45} />
      <pointLight position={[5, 4, 5]} intensity={26} color="#3478F6" />
      <pointLight position={[-5, -3, 4]} intensity={20} color="#7957FF" />
      <pointLight position={[0, 4, -5]} intensity={14} color="#00D9FF" />

      <GlobeAssembly
        activeMarketId={activeMarketId}
        onSelectMarket={onSelectMarket}
      />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        rotateSpeed={0.55}
        enableDamping
        dampingFactor={0.08}
      />
    </Canvas>
  );
}
