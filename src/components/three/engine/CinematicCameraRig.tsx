"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { chapterProgress, smoothstep01 } from "@/lib/three/cinematic-engine";

export interface PortalCoordinateFrame {
  /** World-space center of the portal's physical archway opening */
  openingCenter: readonly [number, number, number];
  /** Unit normal vector pointing outward toward the arriving viewer (+Z) */
  portalNormal: readonly [number, number, number];
  /** Axial half-depth from openingCenter to entrance/exit planes */
  halfDepth: number;
}

export const HOME_PORTAL_FRAME: PortalCoordinateFrame = {
  openingCenter: [0.38, -0.14, 0.0],
  portalNormal: [0.0, 0.0, 1.0],
  halfDepth: 0.65,
};

interface SegmentPose {
  at: number;
  axialDist: number; // + = in front of portal (N direction), - = beyond portal into destination (-N)
  lateralX: number;
  verticalY: number;
  lookPitchDown: number; // 0 = dead ahead along -N; positive = slight downward pitch to inspect hardware
  fov: number;
}

const PORTAL_CAMERA_SEGMENTS: readonly SegmentPose[] = [
  // Chapter 01 (0.00–0.10): Establish monumental dark archway + glowing golden rim
  { at: 0.0, axialDist: 6.45, lateralX: -0.28, verticalY: 0.32, lookPitchDown: 0.02, fov: 42 },
  // Chapter 02 (0.10–0.25): Arc ignition push-in
  { at: 0.1, axialDist: 6.1, lateralX: -0.22, verticalY: 0.28, lookPitchDown: 0.02, fov: 42 },
  // Chapter 03 (0.25–0.35): Align dead-center with cyan plasma vortex core
  { at: 0.25, axialDist: 5.2, lateralX: -0.08, verticalY: 0.14, lookPitchDown: 0.01, fov: 43 },
  { at: 0.35, axialDist: 4.35, lateralX: 0.0, verticalY: 0.04, lookPitchDown: 0.005, fov: 44 },
  // Chapter 04 (0.35–0.45): Approach glowing golden ring opening
  { at: 0.45, axialDist: 3.4, lateralX: 0.0, verticalY: 0.02, lookPitchDown: 0.005, fov: 45 },
  // Chapter 05 (0.45–0.65): Dolly straight through z = 0 portal threshold into cosmic wormhole
  { at: 0.65, axialDist: -0.95, lateralX: 0.0, verticalY: 0.04, lookPitchDown: 0.01, fov: 46 },
  // Chapter 06 (0.65–0.82): Glide deep into cosmic nebula & radial lightning
  { at: 0.82, axialDist: -3.05, lateralX: 0.0, verticalY: 0.22, lookPitchDown: 0.08, fov: 43 },
  // Chapter 07 (0.82–1.00): Emerge onto hardware sanctuary podium for Capabilities
  { at: 1.0, axialDist: -3.65, lateralX: 0.0, verticalY: 0.46, lookPitchDown: 0.14, fov: 40 },
];

/**
 * Portal-local 3D camera choreography controller:
 * Derives camera position strictly from C + d * N and interpolates orientation
 * via Quaternion SLERP toward a stable far-forward target along -N so crossing
 * openingCenter C never causes lookAt inversion or gimbal flip.
 */
export function CinematicCameraRig({
  scrollProgressRef,
  reducedMotion,
  frame = HOME_PORTAL_FRAME,
}: {
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  frame?: PortalCoordinateFrame;
}) {
  const { camera } = useThree();

  const C = useMemo(() => new THREE.Vector3(...frame.openingCenter), [frame.openingCenter]);
  const N = useMemo(() => new THREE.Vector3(...frame.portalNormal).normalize(), [frame.portalNormal]);

  const posRef = useRef(new THREE.Vector3());
  const forwardLookTargetRef = useRef(new THREE.Vector3());
  const lookMatRef = useRef(new THREE.Matrix4());
  const targetQuatRef = useRef(new THREE.Quaternion());
  const upVec = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = Math.max(0, Math.min(1, scrollProgressRef.current));

    // Sample piecewise smoothstep segment pose
    let segA = PORTAL_CAMERA_SEGMENTS[0];
    let segB = PORTAL_CAMERA_SEGMENTS[PORTAL_CAMERA_SEGMENTS.length - 1];
    let localT = 0;

    if (p <= segA.at) {
      segB = segA;
    } else if (p >= segB.at) {
      segA = segB;
    } else {
      for (let i = 0; i < PORTAL_CAMERA_SEGMENTS.length - 1; i++) {
        const a = PORTAL_CAMERA_SEGMENTS[i];
        const b = PORTAL_CAMERA_SEGMENTS[i + 1];
        if (p >= a.at && p <= b.at) {
          segA = a;
          segB = b;
          localT = smoothstep01((p - a.at) / Math.max(0.0001, b.at - a.at));
          break;
        }
      }
    }

    const axial = THREE.MathUtils.lerp(segA.axialDist, segB.axialDist, localT);
    const latX = THREE.MathUtils.lerp(segA.lateralX, segB.lateralX, localT);
    const vertY = THREE.MathUtils.lerp(segA.verticalY, segB.verticalY, localT);
    const pitchDown = THREE.MathUtils.lerp(segA.lookPitchDown, segB.lookPitchDown, localT);

    // Disable pointer parallax cleanly before approach/traversal (0.30 -> 0.45)
    const pointerWeight =
      (1 - chapterProgress(p, 0.25, 0.44)) * (reducedMotion ? 0 : 1);

    // P = C + N * axial + offsets
    const desiredPos = posRef.current
      .copy(C)
      .addScaledVector(N, axial)
      .add(
        forwardLookTargetRef.current.set(
          latX + state.pointer.x * 0.14 * pointerWeight,
          vertY + state.pointer.y * 0.08 * pointerWeight,
          0
        )
      );

    // Stable forward look target 10 units beyond portal along -N (zero crossing flip at C!)
    const lookTarget = forwardLookTargetRef.current
      .copy(C)
      .addScaledVector(N, -10.5);
    lookTarget.y -= Math.tan(pitchDown) * 10.5;
    lookTarget.x += latX * 0.15;

    lookMatRef.current.lookAt(desiredPos, lookTarget, upVec);
    targetQuatRef.current.setFromRotationMatrix(lookMatRef.current);

    const damp = 1 - Math.exp(-8 * dt);
    camera.position.lerp(desiredPos, damp);
    camera.quaternion.slerp(targetQuatRef.current, damp);
  });

  return null;
}
