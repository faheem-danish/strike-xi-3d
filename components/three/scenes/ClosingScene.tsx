"use client";

/**
 * STRIKE XI — closing scene (TASK-038).
 * The ball returns, large and slow — a closing echo of the hero.
 * Lime rim lighting, tier-budgeted dust, no interaction.
 */

import { Canvas } from "@react-three/fiber";
import { ContactShadows } from "@react-three/drei";
import CricketBall from "@/components/three/models/CricketBall";
import StudioLightingRig from "@/components/three/shared/StudioLightingRig";
import ParallaxRig from "@/components/three/shared/ParallaxRig";
import ParticleField from "@/components/three/effects/ParticleField";
import { TIER_BUDGETS } from "@/lib/budgets";
import { useDeviceTier } from "@/hooks/useDeviceTier";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export interface ClosingSceneProps {
  /** Driven by VisibilityGate — zero work off-screen. */
  frameloop: "always" | "never";
}

export default function ClosingScene({ frameloop }: ClosingSceneProps) {
  const tier = useDeviceTier();
  const reducedMotion = useReducedMotion();

  return (
    <Canvas
      frameloop={frameloop}
      shadows
      dpr={[1, TIER_BUDGETS[tier].maxDpr]}
      camera={{ position: [0, 0.04, 0.7], fov: 30, near: 0.05, far: 20 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
      aria-hidden
    >
      <StudioLightingRig tier={tier} shadowExtent={0.8} />
      <ParallaxRig enabled={!reducedMotion} amplitude={0.03}>
        <group scale={2}>
          <CricketBall tier={tier} spin={reducedMotion ? 0 : 0.18} />
        </group>
      </ParallaxRig>
      {reducedMotion ? null : (
        <ParticleField
          count={TIER_BUDGETS[tier].stadiumParticles}
          extent={1.6}
          opacity={0.3}
        />
      )}
      <ContactShadows
        position={[0, -0.085, 0]}
        opacity={0.45}
        scale={2}
        blur={2.2}
        far={0.5}
        color="#000000"
      />
    </Canvas>
  );
}