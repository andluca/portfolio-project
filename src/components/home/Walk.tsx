"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode, type RefObject } from "react";
import type { Locale } from "@/content/locales";
import type { StopView } from "@/domain/stop-view";
import { stopFromHash } from "@/domain/inside-path";
import { walkLayout } from "@/domain/walk";
import { sceneNow } from "@/engine/scene-clock";
import { createWalkStore, type WalkStore } from "@/engine/walk-store";
import type { Building } from "@/scene/buildings";
import { GOING_IN_MS } from "@/scene/going-in";
import type { Contact } from "../ContactActions";
import { markGoingIn } from "../inside/going-in-flag";
import { BannerCanvas } from "./BannerCanvas";
import { HorizonCanvas } from "./HorizonCanvas";
import { Hud } from "./Hud";
import { StageCanvas } from "./StageCanvas";
import { StopDialog } from "./StopDialog";
import { StopList } from "./StopList";
import { StopNav } from "./StopNav";
import { useScrollWalk } from "./useScrollWalk";
import { useWalkMode } from "./useWalkMode";

/** A stop on the walk: its building, its dot's name, and its dialog's text. */
export type WalkStop = Building & { label: string; view: StopView };

type Props = {
  stops: readonly WalkStop[];
  labels: { nav: string; region: string };
  /** The banner's HTML (name, role, buttons, scroll hint). */
  banner: ReactNode;
  contact: Contact;
  locale: Locale;
};

/**
 * The banner and the walk (spec §3.1, §3.2). With room and motion, one sticky stage carries the
 * world while the banner text scrolls away over it and scroll drives the camera and the walk.
 * Otherwise, and on the server, the banner is followed by the vertical path (spec §3.5).
 */
export function Walk(props: Props) {
  return useWalkMode() === "scroll" ? <ScrollStage {...props} /> : <StaticSections {...props} />;
}

function StaticSections({ stops, banner, locale }: Props) {
  return (
    <>
      <div className="relative">
        <div className="absolute inset-0">
          <BannerCanvas buildings={stops} />
        </div>
        {banner}
      </div>
      {/* The vertical path (spec §3.5): each stop with the world drawn above its text. The walker rests. */}
      <div id="horizon" data-state="idle" className="scroll-mt-16">
        <StopList views={stops.map((stop) => stop.view)} locale={locale} art={(at) => <HorizonCanvas buildings={stops} at={at} />} />
      </div>
    </>
  );
}

function ScrollStage({ stops, labels, banner, contact, locale }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  // Only ever rendered in the browser (the server renders the static sections), so window exists.
  const [store] = useState(() => createWalkStore(walkLayout(window.innerHeight, stops.map((stop) => stop.x))));
  // A stop page's link back (`/#etec`, spec §3.6) lands at that stop once the walk is up.
  const walk = useScrollWalk(store, trackRef, (scrollWalk) => {
    const stop = stopFromHash(window.location.hash, stops.map(({ id }) => id));
    if (stop >= 0) scrollWalk.walkTo(stop, "jump");
  });
  const router = useRouter();
  const stopLabels = useMemo(() => stops.map((stop) => stop.label), [stops]);
  useAvatarState(store, stageRef);

  /**
   * The banner's Walk link: a plain #horizon link without JS, the walk's first steps with it. Until
   * the walk has loaded, the link jumps to the walk's start as it would without JS.
   */
  function startWalk(event: MouseEvent) {
    if (!(event.target instanceof Element) || !event.target.closest('a[href="#horizon"]')) return;
    stageRef.current?.focus({ preventScroll: true });
    if (!walk.isReady()) return;
    event.preventDefault();
    walk.walkTo(0, "walk");
  }

  /**
   * Going inside the current stop's building (spec §3.6): the stage plays the door and the pixel
   * blocks, then the page loads in the app, so the ink holds until it can clear off the room.
   */
  function goInside(href: string) {
    if (!store.goInside(sceneNow())) return;
    router.prefetch(href);
    stageRef.current?.setAttribute("data-going-in", "");
    window.setTimeout(() => {
      markGoingIn();
      router.push(href);
    }, GOING_IN_MS);
  }

  return (
    <>
      {/* Full height from the first render: a short track would clamp a restored or anchored scroll. */}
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
          // Going inside, only the canvas shows: the dialog, HUD and dots step aside.
          className="sticky top-0 h-svh overflow-hidden bg-sky-high outline-none data-[going-in]:[&>:not(:first-child)]:invisible"
        >
          <StageCanvas buildings={stops} store={store} onPickStop={(stop) => walk.walkTo(stop, "walk")} />
          <CurrentDialog store={store} stops={stops} contact={contact} locale={locale} isPinned={walk.isOnStage} onGoInside={goInside} />
          <Hud store={store} total={stops.length} locale={locale} />
          <StopNav store={store} labels={stopLabels} label={labels.nav} onJumpTo={(stop) => walk.walkTo(stop, "jump")} />
        </div>
        {/* Where the walk begins, one viewport down: the banner's Walk link lands here without JS. */}
        <div id="horizon" className="absolute inset-x-0 top-[100svh]" />
      </div>
      {/* Every stop as HTML for assistive tech and search; the walk shows the same text. */}
      <StopList views={stops.map((stop) => stop.view)} locale={locale} className="sr-only" />
    </>
  );
}

/**
 * The avatar's state on the stage, for tests and styling (spec §3.2); set directly, so React doesn't
 * re-render. Subscribed before the walk attaches, so a page loaded mid-walk reports its first step.
 */
function useAvatarState(store: WalkStore, stageRef: RefObject<HTMLDivElement | null>) {
  useEffect(
    () =>
      store.onAvatarChange((avatar) => {
        if (stageRef.current) stageRef.current.dataset.state = avatar.mode;
      }),
    [store, stageRef],
  );
}

type DialogProps = {
  store: WalkStore;
  stops: readonly WalkStop[];
  contact: Contact;
  locale: Locale;
  isPinned: () => boolean;
  onGoInside: (href: string) => void;
};

/** The dialog of the stop the walker is at; it re-renders only when that stop changes. */
function CurrentDialog({ store, stops, contact, locale, isPinned, onGoInside }: DialogProps) {
  const stop = useSyncExternalStore(store.subscribe, store.getStop, () => -1);
  if (stop < 0) return null;
  return <StopDialog view={stops[stop].view} locale={locale} contact={contact} isPinned={isPinned} onGoInside={onGoInside} />;
}
