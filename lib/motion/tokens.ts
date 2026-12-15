/**
 * STRIKE XI — centralized motion tokens (TASK-041).
 * No ad-hoc durations or easings anywhere else in the codebase.
 */

export const EASE = {
  /** Primary cinematic ease — fast start, long settle. */
  outExpo: "expo.out",
  /** Standard UI ease. */
  outQuart: "power3.out",
  /** Symmetric transitions. */
  inOutQuart: "power3.inOut",
} as const;

export const DUR = {
  /** Micro interactions. */
  micro: 0.3,
  /** Standard reveals. */
  standard: 0.8,
  /** Cinematic moments (loader handoff, section transitions). */
  cinematic: 1.2,
} as const;

/** Text reveal stagger (seconds per char/word). */
export const STAGGER = {
  char: 0.028,
  word: 0.045,
} as const;