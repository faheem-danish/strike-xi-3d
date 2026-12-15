import type { AnnotationId } from "@/lib/content";

type Coordinate = [x: number, y: number, z: number];
type Framing = [desktopX: number, desktopY: number, mobileX: number, mobileY: number];

interface Pose {
  position: Coordinate;
  rotation: Coordinate;
  scale: number;
}

interface CameraKeyframe {
  at: number;
  camera: Coordinate;
  target: Coordinate;
  framing: Framing;
  fov: number;
  bat: Pose;
  ball: Pose;
  annotation?: AnnotationId;
}

function pose(position: Coordinate, rotation: Coordinate, scale = 1): Pose {
  return { position, rotation, scale };
}

// Screen coordinates are viewport fractions. The camera looks at each product
// before this framing offset opens space for the editorial copy.
export const REVEAL_KEYFRAMES: readonly CameraKeyframe[] = [
  {
    at: 0,
    camera: [0.11, 0.03, 1.3],
    target: [0, -0.115, 0],
    framing: [0.755, 0.54, 0.55, 0.68],
    fov: 32,
    bat: pose([0, 0, 0], [-0.08, -0.09, -0.73]),
    ball: pose([0.28, -0.29, 0.16], [0.44, 0.5, -0.45], 1.18),
  },
  {
    at: 0.15,
    camera: [-0.05, 0.01, 1.34],
    target: [0, -0.119, 0],
    framing: [0.66, 0.54, 0.57, 0.53],
    fov: 33,
    bat: pose([0, 0, 0], [0.04, 0.16, -0.2]),
    ball: pose([0.2, -0.43, 0.06], [0.5, 1.7, -0.4], 0.84),
  },
  {
    at: 0.29,
    camera: [0.35, -0.02, 0.79],
    target: [0, -0.16, -0.01],
    framing: [0.685, 0.54, 0.59, 0.53],
    fov: 31,
    bat: pose([0, 0, 0], [0.04, 1.55, 0.04]),
    ball: pose([0.51, -0.51, -0.13], [0.6, 2.55, -0.25], 0.06),
  },
  {
    at: 0.43,
    camera: [0.06, -0.17, 0.47],
    target: [-0.01, -0.15, 0.012],
    framing: [0.685, 0.53, 0.62, 0.50],
    fov: 29,
    bat: pose([0, 0, 0], [0, 0.07, -0.15]),
    ball: pose([0.61, -0.48, -0.13], [0.6, 3.1, -0.25], 0.06),
    annotation: "willow",
  },
  {
    at: 0.57,
    camera: [0.26, -0.29, 0.57],
    target: [-0.02, -0.345, 0],
    framing: [0.655, 0.53, 0.58, 0.52],
    fov: 31,
    bat: pose([0, 0, 0], [0.05, -0.66, 0.13]),
    ball: pose([0.61, -0.48, -0.13], [0.7, 3.62, -0.3], 0.06),
    annotation: "sweetSpot",
  },
  {
    at: 0.71,
    camera: [-0.11, 0.235, 0.47],
    target: [0.01, 0.175, 0],
    framing: [0.675, 0.51, 0.58, 0.48],
    fov: 28,
    bat: pose([0, 0, 0], [-0.08, 0.34, -0.16]),
    ball: pose([0.53, -0.42, -0.1], [0.65, 4.42, -0.18], 0.1),
    annotation: "grip",
  },
  {
    at: 0.86,
    camera: [0.17, 0.04, 0.68],
    target: [0.13, -0.15, 0.082],
    framing: [0.67, 0.53, 0.56, 0.53],
    fov: 30,
    bat: pose([-0.045, 0.07, -0.2], [-0.08, 0.52, 0.3], 0.71),
    ball: pose([0.13, -0.15, 0.09], [0.7, 5.6, -0.2], 1.98),
  },
  {
    at: 1,
    camera: [0.1, -0.02, 1.14],
    target: [0.04, -0.13, 0.02],
    framing: [0.64, 0.56, 0.56, 0.51],
    fov: 34,
    bat: pose([-0.07, 0.03, -0.035], [-0.02, 0.14, -0.3], 0.94),
    ball: pose([0.25, -0.305, 0.14], [0.6, 6.85, -0.25], 1.23),
  },
];

const annotationFrames = REVEAL_KEYFRAMES.filter((frame) => frame.annotation);

export function makeChoreographySample() {
  return {
    camera: [0, 0, 0] as Coordinate,
    target: [0, 0, 0] as Coordinate,
    framing: [0, 0, 0, 0] as Framing,
    fov: 32,
    bat: pose([0, 0, 0], [0, 0, 0]),
    ball: pose([0, 0, 0], [0, 0, 0]),
    annotationOpacity: { willow: 0, sweetSpot: 0, grip: 0, balance: 0 },
  };
}

function smoothstep(value: number) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

function blendTuple(out: number[], start: number[], end: number[], t: number) {
  for (let i = 0; i < out.length; i++) {
    out[i] = start[i]! + (end[i]! - start[i]!) * t;
  }
}

function blendPose(out: Pose, start: Pose, end: Pose, t: number) {
  blendTuple(out.position, start.position, end.position, t);
  blendTuple(out.rotation, start.rotation, end.rotation, t);
  out.scale = start.scale + (end.scale - start.scale) * t;
}

export function sampleChoreography(
  progress: number,
  out: ReturnType<typeof makeChoreographySample>,
) {
  let index = 0;
  while (
    index < REVEAL_KEYFRAMES.length - 2 &&
    progress > REVEAL_KEYFRAMES[index + 1]!.at
  ) {
    index++;
  }
  const start = REVEAL_KEYFRAMES[index]!;
  const end = REVEAL_KEYFRAMES[index + 1]!;
  const t = smoothstep((progress - start.at) / (end.at - start.at));
  blendTuple(out.camera, start.camera, end.camera, t);
  blendTuple(out.target, start.target, end.target, t);
  blendTuple(out.framing, start.framing, end.framing, t);
  out.fov = start.fov + (end.fov - start.fov) * t;
  blendPose(out.bat, start.bat, end.bat, t);
  blendPose(out.ball, start.ball, end.ball, t);

  for (const frame of annotationFrames) {
    const distance = Math.abs(frame.at - progress);
    out.annotationOpacity[frame.annotation!] = 1 - smoothstep((distance - 0.035) / 0.047);
  }
}

