"use client";

/**
 * In-page navigation controller (TASK-040, REQ-NAV-02).
 * All anchor navigation flows through here: Lenis smooth scroll with
 * native mid-flight retargeting; instant jump under reduced motion.
 */

import { useCallback } from "react";
import type { SectionId } from "@/lib/content";
import { useMotionSystem } from "@/components/providers/MotionProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export function useSectionNav() {
  const motion = useMotionSystem();
  const reducedMotion = useReducedMotion();

  return useCallback(
    (id: SectionId | "top") => {
      if (typeof document === "undefined") return;
      const el =
        id === "top" ? document.body : document.getElementById(id);
      if (!el) return;

      if (reducedMotion || !motion?.lenis) {
        el.scrollIntoView({ behavior: "auto", block: "start" });
        return;
      }
      motion.scrollTo(el);
    },
    [motion, reducedMotion],
  );
}