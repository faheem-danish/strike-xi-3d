"use client";

/**
 * Animated scroll indicator (TASK-024, REQ-HERO-08) — mono "SCROLL"
 * label with a travelling lime pulse inside a hairline track.
 */

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/motion/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export default function ScrollIndicator() {
  const trackRef = useRef<HTMLDivElement>(null);
  const pulseRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !pulseRef.current) return;
    const tween = gsap.fromTo(
      pulseRef.current,
      { top: "0%", opacity: 1 },
      {
        top: "100%",
        opacity: 0.2,
        duration: 1.8,
        repeat: -1,
        ease: "power2.inOut",
      },
    );
    return () => {
      tween.kill();
    };
  }, [reducedMotion]);

  return (
    <div
      className="flex flex-col items-center gap-3"
      aria-hidden
      data-testid="scroll-indicator"
    >
      <span className="type-annotation">SCROLL</span>
      <div
        ref={trackRef}
        className="relative h-16 w-px overflow-hidden bg-offwhite/15"
      >
        <div
          ref={pulseRef}
          className="absolute left-1/2 h-4 w-px -translate-x-1/2 bg-lime"
        />
      </div>
    </div>
  );
}