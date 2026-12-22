"use client";

import { useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { walkLayout } from "@/domain/walk";
import type { Pace, ScrollWalk } from "@/engine/scroll-walk";
import { createWalkStore } from "@/engine/walk-store";
import type { Building } from "@/scene/buildings";
import { BannerCanvas } from "./BannerCanvas";
import { HorizonCanvas } from "./HorizonCanvas";
import { StageCanvas } from "./StageCanvas";
import { StopNav } from "./StopNav";
import { useWalkMode } from "./useWalkMode";

/** A stop on the walk: its building, and the name its dot (and later its dialog) use. */
export type WalkStop = Building & { label: string };

type Props = {
  stops: readonly WalkStop[];
  labels: { nav: string; region: string };
  /** The banner's HTML (name, role, buttons, scroll hint). */
  banner: ReactNode;
};

/**
 * The banner and the walk (spec §3.1, §3.2). With room and motion, one sticky stage carries the
 * world while the banner text scrolls away over it and scroll drives the camera and the walk.
 * Otherwise, and on the server, they're two plain sections, as before the walk existed.
 */
export function Walk(props: Props) {
  return useWalkMode() === "scroll" ? <ScrollStage {...props} /> : <StaticSections {...props} />;
}

function StaticSections({ stops, banner }: Props) {
  return (
    <>
      <div className="relative">
        <div className="absolute inset-0">
          <BannerCanvas buildings={stops} />
        </div>
        {banner}
      </div>
      <section id="horizon" className="relative h-svh bg-ink">
        <div className="absolute inset-0">
          <HorizonCanvas buildings={stops} />
        </div>
      </section>
    </>
  );
}

function ScrollStage({ stops, labels, banner }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const walkRef = useRef<ScrollWalk>(undefined);
  // Only ever rendered in the browser (the server renders the static sections), so window exists.
  const [store] = useState(() => createWalkStore(walkLayout(window.innerHeight, stops.length)));
  const stopLabels = useMemo(() => stops.map((stop) => stop.label), [stops]);

  // The avatar's state, for tests and styling (spec §3.2); set directly, so React doesn't
  // re-render. Subscribed before the walk attaches, so a page loaded mid-walk reports its first step.
  useEffect(
    () =>
      store.onAvatarChange((avatar) => {
        if (stageRef.current) stageRef.current.dataset.state = avatar.mode;
      }),
    [store],
  );

  // GSAP loads only here, so visitors who get the static sections never download it.
  useEffect(() => {
    const track = trackRef.current;
    let isGone = false;
    import("@/engine/scroll-walk").then(({ attachScrollWalk }) => {
      if (isGone || !track) return;
      walkRef.current = attachScrollWalk({ track, store });
    });
    return () => {
      isGone = true;
      walkRef.current?.destroy();
      walkRef.current = undefined;
    };
  }, [store]);

  const walkTo = (stop: number, pace: Pace) => walkRef.current?.walkTo(stop, pace);

  /**
   * The banner's Walk link: a plain #horizon link without JS, the walk's first steps with it. Until
   * the walk has loaded, the link jumps to the walk's start as it would without JS.
   */
  function startWalk(event: MouseEvent) {
    if (!(event.target instanceof Element) || !event.target.closest('a[href="#horizon"]')) return;
    stageRef.current?.focus({ preventScroll: true });
    if (!walkRef.current) return;
    event.preventDefault();
    walkTo(0, "walk");
  }

  return (
    // Full height from the first render: a short track would clamp a restored or anchored scroll.
    <div ref={trackRef} className="relative" style={{ height: store.layout().trackPx }}>
      {/* First in reading order, over the stage at the top of the track: it scrolls away as the camera drops. */}
      <div className="absolute inset-x-0 top-0 z-10" onClickCapture={startWalk}>
        {banner}
      </div>
      {/* In flow, so it stays pinned only while the track lasts and then scrolls away with it. */}
      <div
        ref={stageRef}
        role="region"
        aria-label={labels.region}
        tabIndex={-1}
        data-state="idle"
        className="sticky top-0 h-svh overflow-hidden bg-sky-high outline-none"
      >
        <StageCanvas buildings={stops} store={store} onPickStop={(stop) => walkTo(stop, "walk")} />
        <StopNav store={store} labels={stopLabels} label={labels.nav} onJumpTo={(stop) => walkTo(stop, "jump")} />
      </div>
      {/* Where the walk begins, one viewport down: the banner's Walk link lands here without JS. */}
      <div id="horizon" className="absolute inset-x-0 top-[100svh]" />
    </div>
  );
}
