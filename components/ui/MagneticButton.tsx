"use client";

/**
 * Magnetic button primitive (TASK-042, REQ-HERO-07).
 * Motion `useSpring` on pointer-proximity delta (max ~8px, radius ~96px).
 * Renders a real in-page anchor; magnetic effect disabled on touch
 * devices and under reduced motion (button stays fully operable).
 */

import { useRef, type ReactNode } from "react";
import { motion, useSpring } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { SectionId } from "@/lib/content";
import { useSectionNav } from "@/hooks/useSectionNav";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export interface MagneticButtonProps {
  target: SectionId;
  children: ReactNode;
  variant?: "primary" | "secondary";
  className?: string;
}

export default function MagneticButton({
  target,
  children,
  variant = "primary",
  className = "",
}: MagneticButtonProps) {
  const navigate = useSectionNav();
  const reducedMotion = useReducedMotion();
  const ref = useRef<HTMLAnchorElement>(null);
  const bound = useRef(false);

  const x = useSpring(0, { stiffness: 180, damping: 16, mass: 0.4 });
  const y = useSpring(0, { stiffness: 180, damping: 16, mass: 0.4 });

  const handleMove = (event: React.PointerEvent<HTMLAnchorElement>) => {
    if (reducedMotion || event.pointerType === "touch" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = event.clientX - cx;
    const dy = event.clientY - cy;
    const dist = Math.hypot(dx, dy);
    const radius = 96;
    if (dist < radius) {
      bound.current = true;
      x.set(Math.max(-8, Math.min(8, dx * 0.35)));
      y.set(Math.max(-8, Math.min(8, dy * 0.35)));
    } else if (bound.current) {
      bound.current = false;
      x.set(0);
      y.set(0);
    }
  };

  const handleLeave = () => {
    bound.current = false;
    x.set(0);
    y.set(0);
  };

  const base =
    "group relative inline-flex min-h-12 items-center justify-center gap-3 px-8 py-4 " +
    "font-mono text-xs uppercase tracking-widest2 transition-colors duration-300";
  const styles =
    variant === "primary"
      ? "bg-lime text-obsidian hover:bg-offwhite"
      : "border border-offwhite/25 text-offwhite hover:border-lime hover:text-lime";

  return (
    <motion.a
      ref={ref}
      href={`#${target}`}
      className={`${base} ${styles} ${className}`}
      style={{ x, y }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      onClick={(event) => {
        event.preventDefault();
        navigate(target);
      }}
    >
      {children}
      <ArrowUpRight size={17} aria-hidden />
    </motion.a>
  );
}
