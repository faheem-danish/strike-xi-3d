"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { MathUtils, PerspectiveCamera, Vector2, Vector3, type Group } from "three";
import CricketBat from "@/components/three/models/CricketBat";
import CricketBall from "@/components/three/models/CricketBall";
import StudioLightingRig from "@/components/three/shared/StudioLightingRig";
import {
  makeChoreographySample,
  sampleChoreography,
} from "@/lib/three/choreography";
import { TIER_BUDGETS, type DeviceTier } from "@/lib/budgets";
import type { AnnotationId } from "@/lib/content";
import { useDeviceTier } from "@/hooks/useDeviceTier";
import { BAT_HOTSPOTS } from "@/lib/three/profiles";

const BAT_LABELS = [
  ["willow", BAT_HOTSPOTS.branding],
  ["sweetSpot", BAT_HOTSPOTS.sweetSpot],
  ["grip", BAT_HOTSPOTS.grip],
] as const;

interface RevealSceneProps {
  progressRef: RefObject<number>;
  annotationRefs: RefObject<Record<AnnotationId, HTMLDivElement | null>>;
  requestFrame: RefObject<(() => void) | null>;
  frameloop: "demand" | "never";
  onReady: () => void;
}

function Choreography({
  progressRef,
  annotationRefs,
  requestFrame,
  onReady,
  tier,
}: Omit<RevealSceneProps, "frameloop"> & { tier: DeviceTier }) {
  const bat = useRef<Group>(null);
  const ball = useRef<Group>(null);
  const pointer = useMemo(() => new Vector2(), []);
  const drift = useMemo(() => new Vector2(), []);
  const anchor = useMemo(() => new Vector3(), []);
  const sample = useMemo(makeChoreographySample, []);
  const rendered = useRef(false);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    requestFrame.current = invalidate;
    return () => {
      requestFrame.current = null;
    };
  }, [invalidate, requestFrame]);

  useEffect(() => {
    if (tier === "low") return;

    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse" || progressRef.current > 0.35) return;
      pointer.set(
        2 * (event.clientX / window.innerWidth - 0.5),
        2 * (event.clientY / window.innerHeight - 0.5),
      );
      invalidate();
    }
    const center = () => {
      pointer.set(0, 0);
      invalidate();
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", center);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", center);
    };
  }, [invalidate, pointer, progressRef, tier]);

  useFrame(({ camera, size }, delta) => {
    if (!(camera instanceof PerspectiveCamera) || !bat.current || !ball.current) return;
    if (size.width === 0 || size.height === 0) return;

    const progress = progressRef.current;
    const mobile = size.width < 780;
    sampleChoreography(progress, sample);

    const entrance = 1 - MathUtils.smoothstep(progress, 0.015, 0.16);
    const parallax = (mobile ? 0 : 0.85) * (1 - MathUtils.smoothstep(progress, 0.15, 0.35));
    const closeup = MathUtils.smoothstep(progress, 0.27, 0.43) *
      (1 - MathUtils.smoothstep(progress, 0.86, 1));
    const distanceScale = mobile ? 1.14 + 0.18 * closeup : 1;
    drift.lerp(pointer, 1 - Math.exp(-Math.min(delta, 0.05) * 5));
    if (parallax > 0 && drift.distanceToSquared(pointer) > 0.0001) invalidate();

    camera.position.set(
      sample.camera[0] + drift.x * 0.07 * parallax,
      sample.camera[1] - drift.y * 0.04 * parallax,
      sample.camera[2] * distanceScale,
    );
    camera.lookAt(...sample.target);
    camera.fov = sample.fov;

    const frameX = sample.framing[mobile ? 2 : 0];
    const frameY = sample.framing[mobile ? 3 : 1];
    camera.setViewOffset(
      size.width,
      size.height,
      (0.5 - frameX) * size.width,
      (0.5 - frameY) * size.height,
      size.width,
      size.height,
    );

    bat.current.position.set(...sample.bat.position);
    bat.current.position.x += entrance * (mobile ? 0.055 : 0.14);
    bat.current.position.y -= entrance * 0.045;
    bat.current.rotation.set(...sample.bat.rotation);
    bat.current.rotation.z -= entrance * 0.14;
    bat.current.scale.setScalar(sample.bat.scale);

    ball.current.position.set(...sample.ball.position);
    if (mobile) ball.current.position.x *= 0.6;
    ball.current.rotation.set(
      sample.ball.rotation[0],
      sample.ball.rotation[1] + drift.x * parallax * 0.13,
      sample.ball.rotation[2],
    );
    ball.current.scale.setScalar(sample.ball.scale);
    ball.current.visible = sample.ball.scale > 0.07;

    camera.updateMatrixWorld();
    bat.current.updateWorldMatrix(true, false);
    for (const [annotation, point] of BAT_LABELS) {
      const element = annotationRefs.current[annotation];
      if (!element) continue;
      const opacity = sample.annotationOpacity[annotation];
      element.style.opacity = opacity.toFixed(3);
      element.style.translate = "0 " + ((1 - opacity) * 9).toFixed(1) + "px";

      if (size.width >= 900 && opacity > 0) {
        anchor.set(point.x * 0.01, point.y * 0.01, point.z * 0.01);
        anchor.applyMatrix4(bat.current.matrixWorld).project(camera);
        const x = Math.min(size.width - 235, (anchor.x * 0.5 + 0.5) * size.width);
        const y = MathUtils.clamp((0.5 - anchor.y * 0.5) * size.height, 92, size.height - 76);
        element.style.left = x.toFixed(1) + "px";
        element.style.top = y.toFixed(1) + "px";
        element.style.right = "auto";
        element.style.bottom = "auto";
      } else if (size.width < 900) {
        element.style.left = "";
        element.style.top = "";
        element.style.right = "";
        element.style.bottom = "";
      }
    }

    if (!rendered.current) {
      rendered.current = true;
      onReady();
    }
  });

  return (
    <>
      <StudioLightingRig tier={tier} shadowExtent={1.3} />
      <group ref={bat}>
        <CricketBat />
      </group>
      <group ref={ball}>
        <CricketBall tier={tier} />
      </group>
      {tier !== "low" ? (
        <mesh position={[0, -0.59, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[3, 3]} />
          <shadowMaterial opacity={0.23} depthWrite={false} />
        </mesh>
      ) : null}
    </>
  );
}

export default function RevealScene(props: RevealSceneProps) {
  const tier = useDeviceTier();

  return (
    <Canvas
      frameloop={props.frameloop}
      shadows={tier === "low" ? false : "percentage"}
      dpr={[1, Math.min(TIER_BUDGETS[tier].maxDpr, 1.5)]}
      camera={{ position: [0.11, 0.03, 1.3], fov: 32, near: 0.035, far: 9 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      aria-hidden
    >
      <Choreography {...props} tier={tier} />
    </Canvas>
  );
}

