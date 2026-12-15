"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { TIER_BUDGETS, type DeviceTier } from "@/lib/budgets";

export interface StudioLightingRigProps {
  tier?: DeviceTier;
  shadowExtent?: number;
}

export default function StudioLightingRig({
  tier = "high",
  shadowExtent = 1.2,
}: StudioLightingRigProps) {
  const shadowSize = TIER_BUDGETS[tier].shadowMapSize;

  return (
    <>
      <directionalLight
        position={[2.45, 3.7, 3.6]}
        intensity={2.25}
        color="#fff3df"
        castShadow={tier !== "low"}
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-left={-shadowExtent}
        shadow-camera-right={shadowExtent}
        shadow-camera-top={shadowExtent}
        shadow-camera-bottom={-shadowExtent}
        shadow-camera-near={0.2}
        shadow-camera-far={12}
        shadow-bias={-0.00028}
        shadow-normalBias={0.003}
      />
      <directionalLight position={[-3.7, 1.0, 2.15]} intensity={0.53} color="#e2e7ee" />
      <directionalLight position={[-2.4, 2.1, -2.8]} intensity={1.7} color="#e4ecd9" />
      <hemisphereLight args={["#c6c9c6", "#45392b", 0.42]} />
      <Environment resolution={tier === "high" ? 128 : 64} frames={1} background={false} environmentIntensity={0.63}>
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#fff6e8"
          position={[2.3, 4, 3]}
          scale={[2.3, 1.5, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.35}
          color="#dde8f0"
          position={[-4, 0, 2.1]}
          scale={[0.7, 4.2, 1]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#f3f0d9"
          position={[2, 2, -4]}
          scale={[1, 4.5, 1]}
          target={[0, 0, 0]}
        />
      </Environment>
    </>
  );
}
