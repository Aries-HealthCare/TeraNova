"use client";

import { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

interface NormalizedGlbProps {
  url: string;
  targetSize?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  envMapIntensity?: number;
  metalnessBoost?: number;
  roughnessScale?: number;
}

/**
 * Loads a production WebP-textured GLB model, centers its bounding box at origin,
 * normalizes its largest dimension to `targetSize`, and enhances PBR env reflections.
 */
export function NormalizedGlb({
  url,
  targetSize = 2.6,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  envMapIntensity = 1.65,
  metalnessBoost = 0,
  roughnessScale = 1,
}: NormalizedGlbProps) {
  const { scene } = useGLTF(url);

  const normalized = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        if (mesh.material) {
          const mats = Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material];
          const clonedMats = mats.map((m) => {
            const c = m.clone();
            if (
              c instanceof THREE.MeshStandardMaterial ||
              c instanceof THREE.MeshPhysicalMaterial
            ) {
              c.envMapIntensity = envMapIntensity;
              if (metalnessBoost !== 0) {
                c.metalness = THREE.MathUtils.clamp(
                  c.metalness + metalnessBoost,
                  0,
                  1
                );
              }
              if (roughnessScale !== 1) {
                c.roughness = THREE.MathUtils.clamp(
                  c.roughness * roughnessScale,
                  0.05,
                  1
                );
              }
              c.needsUpdate = true;
            }
            return c;
          });
          mesh.material = Array.isArray(mesh.material)
            ? clonedMats
            : clonedMats[0];
        }
      }
    });

    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = targetSize / maxDim;

    return { clone, scale, center };
  }, [scene, targetSize, envMapIntensity, metalnessBoost, roughnessScale]);

  useEffect(() => {
    return () => {
      normalized.clone.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
    };
  }, [normalized]);

  return (
    <group position={position} rotation={rotation}>
      <group scale={normalized.scale}>
        <primitive
          object={normalized.clone}
          position={[
            -normalized.center.x,
            -normalized.center.y,
            -normalized.center.z,
          ]}
        />
      </group>
    </group>
  );
}
