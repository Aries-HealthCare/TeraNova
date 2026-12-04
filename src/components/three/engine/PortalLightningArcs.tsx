"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { chapterProgress } from "@/lib/three/cinematic-engine";

const SEGMENTS = 18;
const VERTS_PER_BOLT = (SEGMENTS + 1) * 2;
const INDICES_PER_BOLT = SEGMENTS * 6;
const RING_BOLT_COUNT = 14; // 8 primary radial + 6 forked sub-branches
const WORMHOLE_BOLT_COUNT = 8; // Deep wormhole perimeter lightning tendrils
const TOTAL_BOLTS = RING_BOLT_COUNT + WORMHOLE_BOLT_COUNT;

const RIBBON_VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const HALO_FRAG = `
uniform vec3 uColor;
uniform float uOpacity;
varying vec2 vUv;

void main() {
  float d = (vUv.y - 0.5) * 3.8;
  float glow = exp(-(d * d));
  float endTaper = smoothstep(0.0, 0.08, vUv.x) * (1.0 - smoothstep(0.90, 1.0, vUv.x));
  gl_FragColor = vec4(uColor, glow * endTaper * uOpacity);
}
`;

const CORE_FRAG = `
uniform vec3 uColor;
uniform float uOpacity;
varying vec2 vUv;

void main() {
  float d = (vUv.y - 0.5) * 6.0;
  float core = exp(-(d * d));
  float endTaper = smoothstep(0.0, 0.05, vUv.x) * (1.0 - smoothstep(0.92, 1.0, vUv.x));
  gl_FragColor = vec4(mix(uColor, vec3(1.0), 0.72), core * endTaper * uOpacity);
}
`;

interface BoltDef {
  isGold: boolean;
  isWormhole: boolean;
  isBranch: boolean;
  angle: number;
  startVec: THREE.Vector3;
  endVec: THREE.Vector3;
  jitterAmp: number;
}

function buildStaticBuffers() {
  const positions = new Float32Array(VERTS_PER_BOLT * 3);
  const uvs = new Float32Array(VERTS_PER_BOLT * 2);
  const indices = new Uint16Array(INDICES_PER_BOLT);

  for (let i = 0; i <= SEGMENTS; i++) {
    const u = i / SEGMENTS;
    uvs[i * 4 + 0] = u;
    uvs[i * 4 + 1] = 0;
    uvs[i * 4 + 2] = u;
    uvs[i * 4 + 3] = 1;
  }
  for (let i = 0; i < SEGMENTS; i++) {
    const base = i * 2;
    const o = i * 6;
    indices[o + 0] = base;
    indices[o + 1] = base + 1;
    indices[o + 2] = base + 2;
    indices[o + 3] = base + 1;
    indices[o + 4] = base + 3;
    indices[o + 5] = base + 2;
  }
  return { positions, uvs, indices };
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Zero-GC Preallocated Billboarded Quad-Strip Ribbon Lightning System.
 * Never uses THREE.Line (1px clamped on macOS/ANGLE); updates vertices and uniforms via
 * declarative Three.js mesh refs with dual additive core + Gaussian halo layers.
 */
export function PortalLightningArcs({
  scrollProgressRef,
  portalCenter = [0.38, -0.14, 0.0],
  apertureRadius = 1.02,
  reducedMotion = false,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  portalCenter?: readonly [number, number, number];
  apertureRadius?: number;
  reducedMotion?: boolean;
}) {
  const { camera } = useThree();

  const tmpPt = useMemo(() => new THREE.Vector3(), []);
  const tmpPrev = useMemo(() => new THREE.Vector3(), []);
  const tmpNext = useMemo(() => new THREE.Vector3(), []);
  const tmpTan = useMemo(() => new THREE.Vector3(), []);
  const tmpView = useMemo(() => new THREE.Vector3(), []);
  const tmpSide = useMemo(() => new THREE.Vector3(), []);
  const tmpUp = useMemo(() => new THREE.Vector3(), []);
  const spinePts = useMemo(
    () => Array.from({ length: SEGMENTS + 1 }, () => new THREE.Vector3()),
    []
  );

  const boltDefs = useMemo<BoltDef[]>(() => {
    const defs: BoltDef[] = [];
    for (let i = 0; i < RING_BOLT_COUNT; i++) {
      const isBranch = i >= 8;
      const baseIdx = isBranch ? i - 8 : i;
      const angle = (baseIdx * Math.PI * 2) / 8 + (isBranch ? 0.24 : 0.0);
      const isGold = isBranch ? baseIdx % 2 === 0 : i % 3 === 1;
      const startVec = new THREE.Vector3(
        Math.cos(angle) * apertureRadius,
        Math.sin(angle) * apertureRadius,
        0.05
      );
      const endR = isBranch ? 0.36 : 0.14;
      const endAngle = angle + (isBranch ? -0.35 : 0.15);
      const endVec = new THREE.Vector3(
        Math.cos(endAngle) * endR,
        Math.sin(endAngle) * endR,
        -0.16
      );
      defs.push({
        isGold,
        isWormhole: false,
        isBranch,
        angle,
        startVec,
        endVec,
        jitterAmp: isBranch ? 0.14 : 0.18,
      });
    }

    for (let i = 0; i < WORMHOLE_BOLT_COUNT; i++) {
      const angle = (i * Math.PI * 2) / WORMHOLE_BOLT_COUNT + 0.18;
      const isGold = i % 3 === 0 || i === 5;
      const rStart = 2.6 + (i % 2) * 0.45;
      const startVec = new THREE.Vector3(
        Math.cos(angle) * rStart,
        Math.sin(angle) * rStart,
        -0.4 - (i % 3) * 0.55
      );
      const endVec = new THREE.Vector3(
        Math.cos(angle + 0.22) * 0.28,
        Math.sin(angle + 0.22) * 0.28,
        -11.2
      );
      defs.push({
        isGold,
        isWormhole: true,
        isBranch: false,
        angle,
        startVec,
        endVec,
        jitterAmp: 0.42,
      });
    }

    return defs;
  }, [apertureRadius]);

  const boltConfigs = useMemo(
    () =>
      boltDefs.map((def) => {
        const col = new THREE.Color(def.isGold ? "#ffba38" : "#3cd8ff");
        return {
          coreBuf: buildStaticBuffers(),
          haloBuf: buildStaticBuffers(),
          haloUniforms: {
            uColor: { value: col },
            uOpacity: { value: 0 },
          },
          coreUniforms: {
            uColor: { value: col },
            uOpacity: { value: 0 },
          },
        };
      }),
    [boltDefs]
  );

  const haloMeshesRef = useRef<(THREE.Mesh | null)[]>([]);
  const coreMeshesRef = useRef<(THREE.Mesh | null)[]>([]);

  useFrame((state) => {
    const p = scrollProgressRef.current;
    const t = state.clock.getElapsedTime();
    const step = reducedMotion ? 1 : Math.floor(t / 0.055);

    const ringReach = THREE.MathUtils.lerp(0.28, 1.0, chapterProgress(p, 0.05, 0.24));
    const ringFadeOut = 1 - chapterProgress(p, 0.52, 0.64);
    const ringStrength =
      chapterProgress(p, 0.04, 0.2) * 1.05 * ringFadeOut * (reducedMotion ? 0.6 : 1.0);

    const wormholeRamp =
      chapterProgress(p, 0.42, 0.64) * (1 - chapterProgress(p, 0.86, 0.96));
    const wormholeStrength = wormholeRamp * (reducedMotion ? 0.55 : 1.0);

    const cx = portalCenter[0];
    const cy = portalCenter[1];
    const cz = portalCenter[2];

    for (let b = 0; b < TOTAL_BOLTS; b++) {
      const def = boltDefs[b];
      const haloMesh = haloMeshesRef.current[b];
      const coreMesh = coreMeshesRef.current[b];
      if (!haloMesh || !coreMesh) continue;

      const haloMat = haloMesh.material as THREE.ShaderMaterial;
      const coreMat = coreMesh.material as THREE.ShaderMaterial;

      const flicker = reducedMotion
        ? 0.85
        : 0.55 + 0.45 * seededRand(step * 17.3 + b * 5.7);
      const branchScale = def.isBranch ? chapterProgress(p, 0.1, 0.28) : 1.0;
      const strength = def.isWormhole
        ? wormholeStrength * flicker
        : ringStrength * branchScale * flicker;

      haloMat.uniforms.uOpacity.value = Math.min(1.0, strength * 0.92);
      coreMat.uniforms.uOpacity.value = Math.min(1.0, strength * 1.15);

      const visible = strength >= 0.015;
      haloMesh.visible = visible;
      coreMesh.visible = visible;
      if (!visible) continue;

      const reach = def.isWormhole ? 1.0 : ringReach;

      tmpTan.subVectors(def.endVec, def.startVec).normalize();
      tmpUp.set(0, 0, 1);
      if (Math.abs(tmpTan.z) > 0.9) tmpUp.set(0, 1, 0);
      tmpSide.crossVectors(tmpTan, tmpUp).normalize();
      tmpUp.crossVectors(tmpSide, tmpTan).normalize();

      for (let i = 0; i <= SEGMENTS; i++) {
        const u = i / SEGMENTS;
        const tSeg = u * reach;
        const envelope = Math.sin(u * Math.PI);
        const n1 = seededRand(step * 31.1 + b * 43.7 + i * 3.1) * 2 - 1;
        const n2 = seededRand(step * 19.7 + b * 61.3 + i * 7.9) * 2 - 1;
        const disp = def.jitterAmp * envelope;

        tmpPt.lerpVectors(def.startVec, def.endVec, tSeg);
        tmpPt.addScaledVector(tmpSide, n1 * disp);
        tmpPt.addScaledVector(tmpUp, n2 * disp * 0.45);
        spinePts[i].copy(tmpPt);
      }

      const corePos = coreMesh.geometry.getAttribute("position") as THREE.BufferAttribute;
      const haloPos = haloMesh.geometry.getAttribute("position") as THREE.BufferAttribute;
      const halfCore = def.isWormhole ? 0.018 : 0.012;
      const halfHalo = def.isWormhole ? 0.088 : 0.056;

      for (let i = 0; i <= SEGMENTS; i++) {
        const pt = spinePts[i];
        tmpPrev.copy(i > 0 ? spinePts[i - 1] : pt);
        tmpNext.copy(i < SEGMENTS ? spinePts[i + 1] : pt);
        tmpTan.subVectors(tmpNext, tmpPrev);
        if (tmpTan.lengthSq() < 1e-6) tmpTan.set(1, 0, 0);
        else tmpTan.normalize();

        tmpView.set(
          camera.position.x - (cx + pt.x),
          camera.position.y - (cy + pt.y),
          camera.position.z - (cz + pt.z)
        );
        if (tmpView.lengthSq() < 1e-6) tmpView.set(0, 0, 1);
        else tmpView.normalize();

        tmpSide.crossVectors(tmpTan, tmpView);
        if (tmpSide.lengthSq() < 1e-6) tmpSide.set(0, 1, 0);
        else tmpSide.normalize();

        const taper = 1.0 - 0.35 * (i / SEGMENTS);
        const hc = halfCore * taper;
        const hh = halfHalo * taper;

        const vIdx = i * 2;
        corePos.setXYZ(
          vIdx,
          pt.x - tmpSide.x * hc,
          pt.y - tmpSide.y * hc,
          pt.z - tmpSide.z * hc
        );
        corePos.setXYZ(
          vIdx + 1,
          pt.x + tmpSide.x * hc,
          pt.y + tmpSide.y * hc,
          pt.z + tmpSide.z * hc
        );

        haloPos.setXYZ(
          vIdx,
          pt.x - tmpSide.x * hh,
          pt.y - tmpSide.y * hh,
          pt.z - tmpSide.z * hh
        );
        haloPos.setXYZ(
          vIdx + 1,
          pt.x + tmpSide.x * hh,
          pt.y + tmpSide.y * hh,
          pt.z + tmpSide.z * hh
        );
      }

      corePos.needsUpdate = true;
      haloPos.needsUpdate = true;
    }
  });

  return (
    <group position={[portalCenter[0], portalCenter[1], portalCenter[2]]}>
      {boltConfigs.map((cfg, b) => (
        <group key={b}>
          <mesh
            ref={(el) => {
              haloMeshesRef.current[b] = el;
            }}
            frustumCulled={false}
            renderOrder={4}
          >
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                args={[cfg.haloBuf.positions, 3]}
              />
              <bufferAttribute attach="attributes-uv" args={[cfg.haloBuf.uvs, 2]} />
              <bufferAttribute attach="index" args={[cfg.haloBuf.indices, 1]} />
            </bufferGeometry>
            <shaderMaterial
              vertexShader={RIBBON_VERT}
              fragmentShader={HALO_FRAG}
              uniforms={cfg.haloUniforms}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>

          <mesh
            ref={(el) => {
              coreMeshesRef.current[b] = el;
            }}
            frustumCulled={false}
            renderOrder={5}
          >
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                args={[cfg.coreBuf.positions, 3]}
              />
              <bufferAttribute attach="attributes-uv" args={[cfg.coreBuf.uvs, 2]} />
              <bufferAttribute attach="index" args={[cfg.coreBuf.indices, 1]} />
            </bufferGeometry>
            <shaderMaterial
              vertexShader={RIBBON_VERT}
              fragmentShader={CORE_FRAG}
              uniforms={cfg.coreUniforms}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
