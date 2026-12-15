"use client";

/**
 * Lofted willow blade, oval cane handle, molded grip and face decal.
 */

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import {
  buildBladeGeometry,
  buildBrandingGeometry,
  buildCollarGeometry,
  buildGripAccentGeometry,
  buildGripCapGeometry,
  buildGripGeometry,
  buildHandleGeometry,
} from "@/lib/three/geometry";
import { BAT_PROFILE } from "@/lib/three/profiles";
import { getBatMaterials } from "@/lib/three/materials";
import { DisposalGroup } from "@/lib/three/disposal";

export interface CricketBatProps {
  /** Optional slow idle spin (rad/s) applied around y. */
  idleSpin?: number;
  /** Gentle idle bob amplitude (m). */
  bobAmplitude?: number;
}

const CM = 0.01;

export default function CricketBat({
  idleSpin = 0,
  bobAmplitude = 0,
}: CricketBatProps) {
  const group = useRef<THREE.Group>(null);
  const disposal = useMemo(() => new DisposalGroup(), []);

  const materials = getBatMaterials();
  const geos = useMemo(
    () => ({
      blade: buildBladeGeometry(),
      handle: buildHandleGeometry(),
      collar: buildCollarGeometry(),
      grip: buildGripGeometry(),
      gripCap: buildGripCapGeometry(),
      gripAccent: buildGripAccentGeometry(),
      branding: buildBrandingGeometry(),
    }),
    [],
  );

  useEffect(() => {
    for (const geo of Object.values(geos)) disposal.track(geo);
    return () => disposal.disposeAll();
  }, [geos, disposal]);

  useFrame((state, delta) => {
    if (!group.current) return;
    if (idleSpin !== 0) group.current.rotation.y += idleSpin * Math.min(delta, 0.05);
    if (bobAmplitude !== 0) {
      group.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * bobAmplitude;
    }
  });

  const handleH = BAT_PROFILE.handleLength * CM;
  const gripH = BAT_PROFILE.gripLength * CM;

  return (
    <group ref={group}>
      {/* Blade — face toward +z, spine behind. */}
      <mesh geometry={geos.blade} material={materials.blade} castShadow receiveShadow />

      {/* Collar at the junction. */}
      <mesh geometry={geos.collar} material={materials.collar} castShadow />

      {/* Tapered cane handle. */}
      <mesh
        geometry={geos.handle}
        material={materials.handle}
        position={[0, handleH / 2, 0]}
        castShadow
      />

      {/* Ribbed rubber grip over the upper handle. */}
      <mesh
        geometry={geos.grip}
        material={materials.grip}
        position={[0, handleH - gripH, 0]}
        castShadow
      />
      {/* Rounded grip cap. */}
      <mesh geometry={geos.gripCap} material={materials.grip} position={[0, handleH, 0]} />
      {/* Lime accent band. */}
      <mesh
        geometry={geos.gripAccent}
        material={materials.gripAccent}
        position={[0, handleH - 0.057, 0]}
      />

      {/* STRIKE XI branding decal on the face. */}
      <mesh
        geometry={geos.branding}
        material={materials.branding}
      />
    </group>
  );
}
