"use client";

/**
 * Cinematic loader (TASK-025, REQ-LOAD-01..05).
 * State machine Idle → Loading → Complete|Degraded → Transitioning →
 * Hidden. Real weighted progress only (fonts / hero scene / images) —
 * no artificial delays. Cinematic handoff: wordmark chars exit upward,
 * the seam line sweeps into a lime wipe, then the hero reveal begins.
 * Reduced motion: static wordmark + numeric progress + quick fade.
 */

import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/motion/gsap";
import { DUR, EASE } from "@/lib/motion/tokens";
import { useAssetProgress } from "@/hooks/useAssetProgress";
import {
  markProgress,
  startProgress,
} from "@/lib/progress-store";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { BUDGETS } from "@/lib/budgets";
import { brand } from "@/lib/content";

type Phase = "idle" | "loading" | "complete" | "degraded" | "hidden";

/** Dispatched when the loader hands off to the hero (REQ-HERO-06). */
export const LOADER_HANDOFF_EVENT = "strike-xi:handoff";

export default function Loader() {
  const progress = useAssetProgress();
  const reducedMotion = useReducedMotion();
  const overlayRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const wipeRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const phaseRef = useRef<Phase>("idle");
  phaseRef.current = phase;

  // Kick off the real progress sources on mount.
  useEffect(() => {
    startProgress();

    // Fonts (weight 20%).
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => markProgress("fonts"));
    } else {
      markProgress("fonts");
    }

    // Critical above-fold images (weight 20%) — real window load.
    if (document.readyState === "complete") {
      markProgress("images");
    } else {
      window.addEventListener("load", () => markProgress("images"), { once: true });
    }

    // Safety valve only (never an artificial delay): if anything stalls
    // past the asset timeout, complete as degraded so the loader never sticks.
    const timeout = window.setTimeout(
      () => markProgress("scene", true),
      BUDGETS.assetTimeoutMs,
    );
    return () => window.clearTimeout(timeout);
  }, []);

  // Loading → Complete/Degraded.
  useEffect(() => {
    if (phaseRef.current === "idle" && (progress.phase === "complete" || progress.phase === "degraded")) {
      setPhase(progress.phase);
    }
  }, [progress.phase]);

  // Cinematic handoff timeline.
  useGSAP(
    () => {
      if (phase !== "complete" && phase !== "degraded") return;
      const overlay = overlayRef.current;
      if (!overlay) return;

      if (reducedMotion) {
        // Minimal: quick fade, no choreography.
        gsap.to(overlay, {
          opacity: 0,
          duration: 0.2,
          onComplete: () => {
            window.dispatchEvent(new CustomEvent(LOADER_HANDOFF_EVENT));
            setPhase("hidden");
          },
        });
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          window.dispatchEvent(new CustomEvent(LOADER_HANDOFF_EVENT));
          setPhase("hidden");
        },
      });
      tl.to(wordmarkRef.current?.querySelectorAll("span") ?? [], {
        yPercent: -120,
        opacity: 0,
        duration: 0.55,
        stagger: 0.04,
        ease: EASE.outExpo,
      })
        .fromTo(
          wipeRef.current,
          { scaleY: 0, transformOrigin: "top center" },
          { scaleY: 1, duration: 0.5, ease: "power3.inOut" },
          "-=0.15",
        )
        .to(
          overlay,
          {
            clipPath: "inset(0 0 100% 0)",
            duration: DUR.cinematic,
            ease: EASE.inOutQuart,
          },
          "-=0.1",
        );
    },
    { dependencies: [phase, reducedMotion] },
  );

  if (phase === "hidden") return null;

  const pct = Math.round(progress.ratio * 100);

  return (
    <div
      ref={overlayRef}
      className="loader-overlay fixed inset-0 z-50 flex flex-col items-center justify-center bg-obsidian"
      role="status"
      aria-label={`Loading ${brand.name}`}
      data-testid="loader"
    >
      {/* Wordmark — staggered chars */}
      <div ref={wordmarkRef} className="overflow-hidden">
        <p className="type-display text-4xl sm:text-6xl" aria-hidden>
          {Array.from(brand.name).map((ch, i) => (
            <span
              key={i}
              className={`inline-block ${ch === " " ? "w-4" : ""} ${
                i >= 7 ? "text-lime" : ""
              }`}
            >
              {ch === " " ? "\u00A0" : ch}
            </span>
          ))}
        </p>
      </div>

      {/* Seam-inspired progress — twin stitch line filling left→right */}
      <div className="mt-10 w-56 sm:w-72" aria-hidden>
        <div className="relative h-[3px] bg-offwhite/10">
          <div
            className="absolute inset-y-0 left-0 bg-lime transition-[width] duration-300 ease-out"
            style={{ width: `${pct}%` }}
            data-testid="loader-progress"
          />
          {/* Stitch ticks */}
          <div className="absolute inset-0 flex justify-between">
            {Array.from({ length: 24 }).map((_, i) => (
              <span key={i} className="h-full w-px -skew-x-12 bg-obsidian/60" />
            ))}
          </div>
        </div>
        <div className="mt-3 flex justify-between">
          <span className="type-annotation">{brand.name}</span>
          <span className="type-annotation text-offwhite" data-testid="loader-pct">
            {pct}%
          </span>
        </div>
      </div>

      {/* Lime wipe element */}
      <div ref={wipeRef} className="absolute inset-0 hidden bg-lime" aria-hidden />
    </div>
  );
}