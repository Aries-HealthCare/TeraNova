"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  type QualityTier,
  QUALITY_PRESETS,
  chapterProgress,
} from "@/lib/three/cinematic-engine";

const TUNNEL_VERT = `
varying vec2 vUv;
varying float vDepth;
void main() {
  vUv = uv;
  vDepth = (8.75 - position.y) / 17.5;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

// Volumetric spiraling golden-ochre, violet, and cyan nebula wall + orbiting spiral galaxies
const TUNNEL_FRAG = `
uniform float uTime;
uniform float uReveal;
uniform float uProgress;
varying vec2 vUv;
varying float vDepth;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(3.1, 5.7);
    a *= 0.5;
  }
  return v;
}

void main() {
  float angle = vUv.x * 6.2831853;
  float depth = clamp(vDepth, 0.0, 1.0);

  // Seamless periodic coordinates around circumference
  vec2 cylCoord = vec2(cos(angle + depth * 3.8 - uTime * 0.25), sin(angle + depth * 3.8 - uTime * 0.25));
  float nebulaA = fbm(cylCoord * 1.9 + vec2(depth * 3.4 - uTime * 0.16, uTime * 0.08));
  float nebulaB = fbm(cylCoord * 3.3 + vec2(depth * 5.2 + uTime * 0.12, -uTime * 0.1));

  vec3 spaceBase = vec3(0.025, 0.032, 0.09);
  vec3 goldNebula = vec3(0.92, 0.62, 0.24) * smoothstep(0.42, 0.88, nebulaA);
  vec3 violetNebula = vec3(0.32, 0.20, 0.68) * smoothstep(0.30, 0.82, nebulaB);
  vec3 cyanFilaments = vec3(0.16, 0.78, 1.0) * smoothstep(0.55, 0.92, nebulaA * nebulaB * 1.9);

  // Twinkling cosmic stars along tunnel wall (irrational hash22 — zero grid alignment)
  vec2 starGrid = vec2(cos(angle) * 6.4 + depth * 13.7, sin(angle) * 6.4 - depth * 11.3);
  vec2 sId = floor(starGrid);
  vec2 sGv = fract(starGrid) - 0.5;
  vec2 sOff = hash22(sId) - 0.5;
  float sDist = length(sGv - sOff * 0.78);
  float starGlow = step(0.72, hash21(sId + vec2(71.13, 19.71))) * exp(-sDist * sDist * 140.0) * (0.65 + 0.35 * sin(uTime * 2.5 + sOff.x * 24.0));

  vec3 col = spaceBase + violetNebula * 0.9 + goldNebula * 0.95 + cyanFilaments * 0.85 + vec3(0.92, 0.96, 1.0) * starGlow;

  // Fade mouth smoothly so it never pokes out front of portal ring before entry
  float mouthFade = smoothstep(0.04, 0.20, depth);
  float alpha = mouthFade * uReveal * (0.94 - 0.12 * depth);
  if (alpha <= 0.005) discard;
  gl_FragColor = vec4(col, alpha);
}
`;

const CORE_GALAXY_FRAG = `
uniform float uTime;
uniform float uReveal;
varying vec2 vUv;

float coreHash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 coreHash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float coreNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(coreHash21(i), coreHash21(i + vec2(1.0, 0.0)), u.x),
    mix(coreHash21(i + vec2(0.0, 1.0)), coreHash21(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float coreFbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * coreNoise(p);
    p *= 2.05;
    a *= 0.5;
  }
  return v;
}

float spiralGalaxy(vec2 uv, vec2 center, float size, float rotSpeed) {
  vec2 d = (uv - center) / size;
  float r = length(d);
  if (r > 1.4) return 0.0;
  float a = atan(d.y, d.x) + 3.2 / (r + 0.18) - uTime * rotSpeed;
  float arm = 0.5 + 0.5 * cos(a * 2.0);
  float core = exp(-r * 3.8);
  return (pow(arm, 2.2) * exp(-r * 2.1) * 0.8 + core) * (1.0 - smoothstep(0.9, 1.35, r));
}

void main() {
  vec2 centered = (vUv - 0.5) * 2.0;
  float r = length(centered);
  float edgeMask = 1.0 - smoothstep(0.88, 1.0, r);
  if (edgeMask <= 0.001) discard;

  float a = atan(centered.y, centered.x) + 2.8 / (r + 0.25) - uTime * 0.22;
  vec2 nUv = vec2(cos(a), sin(a)) * (1.4 + r * 3.0);
  float cloud = coreFbm(nUv + vec2(uTime * 0.05));

  // Gravitational black center vortex eye surrounded by cyan, gold & violet galaxies
  float vortexEye = smoothstep(0.07, 0.34, r);
  vec3 bg = vec3(0.015, 0.022, 0.065);
  vec3 rimAura = vec3(0.18, 0.72, 1.0) * smoothstep(0.09, 0.26, r) * (1.0 - smoothstep(0.28, 0.52, r)) * 0.9;
  vec3 goldDust = vec3(0.95, 0.65, 0.28) * smoothstep(0.38, 0.86, cloud) * vortexEye;
  vec3 violetDust = vec3(0.35, 0.20, 0.75) * smoothstep(0.25, 0.78, coreFbm(nUv * 1.7)) * vortexEye;

  float g1 = spiralGalaxy(centered, vec2(0.34, 0.28), 0.28, 0.35);
  float g2 = spiralGalaxy(centered, vec2(-0.32, -0.26), 0.30, 0.28);
  vec3 galaxies = vec3(0.55, 0.86, 1.0) * g1 * 1.15 + vec3(1.0, 0.78, 0.45) * g2 * 1.05;

  // Dual rotated layers of pinhole stars using irrational Dave Hoskins hash22 (zero rows/grid)
  vec2 rot1 = mat2(0.8, -0.6, 0.6, 0.8) * centered * 16.0;
  vec2 id1 = floor(rot1);
  vec2 gv1 = fract(rot1) - 0.5;
  vec2 off1 = coreHash22(id1) - 0.5;
  float d1 = length(gv1 - off1 * 0.78);
  float st1 = step(0.72, coreHash21(id1 + vec2(5.1, 9.7))) * exp(-d1 * d1 * 170.0) * (0.65 + 0.35 * sin(uTime * 2.8 + off1.x * 25.0));

  vec2 rot2 = mat2(-0.5, -0.866, 0.866, -0.5) * centered * 24.0;
  vec2 id2 = floor(rot2);
  vec2 gv2 = fract(rot2) - 0.5;
  vec2 off2 = coreHash22(id2 + vec2(17.3, 41.9)) - 0.5;
  float d2 = length(gv2 - off2 * 0.76);
  float st2 = step(0.80, coreHash21(id2 + vec2(12.3, 7.1))) * exp(-d2 * d2 * 210.0);

  float stars = (st1 + st2 * 0.85) * 0.95;

  vec3 col = bg * (1.0 - 0.5 * (1.0 - vortexEye)) + rimAura + goldDust + violetDust + galaxies + vec3(0.94, 0.97, 1.0) * stars;
  gl_FragColor = vec4(col, uReveal * edgeMask);
}
`;

function createStarSpriteTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 30);
  g.addColorStop(0.0, "rgba(255,255,255,1)");
  g.addColorStop(0.28, "rgba(255,255,255,0.75)");
  g.addColorStop(0.65, "rgba(255,255,255,0.18)");
  g.addColorStop(1.0, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createStarfieldBuffers(count: number) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const palette = [
    new THREE.Color("#ffffff"),
    new THREE.Color("#ffd36a"),
    new THREE.Color("#63e2ff"),
  ];

  for (let i = 0; i < count; i++) {
    const seed = i + 1;
    const randA = ((Math.sin(seed * 12.9898) * 43758.5453) % 1 + 1) % 1;
    const randB = ((Math.sin(seed * 78.233) * 43758.5453) % 1 + 1) % 1;
    const randC = ((Math.sin(seed * 45.164) * 43758.5453) % 1 + 1) % 1;

    const theta = randA * Math.PI * 2;
    const radius = 0.55 + randB * 3.1;
    const z = -0.6 - randC * 15.8;

    positions[i * 3 + 0] = Math.cos(theta) * radius;
    positions[i * 3 + 1] = Math.sin(theta) * radius;
    positions[i * 3 + 2] = z;

    const col = palette[i % palette.length];
    colors[i * 3 + 0] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }

  return { positions, colors };
}

/**
 * 3D Cosmic Wormhole Tunnel, Far-End Spiral Galaxies Eye, and Warping Starfield.
 * Strictly masked (uReveal = 0) until chapter 0.36 so zero geometry ever bleeds around
 * the closed portal archway during Arrival / Arc Ignition.
 */
export function CosmicWormholeTunnel({
  scrollProgressRef,
  portalCenter = [0.38, -0.14, 0.0],
  qualityTier = "high",
  reducedMotion = false,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  portalCenter?: readonly [number, number, number];
  qualityTier?: QualityTier;
  reducedMotion?: boolean;
}) {
  const preset = QUALITY_PRESETS[qualityTier];
  const starCount = Math.max(80, Math.round(360 * (preset.particleScale || 0.4)));

  const groupRef = useRef<THREE.Group>(null);
  const starsRef = useRef<THREE.Points>(null);
  const tunnelMatRef = useRef<THREE.ShaderMaterial>(null);
  const backdropMatRef = useRef<THREE.ShaderMaterial>(null);
  const starMatRef = useRef<THREE.PointsMaterial>(null);

  const tunnelUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uProgress: { value: 0 },
    }),
    []
  );

  const backdropUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uReveal: { value: 0 },
    }),
    []
  );

  const starBuffers = useMemo(() => createStarfieldBuffers(starCount), [starCount]);
  const starSprite = useMemo(() => createStarSpriteTexture(), []);
  useEffect(() => {
    return () => {
      starSprite?.dispose();
    };
  }, [starSprite]);
  const prevProgRef = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = scrollProgressRef.current;
    const reveal = chapterProgress(p, 0.36, 0.62);
    const t = reducedMotion ? 1.0 : state.clock.getElapsedTime();

    if (tunnelMatRef.current) {
      tunnelMatRef.current.uniforms.uTime.value = t;
      tunnelMatRef.current.uniforms.uReveal.value = reveal;
      tunnelMatRef.current.uniforms.uProgress.value = p;
    }

    if (backdropMatRef.current) {
      backdropMatRef.current.uniforms.uTime.value = t;
      backdropMatRef.current.uniforms.uReveal.value = reveal;
    }

    if (groupRef.current) {
      groupRef.current.visible = reveal > 0.01;
    }

    if (starMatRef.current) {
      starMatRef.current.opacity = reveal * 0.9;
    }

    if (starsRef.current && reveal > 0.01 && !reducedMotion) {
      const scrollVel = Math.max(-0.5, Math.min(0.5, (p - prevProgRef.current) * 65));
      prevProgRef.current = p;
      const speed = 1.6 + Math.abs(scrollVel) * 14.0;
      const posAttr = starsRef.current.geometry.getAttribute("position") as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < starCount; i++) {
        let z = arr[i * 3 + 2] + dt * speed * (scrollVel < -0.002 ? -1 : 1);
        if (z > -0.45) z = -16.4;
        if (z < -16.6) z = -0.5;
        arr[i * 3 + 2] = z;
      }
      posAttr.needsUpdate = true;
    } else {
      prevProgRef.current = p;
    }
  });

  return (
    <group ref={groupRef} position={[portalCenter[0], portalCenter[1], portalCenter[2]]}>
      {/* Open-ended volumetric nebula wormhole tunnel (Mouth ~ z = -0.25, Deep end ~ z = -17.75) */}
      <mesh position={[0, 0, -9.0]} rotation={[Math.PI / 2, 0, 0]} renderOrder={1}>
        <cylinderGeometry args={[1.45, 5.2, 17.5, 48, 1, true]} />
        <shaderMaterial
          ref={tunnelMatRef}
          vertexShader={TUNNEL_VERT}
          fragmentShader={TUNNEL_FRAG}
          uniforms={tunnelUniforms}
          transparent
          depthWrite={false}
          side={THREE.BackSide}
          toneMapped={false}
        />
      </mesh>

      {/* Far-End Gravitational Vortex Eye & Spiral Galaxies Backdrop */}
      <mesh position={[0, 0, -16.8]} renderOrder={1}>
        <circleGeometry args={[7.0, 64]} />
        <shaderMaterial
          ref={backdropMatRef}
          vertexShader={TUNNEL_VERT}
          fragmentShader={CORE_GALAXY_FRAG}
          uniforms={backdropUniforms}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* Warping 3D Gold / Cyan / White Starfield */}
      <points ref={starsRef} frustumCulled={false} renderOrder={3}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[starBuffers.positions, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[starBuffers.colors, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          ref={starMatRef}
          size={0.14}
          map={starSprite}
          alphaTest={0.01}
          vertexColors
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
