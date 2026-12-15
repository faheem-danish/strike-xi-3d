"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useCallback, useRef, useState, type KeyboardEvent } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Minus, Plus, RotateCcw } from "lucide-react";
import VisibilityGate from "@/components/three/shared/VisibilityGate";
import SceneBoundary from "@/components/three/shared/SceneBoundary";
import type { ViewerCommand } from "@/components/three/scenes/ViewerScene";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import { viewer, viewerHotspots, type AnnotationId } from "@/lib/content";

const ViewerScene = dynamic(() => import("@/components/three/scenes/ViewerScene"), { ssr: false });

const keyboardCommands: Record<string, ViewerCommand["type"]> = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  "+": "zoomIn",
  "=": "zoomIn",
  "-": "zoomOut",
  Home: "reset",
};

const cameraControls = [
  { type: "left", label: viewer.rotateLeftLabel, icon: ChevronLeft },
  { type: "right", label: viewer.rotateRightLabel, icon: ChevronRight },
  { type: "zoomOut", label: viewer.zoomOutLabel, icon: Minus },
  { type: "zoomIn", label: viewer.zoomInLabel, icon: Plus },
  { type: "reset", label: viewer.resetLabel, icon: RotateCcw },
] as const;

export default function Viewer() {
  const { supported, checked } = useWebGLSupport();
  const hotspotElements = useRef<Record<string, HTMLDivElement | null>>({});
  const [command, setCommand] = useState<ViewerCommand | null>(null);
  const [active, setActive] = useState<AnnotationId>("willow");
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  function inspect(id: AnnotationId) {
    setActive(id);
    setCommand({ type: "focus", hotspot: id });
  }

  function moveCamera(type: Exclude<ViewerCommand["type"], "focus">) {
    setCommand({ type });
  }

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    const type = keyboardCommands[event.key];
    if (!type || type === "focus") return;
    event.preventDefault();
    moveCamera(type);
  }

  const showScene = checked && supported && !failed;

  return (
    <section
      id="inspection"
      aria-labelledby="viewer-heading"
      data-testid="viewer"
      className="relative bg-[#191a17] py-[clamp(4.25rem,9vw,9rem)] text-offwhite"
    >
      <div className="wrap">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 lg:mb-11">
          <div>
            <p className="campaign-eyebrow mb-4"><span />{viewer.kicker}</p>
            <h2 id="viewer-heading" className="type-display max-w-[12ch] text-[clamp(3.05rem,7.4vw,7.35rem)]">
              {viewer.title}
            </h2>
          </div>
          {showScene ? (
            <p className="max-w-[21rem] pb-1 text-sm leading-relaxed text-offwhite/65" id="viewer-help">
              {viewer.interactionHelp}
            </p>
          ) : null}
        </div>

        <div className="grid min-w-0 border border-offwhite/15 lg:grid-cols-[minmax(0,1fr)_minmax(17rem,25%)]">
          <div
            data-testid="viewer-model"
            data-model-ready={showScene && ready}
            className="relative isolate h-[clamp(25rem,110vw,36rem)] min-w-0 overflow-hidden bg-[radial-gradient(ellipse_at_52%_37%,#424438_0%,#2c2d25_38%,#1d1e19_76%)] focus-visible:z-10 lg:h-[clamp(34rem,44vw,43rem)]"
            tabIndex={showScene ? 0 : undefined}
            role="group"
            aria-label={viewer.interactionLabel}
            aria-describedby={showScene ? "viewer-help" : undefined}
            onKeyDown={handleKeys}
          >
            <div
              className={
                "pointer-events-none absolute inset-x-[7%] inset-y-[3%] transition-opacity duration-500 " +
                (showScene && ready ? "opacity-0" : "opacity-100")
              }
              aria-hidden={showScene}
            >
              <Image
                src={viewer.poster}
                alt={viewer.fallbackAlt}
                fill
                sizes="(max-width: 1023px) 65vw, 46vw"
                className="object-contain"
              />
            </div>

            {showScene ? (
              <>
                <div className="absolute inset-0 cursor-grab active:cursor-grabbing">
                  <SceneBoundary onFailure={() => setFailed(true)}>
                    <VisibilityGate>
                      {(visible, entered) => entered ? (
                        <ViewerScene
                          hotspotElements={hotspotElements}
                          command={command}
                          onReady={onReady}
                          frameloop={visible ? "demand" : "never"}
                        />
                      ) : null}
                    </VisibilityGate>
                  </SceneBoundary>
                </div>
                <div
                  className="pointer-events-none absolute inset-0 z-[1]"
                  aria-hidden="true"
                  data-testid="viewer-hotspots"
                >
                  {viewerHotspots.map((hotspot, index) => {
                    const selected = active === hotspot.id;
                    const left = hotspot.id === "sweetSpot";
                    return (
                      <div
                        key={hotspot.id}
                        data-hotspot={hotspot.id}
                        ref={(node) => {
                          hotspotElements.current[hotspot.id] = node;
                        }}
                        className="invisible absolute left-0 top-0 opacity-0"
                      >
                        <span className={
                          "absolute top-0 h-px w-9 transition-colors " +
                          (left ? "right-0 " : "left-0 ") +
                          (selected ? "bg-lime/80" : "bg-offwhite/45")
                        } />
                        <span className="absolute left-0 top-0 size-1 -translate-x-1/2 -translate-y-[40%] rounded-full bg-offwhite/65" />
                        <button
                          type="button"
                          tabIndex={-1}
                          onPointerDown={(event) => event.preventDefault()}
                          onClick={() => inspect(hotspot.id)}
                          className={
                            "group pointer-events-auto absolute top-0 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center " +
                            (left ? "left-[-2.25rem]" : "left-9")
                          }
                          title={hotspot.label}
                        >
                          <span className={
                            "grid size-[1.55rem] place-items-center rounded-full border font-mono text-[0.6rem] font-semibold transition-colors " +
                            (selected
                              ? "border-lime bg-lime text-obsidian"
                              : "border-offwhite/65 bg-obsidian/80 text-offwhite group-hover:border-lime group-hover:text-lime")
                          }>
                            {index + 1}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : null}

            <p className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 font-mono text-[0.61rem] tracking-[0.15em] text-offwhite/65 sm:left-6 sm:top-6">
              <span className="h-px w-4 bg-lime/80" aria-hidden />
              {viewer.modelLabel}
            </p>

            {showScene ? (
              <div className="absolute bottom-4 left-4 z-[2] flex w-fit overflow-hidden border border-offwhite/15 bg-[#191a17]/95 sm:bottom-6 sm:left-6">
                {cameraControls.map(({ type, label, icon: Icon }) => (
                  <button
                    key={type}
                    type="button"
                    aria-label={label}
                    title={label}
                    data-testid={type === "reset" ? "viewer-reset" : undefined}
                    onClick={() => moveCamera(type)}
                    className="grid size-11 shrink-0 place-items-center border-r border-offwhite/15 text-offwhite/85 transition-colors last:border-r-0 hover:bg-lime hover:text-obsidian focus-visible:z-[1] focus-visible:outline-offset-[-3px]"
                  >
                    <Icon size={17} strokeWidth={1.55} aria-hidden />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="flex min-w-0 flex-col border-t border-offwhite/15 bg-[#20211c] px-5 py-6 sm:px-6 lg:border-l lg:border-t-0 lg:px-7 lg:py-8">
            <p className="mb-5 font-mono text-[0.68rem] uppercase tracking-[0.17em] text-offwhite/60">
              {viewer.hotspotListLabel}
            </p>
            <ol className="border-b border-offwhite/15">
              {viewerHotspots.map((hotspot, index) => {
                const selected = active === hotspot.id;
                return (
                  <li key={hotspot.id} className="border-t border-offwhite/15">
                    <button
                      type="button"
                      aria-pressed={selected}
                      aria-controls={"viewer-detail-" + hotspot.id}
                      onClick={() => inspect(hotspot.id)}
                      className={
                        "flex min-h-12 w-full items-center gap-3 py-4 text-left text-[0.85rem] font-semibold transition-colors hover:text-lime " +
                        (selected ? "text-lime" : "text-offwhite")
                      }
                    >
                      <span className="grid size-[1.55rem] shrink-0 place-items-center rounded-full border border-current font-mono text-[0.6rem] font-medium" aria-hidden>
                        {index + 1}
                      </span>
                      <span className="flex-1">{hotspot.label}</span>
                      <ArrowUpRight size={13} className="shrink-0 opacity-65" aria-hidden />
                    </button>
                    <div
                      id={"viewer-detail-" + hotspot.id}
                      className={
                        "grid transition-[grid-template-rows,opacity] duration-300 " +
                        (selected ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")
                      }
                      aria-hidden={!selected}
                    >
                      <p className="min-h-0 overflow-hidden text-[0.84rem] leading-relaxed text-offwhite/70">
                        <span className="block pb-5 pl-[2.3rem]">{hotspot.detail}</span>
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

