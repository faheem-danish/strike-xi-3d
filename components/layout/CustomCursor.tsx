"use client";

/**
 * Custom desktop cursor (TASK-043, REQ-MOTION-06).
 * Mounted ONLY on fine pointers with motion allowed; `cursor: none`
 * applied to body only while active. Decorative (aria-hidden).
 */

import { useEffect, useRef, useState } from "react";
import { motion, useSpring } from "motion/react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const reducedMotion = useReducedMotion();
  const dotRef = useRef<HTMLDivElement>(null);
  const [pressed, setPressed] = useState(false);

  const x = useSpring(0, { stiffness: 900, damping: 60, mass: 0.2 });
  const y = useSpring(0, { stiffness: 900, damping: 60, mass: 0.2 });
  const ringX = useSpring(0, { stiffness: 220, damping: 24, mass: 0.6 });
  const ringY = useSpring(0, { stiffness: 220, damping: 24, mass: 0.6 });

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!fine || reducedMotion) return;
    setEnabled(true);
    document.body.classList.add("cursor-none");

    const onMove = (event: PointerEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
      ringX.set(event.clientX);
      ringY.set(event.clientY);
    };
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      document.body.classList.remove("cursor-none");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [reducedMotion, x, y, ringX, ringY]);

  if (!enabled) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[60]">
      <motion.div
        ref={dotRef}
        style={{ x, y }}
        className="absolute -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-lime"
      />
      <motion.div
        style={{ x: ringX, y: ringY }}
        animate={{ scale: pressed ? 0.7 : 1 }}
        transition={{ duration: 0.18 }}
        className="absolute -ml-[17px] -mt-[17px] h-[34px] w-[34px] rounded-full border border-lime/50"
      />
    </div>
  );
}