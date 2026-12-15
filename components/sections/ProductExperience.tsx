"use client";

import dynamic from "next/dynamic";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import VisibilityGate from "@/components/three/shared/VisibilityGate";
import SceneBoundary from "@/components/three/shared/SceneBoundary";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import type { AnnotationId } from "@/lib/content";

const RevealScene = dynamic(() => import("@/components/three/scenes/RevealScene"), {
  ssr: false,
});

type AnnotationElements = Record<AnnotationId, HTMLDivElement | null>;

interface ProductExperienceState {
  progressRef: RefObject<number>;
  annotationRefs: RefObject<AnnotationElements>;
  staticMode: boolean;
  setProgress: (progress: number) => void;
}

const ProductExperienceContext = createContext<ProductExperienceState | null>(null);

export function useProductExperience(): ProductExperienceState {
  const experience = useContext(ProductExperienceContext);
  if (!experience) throw new Error("Product sections require ProductExperience");
  return experience;
}

export default function ProductExperience({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  const { checked, supported } = useWebGLSupport();
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const requestFrame = useRef<(() => void) | null>(null);
  const progressRef = useRef(0);
  const annotationRefs = useRef<AnnotationElements>({
    willow: null,
    sweetSpot: null,
    grip: null,
    balance: null,
  });
  const staticMode = reducedMotion || failed || (checked && !supported);
  const showScene = checked && supported && !staticMode;

  const setProgress = useCallback((progress: number) => {
    progressRef.current = progress;
    const fade = Math.min(1, Math.max(0, (progress - 0.005) / 0.09));
    const handoff = fade * fade * (3 - 2 * fade);
    wrapper.current?.style.setProperty("--product-handoff", handoff.toFixed(4));
    requestFrame.current?.();
  }, []);

  const onReady = useCallback(() => setReady(true), []);

  const experience = useMemo(
    () => ({ progressRef, annotationRefs, staticMode, setProgress }),
    [staticMode, setProgress],
  );

  return (
    <ProductExperienceContext.Provider value={experience}>
      <div ref={wrapper} className="relative isolate" data-product-ready={showScene && ready}>
        {showScene ? (
          <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden>
            <div
              className="product-stage sticky top-0 h-[100svh]"
              data-testid="product-stage"
              style={{ opacity: ready ? "var(--product-handoff, 0)" : 0 }}
            >
              <SceneBoundary onFailure={() => setFailed(true)}>
                <VisibilityGate>
                  {(visible) => (
                    <RevealScene
                      progressRef={progressRef}
                      annotationRefs={annotationRefs}
                      requestFrame={requestFrame}
                      frameloop={visible ? "demand" : "never"}
                      onReady={onReady}
                    />
                  )}
                </VisibilityGate>
              </SceneBoundary>
            </div>
          </div>
        ) : null}
        {children}
      </div>
    </ProductExperienceContext.Provider>
  );
}
