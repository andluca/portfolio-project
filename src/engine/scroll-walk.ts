import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { snapScroll, stepStop, stopScroll, walkLayout } from "@/domain/walk";
import type { WalkStore } from "./walk-store";
import { sceneNow } from "./scene-clock";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

/** Walking from one stop to the next takes this long, for keys and building clicks (spec §3.2). */
export const STOP_WALK_MS = 700;
/** A dot jumps to its stop in this long, however far (spec §3.2). */
export const JUMP_MS = 450;
/** A walk never takes less than this, even for a short hop. */
const MIN_WALK_MS = 300;
/**
 * A walk the visitor asked for (the banner button, a key across the road, a far building) never
 * takes longer than this: past it, it hurries. Scrolling keeps the walking pace (issue 010).
 */
export const MAX_WALK_MS = 2500;
/** Snapping a released scroll: how long the settle takes, and how long to wait for the release. */
const SNAP_SECONDS = { min: 0.15, max: 0.5 };
const SNAP_DELAY_SECONDS = 0.12;

/** `walk`: at walking speed, through the stops between. `jump`: a quick move, however far. */
export type Pace = "walk" | "jump";

export type ScrollWalk = {
  /** Moves to a stop by scrolling there, so scroll stays the walk's one source of truth. */
  walkTo: (stop: number, pace: Pace) => void;
  /** Whether the walk is on screen: the track spans the window, so its stage is pinned. */
  isOnStage: () => boolean;
  destroy: () => void;
};

const now = sceneNow;

/**
 * Reports the track's scroll to the store and snaps a released scroll to the nearest stop. Scroll
 * positions a refresh reports while measuring aren't the visitor walking, so they're skipped.
 */
function createWalkTrigger(track: HTMLElement, store: WalkStore, isResizing: () => boolean) {
  let isRefreshing = false;
  const onRefreshInit = () => (isRefreshing = true);
  // Updates skipped during a refresh may include the last one (a tween's end), so catch up after
  // it, unless a resize is under way: that restores the walk's place itself.
  const onRefresh = () => {
    isRefreshing = false;
    if (!isResizing()) store.setScroll(trigger.scroll() - trigger.start, now());
  };
  ScrollTrigger.addEventListener("refreshInit", onRefreshInit);
  ScrollTrigger.addEventListener("refresh", onRefresh);

  const trigger = ScrollTrigger.create({
    trigger: track,
    start: "top top",
    end: "bottom bottom",
    onUpdate(self) {
      if (!isRefreshing) store.setScroll(self.scroll() - self.start, now());
    },
    snap: {
      snapTo: (share: number) => {
        const range = trigger.end - trigger.start;
        return range > 0 ? snapScroll(share * range, store.layout()) / range : share;
      },
      // The stop nearest to where the scroll was released, not where its speed would carry it.
      inertia: false,
      duration: SNAP_SECONDS,
      delay: SNAP_DELAY_SECONDS,
      ease: "power1.inOut",
    },
  });
  store.setScroll(trigger.scroll() - trigger.start, now());
  // Scroll events fire before animation frames, ScrollTrigger's updates after the engine's frame:
  // reporting here too lets the canvas paint the scroll the page shows, not the one before it.
  const onScroll = () => {
    if (!isRefreshing) store.setScroll(trigger.scroll() - trigger.start, now());
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  return {
    trigger,
    destroy() {
      window.removeEventListener("scroll", onScroll);
      ScrollTrigger.removeEventListener("refreshInit", onRefreshInit);
      ScrollTrigger.removeEventListener("refresh", onRefresh);
      trigger.kill();
    },
  };
}

/** Tweens the window to a stop's scroll; remembers the stop it's heading for until it gets there. */
function createWalkTween(store: WalkStore, trigger: ScrollTrigger) {
  let heading: number | undefined;
  return {
    /** The stop under way, or the current one. */
    from: () => heading ?? store.getStop(),
    walkTo(stop: number, pace: Pace) {
      const target = trigger.start + stopScroll(stop, store.layout());
      // Walking takes as long as scrolling the same ground would: one step's time per step of scroll.
      const stops = Math.abs(target - window.scrollY) / store.layout().stepPx;
      const ms = pace === "jump" ? JUMP_MS : Math.min(MAX_WALK_MS, Math.max(MIN_WALK_MS, stops * STOP_WALK_MS));
      // Overwriting the previous tween interrupts it synchronously; only clear its own heading.
      const arrive = () => heading === stop && (heading = undefined);
      gsap.to(window, { scrollTo: { y: target, autoKill: true }, duration: ms / 1000, ease: "none", overwrite: true, onComplete: arrive, onInterrupt: arrive });
      heading = stop;
    },
    destroy: () => gsap.killTweensOf(window),
  };
}

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
const KEY_DIRECTIONS: Record<string, 1 | -1> = { ArrowRight: 1, d: 1, D: 1, ArrowLeft: -1, a: -1, A: -1 };

/**
 * The desktop walk (spec §3.2): scroll drives it, a released scroll snaps, and ←/→ and A/D walk
 * one stop while it's on screen. The pin is the track's sticky stage (CSS).
 */
export function attachScrollWalk({ track, store }: { track: HTMLElement; store: WalkStore }): ScrollWalk {
  const sizeTrack = () => {
    store.setLayout(walkLayout(window.innerHeight, store.layout().stopXs));
    track.style.height = `${store.layout().trackPx}px`;
  };
  sizeTrack();
  let isResizing = false;
  const walk = createWalkTrigger(track, store, () => isResizing);
  const tween = createWalkTween(store, walk.trigger);
  const isOnStage = () => {
    const local = window.scrollY - walk.trigger.start;
    return local >= 0 && local <= walk.trigger.end - walk.trigger.start;
  };

  // A key held down from before the walk was here (← walking him out of a building) keeps
  // repeating: it doesn't walk until it's pressed again (André, 2026-12-23).
  const pressedHere = new Set<string>();
  function onKeyUp(event: KeyboardEvent) {
    pressedHere.delete(event.key);
  }

  function onKey(event: KeyboardEvent) {
    const direction = KEY_DIRECTIONS[event.key];
    if (!direction || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || isTyping(event.target) || !isOnStage()) return;
    if (event.repeat && !pressedHere.has(event.key)) return;
    pressedHere.add(event.key);
    const from = tween.from();
    const to = stepStop(from, direction, store.layout().stopCount);
    if (to === from) return;
    event.preventDefault();
    tween.walkTo(to, "walk");
  }

  /** A resize changes the track: keep the walk at the same place in stops. */
  function onResize() {
    isResizing = true;
    sizeTrack();
    const local = store.localScroll();
    ScrollTrigger.refresh();
    window.scrollTo({ top: walk.trigger.start + local, behavior: "instant" });
    isResizing = false;
  }

  window.addEventListener("keydown", onKey);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("resize", onResize);
  return {
    walkTo: tween.walkTo,
    isOnStage,
    destroy() {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("resize", onResize);
      tween.destroy();
      walk.destroy();
      // The track keeps its height: React set it, and a page kept hidden by the router (Back
      // from a building) must come back as tall as it was, or the scroll would drop to the top.
    },
  };
}
