"use client";

/**
 * STRIKE XI — hotspot projection hook (TASK-036).
 * Runs inside the R3F canvas: projects each bat-local anchor to
 * screen space every frame and writes transform/opacity directly to
 * its DOM element — zero React re-renders per frame.
 */

import { useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";

export interface HotspotAnchor {
  id: string;
  /** Bat-local position in metres. */
  position: [number, number, number];
}

export interface UseHotspotProjectionOptions {
  anchors: ReadonlyArray<HotspotAnchor>;
  /** Object whose world matrix transforms the anchors. */
  object: React.RefObject<THREE.Object3D | null>;
  /** DOM element registry keyed by anchor id. */
  elements: { current: Record<string, HTMLDivElement | null> };
}

export function useHotspotProjection({
  anchors,
  object,
  elements,
}: UseHotspotProjectionOptions): void {
  const { camera, size } = useThree();
  const world = useRef(new THREE.Vector3());
  const ndc = useRef(new THREE.Vector3());

  useFrame(() => {
    if (!object.current) return;
    object.current.updateWorldMatrix(true, false);
    camera.updateMatrixWorld();

    for (const anchor of anchors) {
      const el = elements.current[anchor.id];
      if (!el) continue;

      world.current.set(anchor.position[0], anchor.position[1], anchor.position[2]);
      world.current.applyMatrix4(object.current.matrixWorld);
      ndc.current.copy(world.current).project(camera);

      const onScreen =
        ndc.current.z > -1 &&
        ndc.current.z < 1 &&
        Math.abs(ndc.current.x) <= 0.98 &&
        Math.abs(ndc.current.y) <= 0.98;

      const x = (ndc.current.x * 0.5 + 0.5) * size.width;
      const y = (-ndc.current.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      el.style.opacity = onScreen ? "1" : "0";
      el.style.visibility = onScreen ? "visible" : "hidden";
    }
  });
}
