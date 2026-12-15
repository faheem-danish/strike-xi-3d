"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/motion/gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface MotionSystem {
  lenis: Lenis | null;
  scrollTo: (target: HTMLElement | number, options?: { immediate?: boolean }) => void;
  refresh: () => void;
}

const nativeMotion: MotionSystem = {
  lenis: null,
  scrollTo(target) {
    if (typeof target === "number") window.scrollTo({ top: target, behavior: "auto" });
    else target.scrollIntoView({ behavior: "auto", block: "start" });
  },
  refresh: () => ScrollTrigger.refresh(),
};

const MotionContext = createContext<MotionSystem>(nativeMotion);

export function useLenis() {
  return useContext(MotionContext).lenis;
}

export function useMotionSystem() {
  return useContext(MotionContext);
}

export default function MotionProvider({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  const [motion, setMotion] = useState(nativeMotion);

  useEffect(() => {
    if (reducedMotion || !window.matchMedia("(pointer: fine)").matches) {
      setMotion(nativeMotion);
      return;
    }
    const lenis = new Lenis({ duration: 0.84, smoothWheel: true });
    const tick = (time: number) => lenis.raf(time * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);

    setMotion({
      lenis,
      scrollTo: (target, options) => lenis.scrollTo(target, { immediate: options?.immediate }),
      refresh: nativeMotion.refresh,
    });

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [reducedMotion]);

  return <MotionContext.Provider value={reducedMotion ? nativeMotion : motion}>{children}</MotionContext.Provider>;
}
