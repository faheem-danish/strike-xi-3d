/**
 * STRIKE XI — effect-budget tier tables (design §2.8).
 * Resolves the spec's TBD numeric budgets into concrete constants.
 * Every scene consumes these values; nothing hard-codes particle counts.
 */

export type DeviceTier = "high" | "medium" | "low";

export interface TierBudget {
  /** Max device pixel ratio passed to the R3F Canvas. */
  maxDpr: number;
  /** Minimum DPR the adaptive governor may step down to. */
  minDpr: number;
  heroParticles: number;
  stadiumParticles: number;
  /** Ball sphere segments (width x height / 2). */
  ballSegments: [number, number];
  /** Shadow map size for the key light. */
  shadowMapSize: number;
  /** Scroll-reveal pin length in viewport heights. */
  revealPinVh: number;
  /** Custom desktop cursor enabled. */
  customCursor: boolean;
  /** Stadium parallax layer count. */
  stadiumLayers: number;
}

export const TIER_BUDGETS: Record<DeviceTier, TierBudget> = {
  high: {
    maxDpr: 2,
    minDpr: 1,
    heroParticles: 900,
    stadiumParticles: 400,
    ballSegments: [96, 48],
    shadowMapSize: 2048,
    revealPinVh: 550,
    customCursor: true,
    stadiumLayers: 3,
  },
  medium: {
    maxDpr: 1.5,
    minDpr: 0.75,
    heroParticles: 450,
    stadiumParticles: 200,
    ballSegments: [64, 32],
    shadowMapSize: 1024,
    revealPinVh: 400,
    customCursor: true,
    stadiumLayers: 3,
  },
  low: {
    maxDpr: 1.25,
    minDpr: 0.6,
    heroParticles: 250,
    stadiumParticles: 120,
    ballSegments: [48, 24],
    shadowMapSize: 1024,
    revealPinVh: 300,
    customCursor: false,
    stadiumLayers: 2,
  },
};

/** Global numeric budgets (design §2.8.1). */
export const BUDGETS = {
  /** Largest Contentful Paint target on capable desktop. */
  lcpSeconds: 2.5,
  /** Cumulative Layout Shift ceiling. */
  cls: 0.05,
  /** Initial route JavaScript (gzipped), excluding the lazy 3D chunk. */
  initialJsKb: 250,
  /** Lazy 3D chunk ceiling (gzipped). */
  threeChunkKb: 700,
  /** Total JS after hero interaction (gzipped). */
  totalJsKb: 950,
  /** GLB model ceilings — procedural path is exempt (in-memory geometry). */
  batGlbMb: 2.0,
  ballGlbMb: 1.0,
  /** Hero-scene texture memory ceiling. */
  textureMemoryMb: 40,
  /** Asset load timeout before the procedural fallback mounts. */
  assetTimeoutMs: 8000,
} as const;

/** Frame-time governor: step DPR down when the rolling average exceeds this. */
export const FRAME_GOVERNOR = {
  /** Frame delta (ms) considered a sustained miss. */
  slowFrameMs: 22,
  /** Consecutive slow frames before stepping DPR down. */
  slowFrameWindow: 60,
  /** DPR step per downgrade. */
  dprStep: 0.25,
} as const;