"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { NormalizedGlb } from "@/components/three/NormalizedGlb";
import { chapterProgress } from "@/lib/three/cinematic-engine";
import { createResponsiveDeviceTexture } from "@/lib/three/device-screen-textures";

const PODIUM_URL = "/models/circular-podium.glb";

/**
 * Coherent 3D Destination Environment beyond the Portal Gateway:
 * Hidden while the mechanical iris is closed (0.00–0.24), becoming gradually
 * visible through the retracting opening at 0.26–0.45, then framing a complete
 * digital engineering sanctuary (architectural corridor ribs, grounded circular
 * podium, opening hinged laptop, tablet & smartphone with crisp concept screens).
 */
export function PortalDestinationScene({
  scrollProgressRef,
  portalCenterX,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  portalCenterX: number;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const laptopLidRef = useRef<THREE.Group>(null);

  const textures = useMemo(() => {
    const laptop = createResponsiveDeviceTexture(
      {
        projectName: "MotionPeak Studio",
        headline: "Precision Recovery Architecture",
        subheadline: "Interactive biomechanical booking & real-time 3D platform",
        accentColor: "#00D9FF",
        imageUrl: "/images/portfolio/motionpeak-physiotherapy.jpg",
        industry: "Healthcare",
      },
      "desktop"
    );
    const tablet = createResponsiveDeviceTexture(
      {
        projectName: "Ivory Dental",
        headline: "Restorative Care Experience",
        subheadline: "Bespoke patient portal & conversion architecture",
        accentColor: "#FFD36A",
        imageUrl: "/images/portfolio/ivory-dental-studio.jpg",
        industry: "Dental Clinics",
      },
      "tablet"
    );
    const mobile = createResponsiveDeviceTexture(
      {
        projectName: "Aurelia Interiors",
        headline: "Sculpted Luxury Living",
        subheadline: "Mobile-first gallery & architectural inquiry engine",
        accentColor: "#8758F5",
        imageUrl: "/images/portfolio/aurelia-interiors.jpg",
        industry: "Interior Design",
      },
      "mobile"
    );
    return { laptop, tablet, mobile };
  }, []);

  useEffect(() => {
    return () => {
      textures.laptop.dispose();
      textures.tablet.dispose();
      textures.mobile.dispose();
    };
  }, [textures]);

  useFrame(() => {
    const p = scrollProgressRef.current;

    // Reveal destination only once iris begins opening (~0.26) so zero z-fighting/pokethrough occurs while sealed
    const reveal = chapterProgress(p, 0.25, 0.56);
    if (rootRef.current) {
      rootRef.current.visible = reveal > 0.01;
      rootRef.current.scale.setScalar(THREE.MathUtils.lerp(0.65, 1.0, reveal));
      rootRef.current.position.y = THREE.MathUtils.lerp(-1.12, -0.78, reveal);
    }

    // Laptop lid stays closed inside sanctuary until destination reveal (~0.70 -> 0.96)
    if (laptopLidRef.current) {
      laptopLidRef.current.rotation.x = THREE.MathUtils.lerp(
        Math.PI * 0.44,
        -0.24,
        chapterProgress(p, 0.68, 0.96)
      );
    }
  });

  return (
    <group ref={rootRef} position={[portalCenterX, -0.78, -6.55]}>
      {/* Grounded Architectural Obsidian Floor Platform extending through the corridor */}
      <mesh position={[0, -0.46, 0.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[3.6, 64]} />
        <meshStandardMaterial color="#04060d" metalness={0.55} roughness={0.45} />
      </mesh>
      <mesh position={[0, -0.45, 0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.15, 2.22, 64]} />
        <meshBasicMaterial color="#d4af37" transparent opacity={0.45} />
      </mesh>

      {/* Architectural Sanctuary Portal Corridor Ribs framing the Destination World */}
      {[-1.5, -0.1, 1.5].map((zOff, i) => (
        <group key={i} position={[0, 0.55, zOff]}>
          <mesh position={[-2.15, 0, 0]}>
            <boxGeometry args={[0.14, 2.4, 0.18]} />
            <meshStandardMaterial color="#101a32" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[2.15, 0, 0]}>
            <boxGeometry args={[0.14, 2.4, 0.18]} />
            <meshStandardMaterial color="#101a32" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 1.24, 0]}>
            <boxGeometry args={[4.44, 0.12, 0.18]} />
            <meshStandardMaterial color="#d4af37" metalness={0.92} roughness={0.18} />
          </mesh>
        </group>
      ))}

      {/* Real Grounded PBR Circular Podium */}
      <NormalizedGlb
        url={PODIUM_URL}
        targetSize={3.25}
        position={[0, -0.26, 0]}
        materialPolicy="preserveOriginal"
        envMapIntensity={1.65}
      />

      {/* Flagship Brushed-Titanium Hinged Laptop */}
      <group position={[0, 0.08, 0.05]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.18, 0.04, 0.78]} />
          <meshStandardMaterial color="#cfd6e3" metalness={0.88} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.022, -0.07]}>
          <boxGeometry args={[1.0, 0.008, 0.36]} />
          <meshStandardMaterial color="#090d16" metalness={0.25} roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.022, 0.22]}>
          <boxGeometry args={[0.36, 0.006, 0.2]} />
          <meshStandardMaterial color="#96a3b8" metalness={0.55} roughness={0.26} />
        </mesh>
        {/* Correctly Pivoted Rear Hinge */}
        <group ref={laptopLidRef} position={[0, 0.024, -0.38]} rotation={[Math.PI * 0.44, 0, 0]}>
          <mesh position={[0, 0.38, 0]} castShadow>
            <boxGeometry args={[1.18, 0.76, 0.026]} />
            <meshStandardMaterial color="#dce2ee" metalness={0.9} roughness={0.16} />
          </mesh>
          <mesh position={[0, 0.38, 0.015]}>
            <planeGeometry args={[1.1, 0.69]} />
            <meshBasicMaterial map={textures.laptop} toneMapped={false} />
          </mesh>
        </group>
      </group>

      {/* Responsive Gold-Bezel Tablet */}
      <group position={[-1.02, 0.42, 0.26]} rotation={[0.06, 0.42, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.56, 0.74, 0.028]} />
          <meshStandardMaterial color="#d4af37" metalness={0.9} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0, 0.016]}>
          <planeGeometry args={[0.51, 0.68]} />
          <meshBasicMaterial map={textures.tablet} toneMapped={false} />
        </mesh>
      </group>

      {/* Flagship Titanium Smartphone */}
      <group position={[0.98, 0.38, 0.3]} rotation={[-0.04, -0.44, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.3, 0.62, 0.028]} />
          <meshStandardMaterial color="#182238" metalness={0.86} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0, 0.016]}>
          <planeGeometry args={[0.27, 0.57]} />
          <meshBasicMaterial map={textures.mobile} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
