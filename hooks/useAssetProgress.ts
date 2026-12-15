"use client";

/**
 * Asset-progress React binding (TASK-026).
 * Returns the live { phase, ratio } from the weighted progress store.
 */

import { useSyncExternalStore } from "react";
import {
  getProgressServerSnapshot,
  getProgressSnapshot,
  subscribeProgress,
  type ProgressState,
} from "@/lib/progress-store";

export function useAssetProgress(): ProgressState {
  return useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getProgressServerSnapshot,
  );
}