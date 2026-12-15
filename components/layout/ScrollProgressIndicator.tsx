"use client";

/**
 * Scroll progress indicator (TASK-044, REQ-MOTION-01).
 * Hairline lime bar at the top edge; scaleX driven by the Lenis scroll
 * event through direct ref writes — zero per-frame React renders.
 */

import { useEffect, useRef } from "react";
import { useLenis } from "@/components/providers/MotionProvider";

export default function ScrollProgressIndicator() {
  const barRef = useRef<HTMLDivElement>(null);
  const lenis = useLenis();

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    const update = (progress: number) => {
      bar.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
    };

    if (lenis) {
      const onScroll = ({ progress }: { progress: number }) => update(progress);
      lenis.on("scroll", onScroll);
      return () => lenis.off("scroll", onScroll);
    }

    // Native scroll fallback (reduced motion / pre-Lenis).
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      update(max > 0 ? window.scrollY / max : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [lenis]);

  return (
    <div
      aria-hidden
      className="fixed inset-x-0 top-0 z-50 h-[2px] bg-transparent"
      data-testid="scroll-progress"
    >
      <div
        ref={barRef}
        className="h-full origin-left bg-lime"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}