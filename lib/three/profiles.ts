/**
 * Equipment profiles in centimetres. The bat origin is the handle junction
 * with the face toward +z, the handle along +y and the blade along -y.
 */

export interface BladeStation {
  /** 0 = shoulder, 1 = toe. */
  t: number;
  width: number;
  edgeDepth: number;
  spineDepth: number;
  cornerRadius: number;
  bow: number;
}

/** Shaped shoulders, a low-middle swell and a full, rounded toe. */
export const BLADE_STATIONS: ReadonlyArray<BladeStation> = [
  { t: 0, width: 3.65, edgeDepth: 1.64, spineDepth: 2.35, cornerRadius: 0.45, bow: 0.03 },
  { t: 0.025, width: 4.8, edgeDepth: 2.15, spineDepth: 3.25, cornerRadius: 0.60, bow: 0.05 },
  { t: 0.062, width: 8.55, edgeDepth: 2.72, spineDepth: 4.10, cornerRadius: 0.62, bow: 0.08 },
  { t: 0.112, width: 10.48, edgeDepth: 3.04, spineDepth: 4.66, cornerRadius: 0.65, bow: 0.11 },
  { t: 0.20, width: 10.65, edgeDepth: 3.25, spineDepth: 5.15, cornerRadius: 0.69, bow: 0.14 },
  { t: 0.38, width: 10.72, edgeDepth: 3.64, spineDepth: 5.89, cornerRadius: 0.74, bow: 0.18 },
  { t: 0.56, width: 10.76, edgeDepth: 3.88, spineDepth: 6.48, cornerRadius: 0.80, bow: 0.20 },
  { t: 0.68, width: 10.74, edgeDepth: 3.88, spineDepth: 6.43, cornerRadius: 0.78, bow: 0.17 },
  { t: 0.80, width: 10.68, edgeDepth: 3.61, spineDepth: 5.25, cornerRadius: 0.71, bow: 0.12 },
  { t: 0.91, width: 10.58, edgeDepth: 3.23, spineDepth: 4.07, cornerRadius: 0.65, bow: 0.06 },
  { t: 0.977, width: 10.40, edgeDepth: 2.82, spineDepth: 3.18, cornerRadius: 0.53, bow: 0.02 },
  { t: 0.994, width: 10.12, edgeDepth: 2.68, spineDepth: 2.97, cornerRadius: 0.53, bow: 0 },
  { t: 1, width: 9.76, edgeDepth: 2.38, spineDepth: 2.63, cornerRadius: 0.48, bow: -0.04 },
];

export const BAT_PROFILE = {
  bladeLength: 55.5,
  handleLength: 29.0,
  handleDiameterTop: 2.84,
  handleDiameterBottom: 3.28,
  collarHeight: 1.45,
  collarDiameter: 3.68,
  gripLength: 26.0,
  gripDiameter: 3.50,
  gripRibs: 39,
  gripAccentBand: 0.64,
  sectionPoints: 80,
  decalWidth: 7.8,
  decalLength: 21.6,
  decalTop: 3.8,
} as const;

export const BALL_PROFILE = {
  radius: 3.6,
  flattening: 0.995,
  seamWidth: 1.25,
  seamRaise: 0.13,
  seamTiltDeg: 18,
  stitchRows: 6,
} as const;

/** Viewer anchors a few millimetres clear of the actual surfaces. */
export const BAT_HOTSPOTS = {
  sweetSpot: { x: 0, y: -32, z: 0.58 },
  edges: { x: 5.55, y: -27, z: -1.5 },
  grip: { x: 0, y: 21.5, z: 2.2 },
  branding: { x: 0, y: -12, z: 0.5 },
} as const;
