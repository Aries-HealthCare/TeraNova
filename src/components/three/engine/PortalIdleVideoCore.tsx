"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { chapterProgress } from "@/lib/three/cinematic-engine";

const VIDEO_URL = "/videos/portal-tn-emblem-loop.mp4";
const POSTER_URL = "/images/scenes/posters/portal-tn-emblem.jpg";

const VERTEX_SHADER = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

// Circular aperture shader that cleanly frames the 1080x1080 TN Shield emblem video
// inside the 3D portal ring at rest, then dissolves smoothly with a golden-cyan energy
// ripple the moment scroll begins to enter the portal.
const FRAGMENT_SHADER = `
uniform sampler2D uVideoMap;
uniform sampler2D uPosterMap;
uniform float uVideoReady;
uniform float uPosterReady;
uniform float uDissolve;
uniform float uTime;

varying vec2 vUv;

void main() {
  vec2 centered = (vUv - 0.5) * 2.0;
  float r = length(centered);

  // Soft circular feather so the video blends seamlessly into the golden portal collar
  float circleMask = 1.0 - smoothstep(0.84, 0.995, r);
  if (circleMask <= 0.001) discard;

  // Subtle inward pull & zoom as scroll begins to open/enter the portal
  float pullScale = mix(1.04, 0.86, uDissolve);
  vec2 sampleUv = (vUv - 0.5) / pullScale + 0.5;

  vec3 posterCol = uPosterReady > 0.5 ? texture2D(uPosterMap, sampleUv).rgb : vec3(0.015, 0.022, 0.05);
  vec3 videoCol = uVideoReady > 0.5 ? texture2D(uVideoMap, sampleUv).rgb : posterCol;
  vec3 baseCol = mix(posterCol, videoCol, uVideoReady);

  // Slight warm golden rim reflection matching the 12-segment portal collar
  float rimGlow = smoothstep(0.76, 0.98, r) * (0.28 + 0.12 * sin(uTime * 2.2));
  baseCol += vec3(0.98, 0.76, 0.30) * rimGlow;

  // Radial energy wave dissolve as user starts scrolling into the portal
  float dissolveWave = smoothstep(uDissolve * 1.15 - 0.25, uDissolve * 1.15 + 0.15, 1.0 - r * 0.55);
  float edgeSpark = smoothstep(0.0, 0.35, uDissolve) * (1.0 - smoothstep(0.55, 1.0, uDissolve));
  float ringFlash = exp(-pow((r - (1.0 - uDissolve * 0.85)) * 10.0, 2.0)) * edgeSpark;
  vec3 flashColor = mix(vec3(1.0, 0.78, 0.28), vec3(0.18, 0.88, 1.0), uDissolve);

  vec3 finalCol = baseCol + flashColor * ringFlash * 0.55;
  float opacity = circleMask * (1.0 - uDissolve) * (0.45 + 0.55 * dissolveWave);

  if (opacity <= 0.002) discard;
  gl_FragColor = vec4(finalCol, opacity);
  #include <colorspace_fragment>
}
`;

export function PortalIdleVideoCore({
  scrollProgressRef,
  isVisible = true,
  position = [0, -0.14, -0.014],
  radius = 0.98,
  reducedMotion = false,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  isVisible?: boolean;
  position?: [number, number, number];
  radius?: number;
  reducedMotion?: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const videoReadyRef = useRef(0);
  const posterReadyRef = useRef(0);
  const videoBlendRef = useRef(0);

  // 1x1 dark obsidian placeholder texture so sampler uniforms are always valid on frame 0
  const fallbackTexture = useMemo(() => {
    const data = new Uint8Array([4, 6, 14, 255]);
    const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
    tex.needsUpdate = true;
    return tex;
  }, []);

  const uniforms = useMemo(
    () => ({
      uVideoMap: { value: fallbackTexture as THREE.Texture },
      uPosterMap: { value: fallbackTexture as THREE.Texture },
      uVideoReady: { value: 0 },
      uPosterReady: { value: 0 },
      uDissolve: { value: 0 },
      uTime: { value: 0 },
    }),
    [fallbackTexture]
  );

  // Load crisp poster image for immediate zero-latency frame-0 display
  useEffect(() => {
    let active = true;
    const loader = new THREE.TextureLoader();
    let loadedPoster: THREE.Texture | null = null;

    loader.load(POSTER_URL, (tex) => {
      if (!active) {
        tex.dispose();
        return;
      }
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      loadedPoster = tex;
      posterReadyRef.current = 1;
      if (matRef.current) {
        matRef.current.uniforms.uPosterMap.value = tex;
        matRef.current.uniforms.uPosterReady.value = 1;
      }
    });

    return () => {
      active = false;
      loadedPoster?.dispose();
    };
  }, []);

  // Create muted looping HTMLVideoElement + Three.js VideoTexture
  useEffect(() => {
    if (reducedMotion || typeof document === "undefined") return;

    const video = document.createElement("video");
    video.src = VIDEO_URL;
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    video.autoplay = true;
    video.preload = "auto";
    video.crossOrigin = "anonymous";
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    videoRef.current = video;

    const videoTex = new THREE.VideoTexture(video);
    videoTex.colorSpace = THREE.SRGBColorSpace;
    videoTex.minFilter = THREE.LinearFilter;
    videoTex.magFilter = THREE.LinearFilter;
    videoTex.generateMipmaps = false;

    const markReady = () => {
      if (video.readyState >= 2) {
        videoReadyRef.current = 1;
        if (matRef.current) {
          matRef.current.uniforms.uVideoMap.value = videoTex;
        }
      }
    };

    video.addEventListener("loadeddata", markReady);
    video.addEventListener("canplay", markReady);
    video.addEventListener("playing", markReady);

    if (isVisible) {
      void video.play().catch(() => {
        // Autoplay fallback gracefully keeps poster visible until interaction
      });
    }

    return () => {
      video.removeEventListener("loadeddata", markReady);
      video.removeEventListener("canplay", markReady);
      video.removeEventListener("playing", markReady);
      video.pause();
      video.removeAttribute("src");
      video.load();
      videoRef.current = null;
      videoReadyRef.current = 0;
      videoTex.dispose();
    };
  }, [reducedMotion, isVisible]);

  useEffect(() => {
    return () => {
      fallbackTexture.dispose();
    };
  }, [fallbackTexture]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = scrollProgressRef.current;

    // Show uploaded looping video at 100% until scroll begins entering the portal (p: 0.015 -> 0.16)
    const dissolve = chapterProgress(p, 0.015, 0.16);
    const shouldShow = dissolve < 0.995;

    if (meshRef.current) {
      meshRef.current.visible = shouldShow;
    }

    // Smoothly blend live video in over poster once decoded
    const targetBlend = videoReadyRef.current;
    videoBlendRef.current = THREE.MathUtils.lerp(
      videoBlendRef.current,
      targetBlend,
      1 - Math.exp(-10 * dt)
    );

    // Pause video decode when scrolled past entry or offscreen; resume cleanly when returning to top
    const video = videoRef.current;
    if (video) {
      const shouldPlay = isVisible && !reducedMotion && p < 0.2;
      if (shouldPlay && video.paused && video.readyState >= 2) {
        void video.play().catch(() => {});
      } else if (!shouldPlay && !video.paused) {
        video.pause();
      }
    }

    if (matRef.current) {
      matRef.current.uniforms.uTime.value = reducedMotion
        ? 0
        : state.clock.getElapsedTime();
      matRef.current.uniforms.uDissolve.value = dissolve;
      matRef.current.uniforms.uVideoReady.value = videoBlendRef.current;
      matRef.current.uniforms.uPosterReady.value = posterReadyRef.current;
    }
  });

  return (
    <mesh ref={meshRef} position={position} renderOrder={3}>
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
