"use client";

/**
 * CapabilityProvider (TASK-022) — eagerly warms the capability probes
 * (WebGL, device tier) before the 3D sections mount and mirrors them
 * onto the document for diagnostics.
 */

import { useEffect, type ReactNode } from "react";
import { probeWebGL } from "@/hooks/useWebGLSupport";
import { resolveDeviceTier } from "@/hooks/useDeviceTier";

export default function CapabilityProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    const webgl = probeWebGL();
    const tier = resolveDeviceTier();
    const root = document.documentElement;
    root.dataset.webgl = webgl ? "true" : "false";
    root.dataset.tier = tier;
  }, []);

  return <>{children}</>;
}