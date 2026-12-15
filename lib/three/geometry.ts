/**
 * Procedural equipment geometry in metres. Blade normals follow the lofted
 * profile; the six rows of ball stitching share one indexed geometry.
 */

import * as THREE from "three";
import { BAT_PROFILE, BLADE_STATIONS, BALL_PROFILE, type BladeStation } from "./profiles";

const CM = 0.01;
const TURN = Math.PI * 2;
const SEAM_PROFILE = [
  [-1, -0.15], [-0.86, 0.27], [-0.70, 0.67], [-0.42, 0.86], [-0.24, 0.90],
  [-0.09, 1], [0, 0.62], [0.09, 1], [0.24, 0.90], [0.42, 0.86],
  [0.70, 0.67], [0.86, 0.27], [1, -0.15],
] as const;

function sampleBlade(t: number): BladeStation {
  let i = 0;
  while (i < BLADE_STATIONS.length - 2 && t > BLADE_STATIONS[i + 1]!.t) i++;
  const a = BLADE_STATIONS[i]!;
  const b = BLADE_STATIONS[i + 1]!;
  const previous = BLADE_STATIONS[Math.max(0, i - 1)]!;
  const next = BLADE_STATIONS[Math.min(BLADE_STATIONS.length - 1, i + 2)]!;
  const span = b.t - a.t;
  const p = (t - a.t) / span;
  const p2 = p * p;
  const p3 = p2 * p;

  const interpolate = (key: Exclude<keyof BladeStation, "t">) => {
    const startSlope = span * (b[key] - previous[key]) / (b.t - previous.t);
    const endSlope = span * (next[key] - a[key]) / (next.t - a.t);
    return (2 * p3 - 3 * p2 + 1) * a[key]
      + (p3 - 2 * p2 + p) * startSlope
      + (-2 * p3 + 3 * p2) * b[key]
      + (p3 - p2) * endSlope;
  };

  return {
    t,
    width: interpolate("width"),
    edgeDepth: interpolate("edgeDepth"),
    spineDepth: interpolate("spineDepth"),
    cornerRadius: interpolate("cornerRadius"),
    bow: interpolate("bow"),
  };
}

function signedPow(value: number, power: number) {
  return Math.sign(value) * Math.pow(Math.abs(value), power);
}

function bevelPower(station: BladeStation) {
  return 0.36 + station.cornerRadius * 0.19;
}

function bladeSection(theta: number, station: BladeStation) {
  const power = bevelPower(station);
  const across = signedPow(Math.cos(theta), power);
  const height = signedPow(Math.sin(theta), power);
  const backSpine = Math.max(0, -height) ** 2 * Math.max(0, 1 - Math.abs(across) ** 1.1);
  return {
    x: across * station.width * CM / 2,
    y: (-station.t * BAT_PROFILE.bladeLength
      + (THREE.MathUtils.smoothstep(station.t, 0.92, 1) * across ** 2 * 0.65)) * CM,
    z: (station.bow + station.edgeDepth * (height - 1) * 0.5
      - (station.spineDepth - station.edgeDepth) * backSpine) * CM,
  };
}

function indexedGeometry(vertices: number[], uvs: number[], indices: number[]): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function buildBladeGeometry(): THREE.BufferGeometry {
  const columns = BAT_PROFILE.sectionPoints;
  // Denser rings near the toe and shoulders preserve the soft rollover.
  const stations = Array.from({ length: 55 }, (_, i) => (1 - Math.cos((i / 54) * Math.PI)) / 2);
  const vertices: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (const t of stations) {
    const station = sampleBlade(t);
    for (let column = 0; column < columns; column++) {
      const point = bladeSection((column / columns) * TURN, station);
      vertices.push(point.x, point.y, point.z);
      // Project along the actual blade length to keep grain continuous across the bevels.
      uvs.push(0.47 + point.x * 7.9 - point.z * 0.94, 1 + point.y / (BAT_PROFILE.bladeLength * CM));
    }
  }

  for (let row = 0; row < stations.length - 1; row++) {
    for (let c = 0; c < columns; c++) {
      const current = row * columns + c;
      const next = row * columns + (c + 1) % columns;
      indices.push(current, next, next + columns, current, next + columns, current + columns);
    }
  }

  const caps = [0, stations.length - 1];
  for (const row of caps) {
    const centre = vertices.length / 3;
    const t = stations[row]!;
    vertices.push(0, -t * BAT_PROFILE.bladeLength * CM, -sampleBlade(t).edgeDepth * CM / 2);
    uvs.push(0.5, 1 - t);
    for (let c = 0; c < columns; c++) {
      const current = row * columns + c;
      const next = row * columns + (c + 1) % columns;
      if (row === 0) indices.push(centre, next, current);
      else indices.push(centre, current, next);
    }
  }

  return indexedGeometry(vertices, uvs, indices);
}

export function buildHandleGeometry(): THREE.CylinderGeometry {
  const handle = new THREE.CylinderGeometry(
    BAT_PROFILE.handleDiameterTop * CM / 2,
    BAT_PROFILE.handleDiameterBottom * CM / 2,
    BAT_PROFILE.handleLength * CM,
    24,
  );
  handle.scale(1, 1, 0.88);
  return handle;
}

export function buildCollarGeometry(): THREE.LatheGeometry {
  return new THREE.LatheGeometry([
    new THREE.Vector2(1.73 * CM, -0.38 * CM),
    new THREE.Vector2(BAT_PROFILE.collarDiameter * CM / 2, 0.10 * CM),
    new THREE.Vector2(1.82 * CM, 0.26 * CM),
    new THREE.Vector2(1.65 * CM, BAT_PROFILE.collarHeight * CM),
  ], 32);
}

export function buildGripGeometry(): THREE.LatheGeometry {
  const steps = BAT_PROFILE.gripRibs * 5;
  const profile = Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps;
    const rib = Math.abs(Math.sin(t * BAT_PROFILE.gripRibs * Math.PI)) ** 1.35 * 0.065;
    const flare = 0.19 * THREE.MathUtils.smoothstep(t, 0.88, 1);
    const taper = 0.12 * (1 - THREE.MathUtils.smoothstep(t, 0, 0.065));
    const radius = (BAT_PROFILE.gripDiameter * 0.5 + rib + flare - taper) * CM;
    return new THREE.Vector2(radius, t * BAT_PROFILE.gripLength * CM);
  });
  const geometry = new THREE.LatheGeometry(profile, 28);
  geometry.scale(1, 1, 0.9);
  return geometry;
}

export function buildGripCapGeometry(): THREE.LatheGeometry {
  const geometry = new THREE.LatheGeometry([
    new THREE.Vector2(1.94 * CM, -0.14 * CM),
    new THREE.Vector2(2.01 * CM, 0),
    new THREE.Vector2(1.94 * CM, 0.18 * CM),
    new THREE.Vector2(1.78 * CM, 0.25 * CM),
    new THREE.Vector2(0, 0.25 * CM),
  ], 28);
  geometry.scale(1, 1, 0.9);
  return geometry;
}

export function buildGripAccentGeometry(): THREE.CylinderGeometry {
  const radius = 1.86 * CM;
  const geometry = new THREE.CylinderGeometry(radius, radius, BAT_PROFILE.gripAccentBand * CM, 28, 1, true);
  geometry.scale(1, 1, 0.91);
  return geometry;
}

/** Screen-printed film follows the crown, including at grazing angles. */
export function buildBrandingGeometry(): THREE.PlaneGeometry {
  const width = BAT_PROFILE.decalWidth * CM;
  const length = BAT_PROFILE.decalLength * CM;
  const geometry = new THREE.PlaneGeometry(width, length, 14, 18);
  const positions = geometry.attributes.position!;
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i) - BAT_PROFILE.decalTop * CM - length / 2;
    const station = sampleBlade(-y / (BAT_PROFILE.bladeLength * CM));
    const across = Math.min(1, Math.abs(x) / (station.width * CM / 2));
    const theta = Math.acos(signedPow(across, 1 / bevelPower(station)));
    const { z } = bladeSection(theta, station);
    positions.setXYZ(i, x, y, z + 0.00036);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function sphereRadiusAt(y: number) {
  return Math.sqrt((BALL_PROFILE.radius * CM) ** 2 - (y / BALL_PROFILE.flattening) ** 2);
}

/** The ball's leather lips are separated by the dark central join. */
export function buildSeamGeometry(segments: number): THREE.LatheGeometry {
  const halfWidth = BALL_PROFILE.seamWidth * CM / 2;
  const raise = BALL_PROFILE.seamRaise * CM;
  const points = SEAM_PROFILE.map(([offset, elevation]) => {
    const y = offset * halfWidth;
    return new THREE.Vector2(sphereRadiusAt(y) + elevation * raise, y);
  });
  return new THREE.LatheGeometry(points, Math.max(72, segments));
}

function seamElevationAt(y: number) {
  const offset = y / (BALL_PROFILE.seamWidth * CM / 2);
  const higher = SEAM_PROFILE.findIndex(([station]) => station > offset);
  if (higher < 1) return 0;
  const [lowStation, lowHeight] = SEAM_PROFILE[higher - 1]!;
  const [highStation, highHeight] = SEAM_PROFILE[higher]!;
  return THREE.MathUtils.lerp(lowHeight, highHeight, (offset - lowStation) / (highStation - lowStation));
}

/** Raised cream thread can be seen in profile as the ball turns. */
export function buildStitchGeometry(segments: number): THREE.BufferGeometry {
  const count = segments >= 80 ? 46 : 39;
  const rows = BALL_PROFILE.stitchRows;
  const steps = 6;
  const sides = 5;
  const vertices: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let row = 0; row < rows; row++) {
    const lane = row - (rows - 1) / 2;
    const bandY = lane * 0.208 * CM;
    const hand = lane < 0 ? -1 : 1;
    for (let stitch = 0; stitch < count; stitch++) {
      const angle = ((stitch + (row % 2) * 0.36) / count) * TURN;
      const base = vertices.length / 3;
      for (let step = 0; step <= steps; step++) {
        const t = step / steps;
        const pathAngle = angle + (t - 0.5) * 0.097;
        const y = bandY + (t - 0.5) * 0.098 * CM * hand;
        const seamRise = seamElevationAt(y);
        const arch = Math.sin(t * Math.PI) * 0.43 - 0.11;
        const radius = sphereRadiusAt(y) + (seamRise + arch) * BALL_PROFILE.seamRaise * CM;
        const tube = (0.014 + Math.sin(t * Math.PI) * 0.014) * CM;
        for (let side = 0; side < sides; side++) {
          const axis = (side / sides) * TURN;
          const radial = radius + Math.cos(axis) * tube;
          vertices.push(Math.cos(pathAngle) * radial, y + Math.sin(axis) * tube, Math.sin(pathAngle) * radial);
          uvs.push(t, side / sides);
        }
      }
      for (let step = 0; step < steps; step++) {
        for (let side = 0; side < sides; side++) {
          const a = base + step * sides + side;
          const b = base + step * sides + (side + 1) % sides;
          indices.push(a, b, b + sides, a, b + sides, a + sides);
        }
      }
    }
  }
  return indexedGeometry(vertices, uvs, indices);
}

export function buildBallGeometry(segments: [number, number]): THREE.SphereGeometry {
  const geometry = new THREE.SphereGeometry(BALL_PROFILE.radius * CM, segments[0], segments[1]);
  geometry.scale(1, BALL_PROFILE.flattening, 1);
  return geometry;
}
