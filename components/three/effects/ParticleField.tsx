"use client";

/**
 * STRIKE XI — atmospheric particle field (TASK-031).
 * A single Points draw call of tier-budgeted lime/off-white dust with
 * slow drift. Geometry and material are disposed on unmount.
 */

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { DisposalGroup } from "@/lib/three/disposal";

export interface ParticleFieldProps {
  count: number;
  /** Field half-extents (m). */
  extent?: number;
  color?: string;
  size?: number;
  opacity?: number;
}

/** Deterministic PRNG so the field composition is stable. */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default function ParticleField({
  count,
  extent = 2.2,
  color = "#c6ff00",
  size = 0.012,
  opacity = 0.45,
}: ParticleFieldProps) {
  const disposal = useMemo(() => new DisposalGroup(), []);
  const points = useRef<THREE.Points>(null);

  const { geometry, material } = useMemo(() => {
    const rand = rng(0x0115);
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * extent * 2;
      positions[i * 3 + 1] = (rand() - 0.5) * extent * 1.4;
      positions[i * 3 + 2] = (rand() - 0.5) * extent * 1.2;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      color: new THREE.Color(color),
      size,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    return { geometry, material };
  }, [count, extent, color, size, opacity]);

  useEffect(() => {
    disposal.track(geometry);
    disposal.track(material);
    return () => disposal.disposeAll();
  }, [geometry, material, disposal]);

  useFrame((state) => {
    if (!points.current) return;
    // Slow drift — rotation + gentle vertical sine.
    points.current.rotation.y = state.clock.elapsedTime * 0.02;
    points.current.position.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.06;
  });

  return <points ref={points} geometry={geometry} material={material} />;
}