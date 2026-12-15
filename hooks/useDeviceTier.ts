"use client";

/**
 * Device tier resolution (TASK-022, design §2.8.3).
 * Resolves high/medium/low from coarse pointer, viewport width,
 * hardwareConcurrency and deviceMemory. Stable for the session.
 */

import { useEffect, useState } from "react";
import type { DeviceTier } from "@/lib/budgets";

let cached: DeviceTier | null = null;

export function resolveDeviceTier(): DeviceTier {
  if (cached) return cached;
  if (typeof window === "undefined") return "high";

  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 8;
  const width = window.innerWidth;
  const coarse = window.matchMedia("(pointer: coarse)").matches;

  let score = 0;
  if (cores >= 8) score += 2;
  else if (cores >= 4) score += 1;
  if (memory >= 8) score += 2;
  else if (memory >= 4) score += 1;
  if (width >= 1024) score += 1;
  if (coarse) score -= 1;

  cached = score >= 4 ? "high" : score >= 2 ? "medium" : "low";
  return cached;
}

export function useDeviceTier(): DeviceTier {
  const [tier, setTier] = useState<DeviceTier>("high");
  useEffect(() => {
    setTier(resolveDeviceTier());
  }, []);
  return tier;
}