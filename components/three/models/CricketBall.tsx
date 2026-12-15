"use client";

/**
 * Lacquered red leather, raised seam and six rows of molded thread geometry.
 */

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { buildBallGeometry, buildSeamGeometry, buildStitchGeometry } from "@/lib/three/geometry";
import { BALL_PROFILE } from "@/lib/three/profiles";
import { getBallMaterials } from "@/lib/three/materials";
import { DisposalGroup } from "@/lib/three/disposal";
import { TIER_BUDGETS, type DeviceTier } from "@/lib/budgets";

export interface CricketBallProps {
  tier?: DeviceTier;
  /** Slow spin rate (rad/s) around the seam axis. */
  spin?: number;
}

export default function CricketBall({ tier = "high", spin = 0 }: CricketBallProps) {
  const disposal = useMemo(() => new DisposalGroup(), []);
  const spinGroup = useRef<THREE.Group>(null);
  const materials = getBallMaterials();

  const geos = useMemo(() => {
    const segments = TIER_BUDGETS[tier].ballSegments;
    return {
      ball: buildBallGeometry(segments),
      seam: buildSeamGeometry(segments[0]),
      stitches: buildStitchGeometry(segments[0]),
    };
  }, [tier]);

  useEffect(() => {
    for (const geometry of Object.values(geos)) disposal.track(geometry);
    return () => disposal.disposeAll();
  }, [geos, disposal]);

  useFrame((_, delta) => {
    if (spinGroup.current && spin !== 0) spinGroup.current.rotation.y += spin * Math.min(delta, 0.05);
  });

  const tilt = (BALL_PROFILE.seamTiltDeg * Math.PI) / 180;

  return (
    <group rotation={[0, 0, tilt]}>
      <group ref={spinGroup}>
        <mesh geometry={geos.ball} material={materials.leather} castShadow receiveShadow />
        <mesh geometry={geos.seam} material={materials.seam} castShadow />
        <mesh geometry={geos.stitches} material={materials.thread} />
      </group>
    </group>
  );
}
