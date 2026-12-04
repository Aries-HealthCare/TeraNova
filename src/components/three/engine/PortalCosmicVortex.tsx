"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { chapterProgress } from "@/lib/three/cinematic-engine";

const VERTEX_SHADER = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

// Strict GLSL ES 1.00 — 3-octave FBM + logarithmic swirl + cosmic nebula + seamless edge dissolve
const FRAGMENT_SHADER = `
uniform float uTime;
uniform float uActivation;
uniform float uVortex;
uniform float uCosmos;
uniform float uFadeOut;

varying vec2 vUv;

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
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 3; i++) {
    v += amp * noise(p);
    p = p * 2.04 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return v;
}

void main() {
  vec2 centered = (vUv - 0.5) * 2.0;
  float r = length(centered);
  float edgeMask = 1.0 - smoothstep(0.90, 1.0, r);
  if (edgeMask <= 0.001) discard;

  float ang = atan(centered.y, centered.x);
  float speed = 1.05 + uVortex * 1.45;
  float swirl = ang + 3.4 / (r + 0.24) - uTime * speed;

  vec2 spiralCoord = vec2(cos(swirl), sin(swirl)) * (1.2 + r * 3.1);
  float plasmaNoise = fbm(spiralCoord + vec2(uTime * 0.18, -uTime * 0.14));
  float fineNoise = fbm(spiralCoord * 2.1 - vec2(uTime * 0.32, uTime * 0.22));

  // Spiral arm ridges
  float arms = 0.5 + 0.5 * sin(swirl * 3.0 + plasmaNoise * 4.2);
  float vortexBody = pow(arms, 2.0) * smoothstep(0.98, 0.12, r) * smoothstep(0.04, 0.34, r + 0.16 * (1.0 - uCosmos));

  // Dormant void at 0%: deep obsidian center + soft golden rim illumination
  vec3 obsidianVoid = vec3(0.012, 0.022, 0.055);
  float goldRimBand = smoothstep(0.74, 0.98, r) * (0.45 + 0.55 * uActivation);
  vec3 goldRimCol = vec3(1.0, 0.72, 0.24) * goldRimBand;

  // Cyan plasma phase (15% -> 45%)
  vec3 cyanDeep = vec3(0.06, 0.56, 1.0);
  vec3 cyanBright = vec3(0.32, 0.92, 1.0);
  vec3 whiteHot = vec3(0.94, 0.99, 1.0);
  vec3 plasmaCol = mix(cyanDeep, cyanBright, smoothstep(0.25, 0.72, plasmaNoise));
  plasmaCol = mix(plasmaCol, whiteHot, smoothstep(0.68, 0.95, vortexBody * fineNoise * 1.4));

  // Part center slightly in cosmos phase to open gravitational vortex eye (strictly 0 when dormant uVortex == 0)
  float plasmaCenterHole = mix(1.0, smoothstep(0.14, 0.62, r), uCosmos * 0.78);
  vec3 vortexLayer = plasmaCol * vortexBody * (uVortex * 1.72) * plasmaCenterHole;

  // Cosmic nebula clouds & galaxies (28% -> 58%)
  vec2 cosmicUv = vec2(cos(swirl * 0.65), sin(swirl * 0.65)) * (1.8 + r * 2.5);
  float neb = fbm(cosmicUv - vec2(uTime * 0.08, uTime * 0.12));
  float eyeMask = smoothstep(0.08, 0.42, r);
  vec3 violetCloud = vec3(0.34, 0.19, 0.72) * smoothstep(0.35, 0.85, neb);
  vec3 goldCloud = vec3(0.94, 0.64, 0.27) * smoothstep(0.45, 0.92, fineNoise * (1.0 - 0.3 * r));
  vec2 starUv = mat2(0.8, -0.6, 0.6, 0.8) * centered * 16.0;
  vec2 starId = floor(starUv);
  vec2 starGv = fract(starUv) - 0.5;
  vec2 starOff = hash22(starId) - 0.5;
  float starDist = length(starGv - starOff * 0.78);
  float starPresent = step(0.76, hash21(starId + vec2(91.7, 13.4)));
  float stars = starPresent * exp(-starDist * starDist * 140.0) * (0.65 + 0.35 * sin(uTime * 3.0 + starOff.x * 20.0));
  vec3 cosmosLayer = (violetCloud + goldCloud + vec3(0.85, 0.94, 1.0) * stars * 1.15) * eyeMask * uCosmos * 1.25;

  // Cyan discharge sparkles along inner edge
  float sparkRing = smoothstep(0.80, 0.95, r) * smoothstep(0.55, 0.90, fineNoise) * uActivation;
  vec3 color = obsidianVoid + goldRimCol + vortexLayer + cosmosLayer + vec3(0.35, 0.88, 1.0) * sparkRing * 0.75;

  float baseAlpha = 0.97 * edgeMask * uFadeOut;
  gl_FragColor = vec4(color, baseAlpha);
}
`;

export function PortalCosmicVortex({
  scrollProgressRef,
  position = [0, -0.14, -0.03],
  radius = 1.06,
  reducedMotion = false,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  position?: [number, number, number];
  radius?: number;
  reducedMotion?: boolean;
}) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const meshRef = useRef<THREE.Mesh>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uActivation: { value: 0 },
      uVortex: { value: 0 },
      uCosmos: { value: 0 },
      uFadeOut: { value: 1 },
    }),
    []
  );

  useFrame((state) => {
    const p = scrollProgressRef.current;
    const fadeOut = 1 - chapterProgress(p, 0.54, 0.66);

    if (matRef.current) {
      matRef.current.uniforms.uTime.value = reducedMotion ? 1.5 : state.clock.getElapsedTime();
      matRef.current.uniforms.uActivation.value = chapterProgress(p, 0.04, 0.24);
      matRef.current.uniforms.uVortex.value = chapterProgress(p, 0.14, 0.42);
      matRef.current.uniforms.uCosmos.value = chapterProgress(p, 0.28, 0.54);
      matRef.current.uniforms.uFadeOut.value = fadeOut;
    }

    if (meshRef.current) {
      meshRef.current.visible = fadeOut > 0.01;
    }
  });

  return (
    <mesh ref={meshRef} position={position} renderOrder={2}>
      <circleGeometry args={[radius, 64]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
        toneMapped={false}
      />
    </mesh>
  );
}
