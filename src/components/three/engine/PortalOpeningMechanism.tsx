"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { chapterProgress } from "@/lib/three/cinematic-engine";

const BLADE_COUNT = 8;

/**
 * Independent Multi-Part Mechanical Iris Aperture seated precisely inside `/models/portal-gateway.glb`.
 * - 0.00–0.10 (Arrival): 8 interlocking titanium/gold blades closed tightly + center hexagonal seal lock.
 * - 0.10–0.25 (Energy Activation): Counter-rotating mechanical locking rings & recessed golden channel glow.
 * - 0.25–0.40 (Mechanical Opening): Blades pivot & retract cleanly into the outer archway ring,
 *   opening an unobstructed > 1.0m central aperture well ahead of camera approach/traversal (0.40–0.75).
 * - Reverses smoothly and symmetrically back to closed at 0.00.
 */
export function PortalOpeningMechanism({
  scrollProgressRef,
  position = [0, 0.22, 0.04],
  apertureRadius = 1.02,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  position?: [number, number, number];
  apertureRadius?: number;
}) {
  const outerLockRingRef = useRef<THREE.Mesh>(null);
  const innerLockRingRef = useRef<THREE.Mesh>(null);
  const goldChannelRingRef = useRef<THREE.Mesh>(null);
  const centerSealRef = useRef<THREE.Group>(null);
  const bladePivotsRef = useRef<(THREE.Group | null)[]>([]);
  const bladeMeshesRef = useRef<(THREE.Group | null)[]>([]);

  const bladeAngles = useMemo(
    () => Array.from({ length: BLADE_COUNT }, (_, i) => (i * Math.PI * 2) / BLADE_COUNT),
    []
  );

  // Sculpted trapezoidal/wedge metallic iris leaf shape with bevels
  const bladeGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.04, 0.0);
    shape.lineTo(0.46, 0.0);
    shape.lineTo(0.58, 0.44);
    shape.lineTo(0.18, 0.72);
    shape.lineTo(-0.18, 0.34);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.045,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    geo.translate(0, 0, -0.022);
    return geo;
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = scrollProgressRef.current;

    // Normalized phase channels
    const activation = chapterProgress(p, 0.1, 0.26);
    const retract = chapterProgress(p, 0.24, 0.38);
    const vanishIntoHousing = 1 - chapterProgress(p, 0.34, 0.4);

    // 1. Counter-rotating mechanical locking rings during Energy Activation (0.10 -> 0.40)
    if (outerLockRingRef.current) {
      outerLockRingRef.current.rotation.z = activation * 0.65 + retract * 0.45;
    }
    if (innerLockRingRef.current) {
      innerLockRingRef.current.rotation.z = -(activation * 0.85 + retract * 0.55);
    }

    // 2. Recessed golden illumination channel intensifies cleanly on activation
    if (goldChannelRingRef.current) {
      const mat = goldChannelRingRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = THREE.MathUtils.lerp(
        mat.emissiveIntensity,
        0.18 + activation * 2.35 - chapterProgress(p, 0.6, 0.75) * 1.4,
        1 - Math.exp(-8 * dt)
      );
    }

    // 3. Center hexagonal lock seal spins & parts open smoothly before blade retraction
    if (centerSealRef.current) {
      centerSealRef.current.rotation.z = activation * Math.PI * 0.5 + retract * Math.PI * 0.5;
      const sealScale = Math.max(0.001, 1 - chapterProgress(p, 0.22, 0.33));
      centerSealRef.current.scale.setScalar(sealScale);
      centerSealRef.current.visible = sealScale > 0.02;
    }

    // 4. 8 Radial interlocking iris blades pivot & retract cleanly past apertureRadius
    const radialOffset = THREE.MathUtils.lerp(0.0, apertureRadius * 0.72, retract);
    const bladeSwing = THREE.MathUtils.lerp(0.0, 0.56, retract);

    for (let i = 0; i < BLADE_COUNT; i++) {
      const pivot = bladePivotsRef.current[i];
      const leaf = bladeMeshesRef.current[i];
      if (!pivot || !leaf) continue;

      pivot.rotation.z = bladeAngles[i] + bladeSwing;
      leaf.position.set(radialOffset, 0.04, (i % 2 === 0 ? 0.012 : -0.012));
      leaf.rotation.z = retract * 0.38;
      leaf.scale.setScalar(Math.max(0.001, vanishIntoHousing));
      pivot.visible = vanishIntoHousing > 0.02;
    }
  });

  return (
    <group position={position}>
      {/* Fixed Inner Housing Collars */}
      <mesh ref={outerLockRingRef}>
        <torusGeometry args={[apertureRadius * 1.03, 0.036, 16, 64]} />
        <meshStandardMaterial color="#b9c3d4" metalness={0.88} roughness={0.22} />
      </mesh>

      <mesh ref={innerLockRingRef}>
        <torusGeometry args={[apertureRadius * 0.96, 0.028, 16, 64]} />
        <meshStandardMaterial color="#d4af37" metalness={0.94} roughness={0.18} />
      </mesh>

      {/* Recessed Golden Energy Activation Channel */}
      <mesh ref={goldChannelRingRef} position={[0, 0, -0.015]}>
        <torusGeometry args={[apertureRadius * 0.99, 0.016, 12, 64]} />
        <meshStandardMaterial
          color="#ffd36a"
          emissive="#ffb830"
          emissiveIntensity={0.2}
          roughness={0.2}
          metalness={0.7}
        />
      </mesh>

      {/* 8 Retractable Brushed-Titanium & Gold Iris Leaves */}
      {bladeAngles.map((_, i) => (
        <group
          key={i}
          ref={(el) => {
            bladePivotsRef.current[i] = el;
          }}
        >
          <group
            ref={(el) => {
              bladeMeshesRef.current[i] = el;
            }}
          >
            <mesh geometry={bladeGeometry} castShadow receiveShadow>
              <meshStandardMaterial
                color={i % 2 === 0 ? "#162038" : "#24304d"}
                metalness={0.86}
                roughness={0.24}
              />
            </mesh>
            {/* Gold machined blade edge accent */}
            <mesh position={[0.24, 0.16, 0.034]} rotation={[0, 0, 0.42]}>
              <boxGeometry args={[0.42, 0.03, 0.014]} />
              <meshStandardMaterial color="#d4af37" metalness={0.94} roughness={0.16} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Central Lock Cap sealing aperture at Arrival (0.00–0.10) */}
      <group ref={centerSealRef} position={[0, 0, 0.05]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.28, 0.32, 0.07, 6]} />
          <meshStandardMaterial color="#d4af37" metalness={0.94} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0, 0.042]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.02, 6]} />
          <meshStandardMaterial
            color="#0b1326"
            emissive="#ffd36a"
            emissiveIntensity={0.85}
            metalness={0.7}
            roughness={0.2}
          />
        </mesh>
      </group>
    </group>
  );
}
