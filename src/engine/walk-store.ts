import { nextAvatar, type Avatar } from "@/domain/avatar";
import { nearestStop, scrollAt, settle, walkAt, type WalkLayout } from "@/domain/walk";
import type { WalkState } from "@/scene/walk-view";

/** Progress this close to a whole stop counts as standing on it. */
const ON_STOP_TOLERANCE = 0.02;
/** Scroll moves smaller than a CSS pixel are jitter (half pixels on high-density screens), not a walk. */
const MIN_MOVE_PX = 1;

/**
 * The one store between the walk and React (spec §2.3). Scroll writes to it; the scene reads the
 * whole walk every frame; React reads only the current stop, so it re-renders when the stop
 * changes and never per frame. Avatar mode changes go to their own listeners (for `data-state`).
 */
export type WalkStore = {
  /** For `useSyncExternalStore`: called when the current stop changes. */
  subscribe: (listener: () => void) => () => void;
  /** The stop the walker is at or nearest to; -1 while the camera is still dropping from the banner. */
  getStop: () => number;
  /** Whether the walk has moved from one stop to another yet (the control hint hides after). */
  hasWalked: () => boolean;
  /** A scroll update: px from the top of the walk track, and when it happened. */
  setScroll: (localScroll: number, time: number) => void;
  /** The walk for a frame at `time`, with the avatar settled for how long it's been still. */
  state: (time: number) => WalkState;
  onAvatarChange: (listener: (avatar: Avatar) => void) => () => void;
  /** A new track layout (a resize). The walk keeps its place in stops. */
  setLayout: (layout: WalkLayout) => void;
  layout: () => WalkLayout;
  /** The scroll, from the top of the track, that shows the current walk in the current layout. */
  localScroll: () => number;
  /** Goes inside the current stop's building (spec §3.6), from `since` on the scene clock: once, and only at a stop. */
  goInside: (since: number) => boolean;
  /** Comes out of the current stop's building, from `since`: back from its page. */
  comeOut: (since: number) => void;
  /** Where he is at a building's door, and since when, going in or coming out; null when he's on the walk. */
  doorway: () => Doorway | null;
  /** Puts the walk at a scroll already settled, as if he had stood there a while: back from a building's page. */
  arriveAt: (localScroll: number) => void;
};

export type Doorway = { stop: number; since: number; way: "in" | "out" };

/** Whether the walk stands on a stop (not between two, and not still in the camera drop). */
const isOnStop = ({ intro, progress }: WalkState) => intro >= 1 && Math.abs(progress - Math.round(progress)) < ON_STOP_TOLERANCE;

export function createWalkStore(initialLayout: WalkLayout): WalkStore {
  let layout = initialLayout;
  // Mutated in place: the scene compares fields, so a fresh object per frame would buy nothing.
  const walk: WalkState = { intro: 0, progress: 0, avatar: { mode: "idle", facing: "right" } };
  let movedAt = -Infinity;
  let lastScroll = 0;
  let stop = -1;
  let walked = false;
  let doorway: Doorway | null = null;
  const stopListeners = new Set<() => void>();
  const avatarListeners = new Set<(avatar: Avatar) => void>();

  function setAvatar(avatar: Avatar) {
    if (avatar === walk.avatar) return;
    walk.avatar = avatar;
    avatarListeners.forEach((listener) => listener(avatar));
  }

  return {
    goInside(since) {
      if (stop < 0 || doorway?.way === "in") return false;
      doorway = { stop, since, way: "in" };
      return true;
    },
    comeOut(since) {
      if (stop >= 0) doorway = { stop, since, way: "out" };
    },
    doorway: () => doorway,
    arriveAt(localScroll) {
      this.setScroll(localScroll, -Infinity);
    },
    subscribe(listener) {
      stopListeners.add(listener);
      return () => stopListeners.delete(listener);
    },
    getStop: () => stop,
    hasWalked: () => walked,
    setScroll(localScroll, time) {
      const moved = localScroll - lastScroll;
      if (Math.abs(moved) < MIN_MOVE_PX) return;
      lastScroll = localScroll;
      Object.assign(walk, walkAt(localScroll, layout));
      movedAt = time;
      setAvatar(nextAvatar(walk.avatar, { type: "walk", direction: moved > 0 ? "right" : "left" }));
      const current = walk.intro < 1 ? -1 : nearestStop(walk.progress, layout.stopCount);
      if (current === stop) return;
      walked ||= stop >= 0 && current >= 0;
      stop = current;
      stopListeners.forEach((listener) => listener());
    },
    state(time) {
      setAvatar(settle(walk.avatar, time - movedAt, isOnStop(walk)));
      return walk;
    },
    onAvatarChange(listener) {
      avatarListeners.add(listener);
      return () => avatarListeners.delete(listener);
    },
    setLayout(next) {
      layout = next;
    },
    layout: () => layout,
    localScroll: () => (walk.intro < 1 ? walk.intro * layout.introPx : scrollAt(walk.progress, layout)),
  };
}
