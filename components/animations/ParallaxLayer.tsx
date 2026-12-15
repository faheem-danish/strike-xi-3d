"use client";

/**
 * Parallax layer (TASK-048/049) — scrub-driven vertical drift relative
 * to its section. speed 0.2 = 20% of viewport scroll distance.
 */

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/motion/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export interface ParallaxLayerProps {
  children: ReactNode;
  /** Positive = moves slower (background), negative = faster (foreground). */
  speed?: number;
  className?: string;
}

export default function ParallaxLayer({
  children,
  speed = 0.15,
  className = "",
}: ParallaxLayerProps) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (reducedMotion || !outer.current || !inner.current) return;
      gsap.to(inner.current, {
        yPercent: -speed * 100,
        ease: "none",
        scrollTrigger: {
          trigger: outer.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
    },
    { scope: outer, dependencies: [reducedMotion, speed] },
  );

  return (
    <div ref={outer} className={className}>
      <div ref={inner} className="will-change-transform">
        {children}
      </div>
    </div>
  );
}