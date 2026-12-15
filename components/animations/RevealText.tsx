"use client";

/**
 * Text reveal factory (TASK-041, REQ-MOTION-01) — masked line reveals
 * with per-char stagger via GSAP SplitText. Supports three start modes:
 * "mount" (immediate), "scroll" (ScrollTrigger entrance), or a numeric
 * signal (chars held masked until signal > 0 — used by the hero handoff).
 * Reduced motion: content is simply visible (no animation runs).
 */

import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { SplitText } from "gsap/SplitText";
import { gsap } from "@/lib/motion/gsap";
import { DUR, EASE, STAGGER } from "@/lib/motion/tokens";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export interface RevealTextProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  mode?: "chars" | "words" | "lines";
  className?: string;
  delay?: number;
  /** "mount" | "scroll" | numeric signal (>0 = play). */
  startWhen?: "mount" | "scroll" | number;
  id?: string;
}

export default function RevealText({
  text,
  as = "span",
  mode = "chars",
  className = "",
  delay = 0,
  startWhen = "scroll",
  id,
}: RevealTextProps) {
  const ref = useRef<HTMLElement>(null);
  const splitRef = useRef<SplitText | null>(null);
  const reducedMotion = useReducedMotion();
  const Tag = as as "span";

  // Split once per mount; revert on unmount (TASK-052 cleanup).
  useEffect(() => {
    return () => {
      splitRef.current?.revert();
      splitRef.current = null;
    };
  }, []);

  useGSAP(
    () => {
      if (reducedMotion || !ref.current) return;
      if (!splitRef.current) {
        splitRef.current = new SplitText(ref.current, {
          type: mode === "lines" ? "lines" : `${mode},lines`,
          linesClass: "reveal-mask",
        });
      }
      const split = splitRef.current;
      const targets =
        mode === "chars" ? split.chars : mode === "words" ? split.words : split.lines;
      if (!targets || targets.length === 0) return;

      if (startWhen === "scroll") {
        gsap.from(targets, {
          yPercent: 115,
          opacity: mode === "lines" ? 0 : 1,
          duration: DUR.standard,
          ease: EASE.outExpo,
          stagger: mode === "lines" ? STAGGER.word : STAGGER.char,
          delay,
          scrollTrigger: { trigger: ref.current, start: "top 88%", once: true },
        });
      } else {
        // Hold masked until the signal fires.
        gsap.set(targets, { yPercent: 115 });
        if (startWhen === "mount" || startWhen > 0) {
          gsap.to(targets, {
            yPercent: 0,
            duration: DUR.standard,
            ease: EASE.outExpo,
            stagger: mode === "lines" ? STAGGER.word : STAGGER.char,
            delay,
          });
        }
      }
    },
    { scope: ref, dependencies: [reducedMotion, mode, startWhen, delay] },
  );

  return (
    <Tag
      ref={ref as React.Ref<HTMLSpanElement>}
      id={id}
      className={`type-display ${className}`}
    >
      {text}
    </Tag>
  );
}