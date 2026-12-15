"use client";

/**
 * STRIKE XI — pointer parallax rig (TASK-031 / REQ-HERO-04).
 * Rotates the whole scene group (never the camera) toward the pointer
 * with a lerped ±2.5° response. Disabled under reduced motion.
 */

import { useRef } from "react";
import type { ReactNode } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

export interface ParallaxRigProps {
  children: ReactNode;
  /** Max rig tilt in radians (default ±2.5°). */
  amplitude?: number;
  /** Lerp smoothing factor per frame. */
  smoothing?: number;
  enabled?: boolean;
}

export default function ParallaxRig({
  children,
  amplitude = 0.0436,
  smoothing = 0.06,
  enabled = true,
}: ParallaxRigProps) {
  const group = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!group.current || !enabled) return;
    const { pointer } = state;
    const targetX = -pointer.y * amplitude;
    const targetY = pointer.x * amplitude;
    group.current.rotation.x += (targetX - group.current.rotation.x) * smoothing;
    group.current.rotation.y += (targetY - group.current.rotation.y) * smoothing;
  });

  return (
    <group ref={group} aria-hidden>
      {children}
    </group>
  );
}