import * as THREE from "three";

export type MaterialPolicyName =
  | "preserveOriginal"
  | "gold"
  | "titanium"
  | "chrome"
  | "ceramic"
  | "opticalGlass"
  | "plastic"
  | "leather"
  | "emissive"
  | "electronics";

export interface MaterialPolicyConfig {
  mode: "physical" | "standard-preserve";
  metalness?: number;
  metalnessFloor?: number;
  roughness?: number;
  roughnessScale?: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  transmission?: number;
  thickness?: number;
  ior?: number;
  opacity?: number;
  transparent?: boolean;
  envMapIntensity: number;
  emissiveIntensity?: number;
}

export const MATERIAL_POLICIES: Record<MaterialPolicyName, MaterialPolicyConfig> = {
  preserveOriginal: {
    mode: "standard-preserve",
    envMapIntensity: 1.45,
  },
  gold: {
    mode: "standard-preserve",
    metalness: 0.92,
    roughnessScale: 0.82,
    clearcoat: 0.35,
    envMapIntensity: 1.9,
  },
  titanium: {
    mode: "standard-preserve",
    metalness: 0.84,
    roughnessScale: 0.88,
    clearcoat: 0.2,
    envMapIntensity: 1.7,
  },
  chrome: {
    mode: "standard-preserve",
    metalness: 0.96,
    roughness: 0.12,
    clearcoat: 0.5,
    envMapIntensity: 2.15,
  },
  ceramic: {
    mode: "physical",
    metalness: 0.06,
    roughness: 0.24,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.35,
  },
  opticalGlass: {
    mode: "physical",
    metalness: 0.16,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    transparent: true,
    opacity: 0.56,
    envMapIntensity: 2.5,
  },
  plastic: {
    mode: "standard-preserve",
    metalness: 0.04,
    roughness: 0.42,
    envMapIntensity: 1.0,
  },
  leather: {
    mode: "standard-preserve",
    metalness: 0.02,
    roughness: 0.72,
    envMapIntensity: 0.75,
  },
  electronics: {
    mode: "standard-preserve",
    metalness: 0.45,
    roughness: 0.32,
    envMapIntensity: 1.3,
  },
  emissive: {
    mode: "standard-preserve",
    envMapIntensity: 1.25,
    emissiveIntensity: 1.5,
  },
};

function resolvePolicyForMaterial(
  matName: string,
  meshName: string,
  policy: MaterialPolicyName | Record<string, MaterialPolicyName>
): MaterialPolicyName {
  if (typeof policy === "string") return policy;
  if (policy[matName]) return policy[matName];
  if (policy[meshName]) return policy[meshName];
  const lowerMat = matName.toLowerCase();
  const lowerMesh = meshName.toLowerCase();
  for (const [key, val] of Object.entries(policy)) {
    const k = key.toLowerCase();
    if (lowerMat.includes(k) || lowerMesh.includes(k)) {
      return val;
    }
  }
  return policy.default ?? "preserveOriginal";
}

/**
 * Clones materials cleanly (leaving shared GLTF geometries & textures untouched)
 * and applies explicit physical material policies per material/mesh role.
 * Returns the newly cloned materials so the owner component can dispose ONLY its clones.
 */
export function applyMaterialPolicyToMesh(
  mesh: THREE.Mesh,
  policy: MaterialPolicyName | Record<string, MaterialPolicyName>,
  envMapIntensityOverride?: number
): THREE.Material[] {
  if (!mesh.material) return [];

  const sourceMats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  const clonedList: THREE.Material[] = [];

  const updatedMats = sourceMats.map((srcMat) => {
    const resolvedName = resolvePolicyForMaterial(
      srcMat.name || "",
      mesh.name || "",
      policy
    );
    const cfg = MATERIAL_POLICIES[resolvedName];

    let nextMat: THREE.Material;
    if (
      cfg.mode === "physical" &&
      !(srcMat instanceof THREE.MeshPhysicalMaterial) &&
      srcMat instanceof THREE.MeshStandardMaterial
    ) {
      const phys = new THREE.MeshPhysicalMaterial();
      THREE.MeshStandardMaterial.prototype.copy.call(phys, srcMat);
      phys.name = srcMat.name;
      nextMat = phys;
    } else {
      nextMat = srcMat.clone();
    }

    if (
      nextMat instanceof THREE.MeshStandardMaterial ||
      nextMat instanceof THREE.MeshPhysicalMaterial
    ) {
      nextMat.envMapIntensity =
        envMapIntensityOverride ?? cfg.envMapIntensity;

      if (resolvedName !== "preserveOriginal") {
        if (typeof cfg.metalness === "number") {
          nextMat.metalness = cfg.metalness;
        }
        if (typeof cfg.roughness === "number") {
          nextMat.roughness = cfg.roughness;
        } else if (typeof cfg.roughnessScale === "number") {
          nextMat.roughness = THREE.MathUtils.clamp(
            nextMat.roughness * cfg.roughnessScale,
            0.05,
            1.0
          );
        }
        if (typeof cfg.emissiveIntensity === "number") {
          nextMat.emissiveIntensity = cfg.emissiveIntensity;
        }
        if (typeof cfg.transparent === "boolean") {
          nextMat.transparent = cfg.transparent;
        }
        if (typeof cfg.opacity === "number") {
          nextMat.opacity = cfg.opacity;
        }
      }

      if (nextMat instanceof THREE.MeshPhysicalMaterial) {
        if (typeof cfg.clearcoat === "number") nextMat.clearcoat = cfg.clearcoat;
        if (typeof cfg.clearcoatRoughness === "number") {
          nextMat.clearcoatRoughness = cfg.clearcoatRoughness;
        }
        if (typeof cfg.transmission === "number") {
          nextMat.transmission = cfg.transmission;
        }
        if (typeof cfg.thickness === "number") {
          nextMat.thickness = cfg.thickness;
        }
        if (typeof cfg.ior === "number") {
          nextMat.ior = cfg.ior;
        }
      }

      nextMat.needsUpdate = true;
    }

    clonedList.push(nextMat);
    return nextMat;
  });

  mesh.material = Array.isArray(mesh.material) ? updatedMats : updatedMats[0];
  return clonedList;
}
