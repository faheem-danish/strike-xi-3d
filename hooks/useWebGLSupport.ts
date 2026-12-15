"use client";

/**
 * WebGL capability probe (TASK-022, design §2.2.8-1).
 * Three's renderer requires WebGL 2. Release the probe context so the
 * live canvases have the available GPU context slots.
 */

import { useEffect, useState } from "react";

let cached: boolean | null = null;

export function probeWebGL(): boolean {
  if (cached !== null) return cached;
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    cached = gl !== null;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    cached = false;
  }
  return cached;
}

export interface WebGLSupportState {
  supported: boolean;
  /** True once the probe has actually run in this session. */
  checked: boolean;
}

export function useWebGLSupport(): WebGLSupportState {
  const [state, setState] = useState<WebGLSupportState>(() => ({
    supported: cached ?? false,
    checked: cached !== null,
  }));

  useEffect(() => {
    setState({ supported: probeWebGL(), checked: true });
  }, []);

  return state;
}
