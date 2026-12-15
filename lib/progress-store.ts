/**
 * Weighted asset-progress store (TASK-026, REQ-LOAD-02/03).
 * Aggregates real loading signals only — fonts (20%), hero 3D scene
 * readiness (60%), critical above-fold images (20%). No artificial
 * floor; an errored source contributes its full weight immediately and
 * flags `degraded` so the loader can always complete (never stuck).
 */

export type ProgressSource = "fonts" | "scene" | "images";

const WEIGHTS: Record<ProgressSource, number> = {
  fonts: 0.2,
  scene: 0.6,
  images: 0.2,
};

export interface ProgressState {
  phase: "idle" | "loading" | "complete" | "degraded";
  ratio: number;
}

const values: Record<ProgressSource, number> = { fonts: 0, scene: 0, images: 0 };
let errored = false;
let started = false;
const listeners = new Set<() => void>();

function computeState(): ProgressState {
  const ratio =
    values.fonts * WEIGHTS.fonts +
    values.scene * WEIGHTS.scene +
    values.images * WEIGHTS.images;
  const complete = ratio >= 1;
  return {
    phase: !started
      ? "idle"
      : complete
        ? errored
          ? "degraded"
          : "complete"
        : "loading",
    ratio: Math.min(1, ratio),
  };
}

function emit(): void {
  const snapshot = computeState();
  stateCache = snapshot;
  for (const listener of listeners) listener();
}

let stateCache: ProgressState = { phase: "idle", ratio: 0 };

export function subscribeProgress(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getProgressSnapshot(): ProgressState {
  return stateCache;
}

/**
 * Stable server snapshot for `useSyncExternalStore` during SSR /
 * prerendering — the store only starts on the client (loader mount),
 * so the server always sees the untouched idle state. Frozen so the
 * reference is stable across renders.
 */
const SERVER_SNAPSHOT: ProgressState = Object.freeze({ phase: "idle", ratio: 0 }) as ProgressState;

export function getProgressServerSnapshot(): ProgressState {
  return SERVER_SNAPSHOT;
}

/** Begin tracking (called by the loader on mount). */
export function startProgress(): void {
  started = true;
  emit();
}

/** Mark a source complete (or errored — errors still complete it). */
export function markProgress(source: ProgressSource, isError = false): void {
  if (values[source] === 1) return;
  values[source] = 1;
  if (isError) errored = true;
  emit();
}