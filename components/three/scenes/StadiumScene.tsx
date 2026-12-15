"use client";

/**
 * STRIKE XI — stadium atmosphere scene (TASK-031, REQ-STA-02).
 * Particle-only canvas: tier-budgeted dust drifting through the
 * floodlit arena. No models — the stadium itself is layered SVG
 * parallax in the DOM; this canvas adds depth between the layers.
 */

import { Canvas } from "@react-three/fiber";
import ParticleField from "@/components/three/effects/ParticleField";
import { TIER_BUDGETS } from "@/lib/budgets";
import { useDeviceTier } from "@/hooks/useDeviceTier";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export interface StadiumSceneProps {
  /** Driven by VisibilityGate — zero work off-screen. */
  frameloop: "always" | "never";
}

export default function StadiumScene({ frameloop }: StadiumSceneProps) {
  const tier = useDeviceTier();
  const reducedMotion = useReducedMotion();

  return (
    <Canvas
      frameloop={frameloop}
      dpr={[1, TIER_BUDGETS[tier].maxDpr]}
      camera={{ position: [0, 0, 3], fov: 40, near: 0.1, far: 20 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      aria-hidden
    >
      {reducedMotion ? null : (
        <ParticleField
          count={TIER_BUDGETS[tier].stadiumParticles}
          extent={3.2}
          color="#f5f5f0"
          size={0.008}
          opacity={0.3}
        />
      )}
    </Canvas>
  );
}