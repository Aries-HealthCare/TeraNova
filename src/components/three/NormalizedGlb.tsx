"use client";

import { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { clone as cloneSkinnedScene } from "three/examples/jsm/utils/SkeletonUtils.js";
import {
  applyMaterialPolicyToMesh,
  type MaterialPolicyName,
} from "@/lib/three/material-policies";

interface NormalizedGlbProps {
  url: string;
  targetSize?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  materialPolicy?: MaterialPolicyName | Record<string, MaterialPolicyName>;
  envMapIntensity?: number;
  rigged?: boolean;
  alignBottom?: boolean;
  castShadow?: boolean;
  receiveShadow?: boolean;
}

/**
 * Loads a cached GLTF/GLB asset, clones the scene graph safely (using SkeletonUtils
 * when rigged=true), normalizes its largest bounding-box dimension to `targetSize`,
 * and applies explicit PBR Material Policies per material role.
 *
 * Resource ownership: only cloned Material instances are disposed on unmount;
 * cached BufferGeometry and Texture resources owned by `useGLTF` are never disposed.
 */
export function NormalizedGlb({
  url,
  targetSize = 2.6,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  materialPolicy = "preserveOriginal",
  envMapIntensity,
  rigged = false,
  alignBottom = false,
  castShadow = true,
  receiveShadow = true,
}: NormalizedGlbProps) {
  const { scene } = useGLTF(url);

  const normalized = useMemo(() => {
    const clonedScene = rigged ? cloneSkinnedScene(scene) : scene.clone(true);
    const clonedMaterials: THREE.Material[] = [];

    clonedScene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = castShadow;
        mesh.receiveShadow = receiveShadow;
        const owned = applyMaterialPolicyToMesh(
          mesh,
          materialPolicy,
          envMapIntensity
        );
        clonedMaterials.push(...owned);
      }
    });

    const box = new THREE.Box3().setFromObject(clonedScene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const scale = targetSize / maxDim;

    return {
      clone: clonedScene,
      scale,
      offsetX: -center.x,
      offsetY: alignBottom ? -box.min.y : -center.y,
      offsetZ: -center.z,
      clonedMaterials,
    };
  }, [
    scene,
    rigged,
    castShadow,
    receiveShadow,
    materialPolicy,
    envMapIntensity,
    targetSize,
    alignBottom,
  ]);

  useEffect(() => {
    return () => {
      // Only dispose per-instance cloned materials; never dispose shared cached textures/geometries.
      for (const mat of normalized.clonedMaterials) {
        mat.dispose();
      }
    };
  }, [normalized]);

  return (
    <group position={position} rotation={rotation}>
      <group scale={normalized.scale}>
        <primitive
          object={normalized.clone}
          position={[normalized.offsetX, normalized.offsetY, normalized.offsetZ]}
        />
      </group>
    </group>
  );
}
