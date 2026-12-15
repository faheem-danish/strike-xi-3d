"use client";

import { useEffect, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { PerspectiveCamera, Vector3, type Group } from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import CricketBat from "@/components/three/models/CricketBat";
import StudioLightingRig from "@/components/three/shared/StudioLightingRig";
import { useHotspotProjection, type HotspotAnchor } from "@/hooks/useHotspotProjection";
import { useDeviceTier } from "@/hooks/useDeviceTier";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { BAT_HOTSPOTS } from "@/lib/three/profiles";
import { TIER_BUDGETS, type DeviceTier } from "@/lib/budgets";
import type { AnnotationId } from "@/lib/content";

const INITIAL_POSITION: [number, number, number] = [0.1, -0.07, 1.43];
const INITIAL_TARGET: [number, number, number] = [0, -0.124, 0.008];
const MIN_DISTANCE = 0.48;
const MAX_DISTANCE = 1.88;

const ANCHOR_POINTS = {
  willow: BAT_HOTSPOTS.branding,
  sweetSpot: BAT_HOTSPOTS.sweetSpot,
  grip: BAT_HOTSPOTS.grip,
  balance: BAT_HOTSPOTS.edges,
};

const HOTSPOT_ANCHORS: HotspotAnchor[] = Object.entries(ANCHOR_POINTS).map(
  ([id, point]) => ({ id, position: [point.x * 0.01, point.y * 0.01, point.z * 0.01] }),
);

export type ViewerCommand =
  | { type: "left" | "right" | "up" | "down" | "zoomIn" | "zoomOut" | "reset" }
  | { type: "focus"; hotspot: AnnotationId };

interface ViewerSceneProps {
  hotspotElements: RefObject<Record<string, HTMLDivElement | null>>;
  command: ViewerCommand | null;
  frameloop: "demand" | "never";
  onReady: () => void;
}

interface CameraMove {
  elapsed: number;
  fromPosition: Vector3;
  fromTarget: Vector3;
  toPosition: Vector3;
  toTarget: Vector3;
}

function Controls({
  bat,
  command,
}: {
  bat: RefObject<Group | null>;
  command: ViewerCommand | null;
}) {
  const controls = useRef<OrbitControlsImpl>(null);
  const move = useRef<CameraMove | null>(null);
  const { gl, camera, invalidate } = useThree();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = gl.domElement;
    canvas.style.touchAction = "pan-y";

    // A regular wheel gesture scrolls the page. Shift-wheel, pinch and the
    // visible controls engage the inspection camera.
    const allowPageScroll = (event: WheelEvent) => {
      if (!event.shiftKey) event.stopImmediatePropagation();
    };
    canvas.addEventListener("wheel", allowPageScroll, { capture: true, passive: true });
    return () => canvas.removeEventListener("wheel", allowPageScroll, true);
  }, [gl]);

  useEffect(() => {
    const orbit = controls.current;
    if (!orbit || !command) return;
    move.current = null;

    switch (command.type) {
      case "left":
        orbit.setAzimuthalAngle(orbit.getAzimuthalAngle() - 0.32);
        break;
      case "right":
        orbit.setAzimuthalAngle(orbit.getAzimuthalAngle() + 0.32);
        break;
      case "up":
        orbit.setPolarAngle(orbit.getPolarAngle() - 0.17);
        break;
      case "down":
        orbit.setPolarAngle(orbit.getPolarAngle() + 0.17);
        break;
      case "zoomIn":
        orbit.dollyIn(0.79);
        break;
      case "zoomOut":
        orbit.dollyOut(0.79);
        break;
      case "focus":
      case "reset": {
        const target = new Vector3(...INITIAL_TARGET);
        const position = new Vector3(...INITIAL_POSITION);
        if (command.type === "focus") {
          const point = ANCHOR_POINTS[command.hotspot];
          target.set(point.x * 0.01, point.y * 0.01, point.z * 0.01);
          bat.current?.localToWorld(target);
          const side = command.hotspot === "balance";
          position.copy(target).add(new Vector3(side ? 0.52 : 0.09, 0.06, side ? 0.57 : 0.78));
        }

        if (reducedMotion) {
          orbit.target.copy(target);
          camera.position.copy(position);
          orbit.update();
        } else {
          move.current = {
            elapsed: 0,
            fromPosition: camera.position.clone(),
            fromTarget: orbit.target.clone(),
            toPosition: position,
            toTarget: target,
          };
        }
        break;
      }
    }
    invalidate();
  }, [bat, camera, command, invalidate, reducedMotion]);

  useFrame((_, delta) => {
    const active = move.current;
    const orbit = controls.current;
    if (!active || !orbit) return;
    active.elapsed += Math.min(delta, 0.06);
    const progress = Math.min(1, active.elapsed / 0.54);
    const t = 1 - Math.pow(1 - progress, 3);
    camera.position.lerpVectors(active.fromPosition, active.toPosition, t);
    orbit.target.lerpVectors(active.fromTarget, active.toTarget, t);
    orbit.update();
    if (progress < 1) invalidate();
    else move.current = null;
  }, -0.5);

  return (
    <OrbitControls
      ref={controls}
      domElement={gl.domElement}
      target={INITIAL_TARGET}
      enablePan={false}
      enableDamping={!reducedMotion}
      dampingFactor={0.105}
      rotateSpeed={0.8}
      zoomSpeed={0.72}
      minDistance={MIN_DISTANCE}
      maxDistance={MAX_DISTANCE}
      minPolarAngle={Math.PI * 0.2}
      maxPolarAngle={Math.PI * 0.79}
      onStart={() => {
        move.current = null;
      }}
    />
  );
}

function Stage({
  hotspotElements,
  command,
  onReady,
  tier,
}: Omit<ViewerSceneProps, "frameloop"> & { tier: DeviceTier }) {
  const bat = useRef<Group>(null);
  const rendered = useRef(false);
  const { camera, invalidate, size } = useThree();
  const narrow = size.width < 520;

  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    camera.fov = narrow ? 44 : 35;
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, invalidate, narrow]);

  useHotspotProjection({ anchors: HOTSPOT_ANCHORS, object: bat, elements: hotspotElements });

  useFrame(() => {
    if (rendered.current) return;
    rendered.current = true;
    onReady();
  });

  return (
    <>
      <StudioLightingRig tier={tier} shadowExtent={1.05} />
      <group ref={bat} rotation={[0.03, 0.07, -0.15]}>
        <CricketBat />
      </group>
      {tier !== "low" ? (
        <ContactShadows
          position={[0, -0.585, 0]}
          scale={1.65}
          resolution={256}
          frames={1}
          blur={2.4}
          far={0.85}
          opacity={0.39}
          color="#0a0a07"
        />
      ) : null}
      <Controls bat={bat} command={command} />
    </>
  );
}

export default function ViewerScene({ frameloop, ...props }: ViewerSceneProps) {
  const tier = useDeviceTier();

  return (
    <Canvas
      frameloop={frameloop}
      shadows={tier === "low" ? false : "percentage"}
      dpr={[1, Math.min(TIER_BUDGETS[tier].maxDpr, 1.6)]}
      camera={{ position: INITIAL_POSITION, fov: 35, near: 0.035, far: 9 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      aria-hidden
    >
      <Stage {...props} tier={tier} />
    </Canvas>
  );
}

