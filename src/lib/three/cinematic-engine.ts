import * as THREE from "three";

export type QualityTier = "high" | "standard" | "poster";

export interface QualityPreset {
  dpr: [number, number];
  envResolution: 64 | 128 | 256;
  shadows: boolean;
  particleScale: number;
  antialias: boolean;
}

export const QUALITY_PRESETS: Record<QualityTier, QualityPreset> = {
  high: {
    dpr: [1, 1.75],
    envResolution: 128,
    shadows: true,
    particleScale: 1.0,
    antialias: true,
  },
  standard: {
    dpr: [1, 1.25],
    envResolution: 64,
    shadows: false,
    particleScale: 0.45,
    antialias: true,
  },
  poster: {
    dpr: [1, 1],
    envResolution: 64,
    shadows: false,
    particleScale: 0,
    antialias: false,
  },
};

export interface CameraKeyframe {
  at: number; // Normalized scroll progress 0..1
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
}

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function smoothstep01(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

/**
 * Returns normalized 0..1 progress inside [start, end] scroll range,
 * smoothstepped for deterministic forward and reverse scrubbing.
 */
export function chapterProgress(
  masterProgress: number,
  start: number,
  end: number
): number {
  if (end <= start) return masterProgress >= end ? 1 : 0;
  return smoothstep01((masterProgress - start) / (end - start));
}

/**
 * Samples a piecewise Catmull/linear-interpolated camera track across normalized
 * progress (0..1) into reusable Vector3 outputs (zero per-frame heap allocation).
 */
export function sampleCameraTrack(
  progress: number,
  keyframes: readonly CameraKeyframe[],
  outPos: THREE.Vector3,
  outTarget: THREE.Vector3
): number {
  const p = clamp01(progress);
  if (keyframes.length === 0) return 42;
  if (keyframes.length === 1 || p <= keyframes[0].at) {
    outPos.set(...keyframes[0].position);
    outTarget.set(...keyframes[0].target);
    return keyframes[0].fov ?? 42;
  }

  const last = keyframes[keyframes.length - 1];
  if (p >= last.at) {
    outPos.set(...last.position);
    outTarget.set(...last.target);
    return last.fov ?? 42;
  }

  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (p >= a.at && p <= b.at) {
      const localT = smoothstep01((p - a.at) / Math.max(0.0001, b.at - a.at));
      outPos.set(
        THREE.MathUtils.lerp(a.position[0], b.position[0], localT),
        THREE.MathUtils.lerp(a.position[1], b.position[1], localT),
        THREE.MathUtils.lerp(a.position[2], b.position[2], localT)
      );
      outTarget.set(
        THREE.MathUtils.lerp(a.target[0], b.target[0], localT),
        THREE.MathUtils.lerp(a.target[1], b.target[1], localT),
        THREE.MathUtils.lerp(a.target[2], b.target[2], localT)
      );
      return THREE.MathUtils.lerp(a.fov ?? 42, b.fov ?? 42, localT);
    }
  }

  outPos.set(...last.position);
  outTarget.set(...last.target);
  return last.fov ?? 42;
}
