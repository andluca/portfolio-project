import { nextAvatar, type Avatar, type AvatarEvent } from "./avatar";

/** Each step from one stop to the next takes this share of a viewport height of scrolling. */
const STOP_STRETCH = 0.6;

/**
 * How the walk's scroll track is laid out, in CSS px of scrolling from the top of the track: the
 * first viewport height drops the camera from the banner onto the walk (the intro), then each
 * step between stops gets an equal stretch.
 */
export type WalkLayout = { introPx: number; perStopPx: number; stopCount: number; trackPx: number };

export function walkLayout(viewportHeight: number, stopCount: number): WalkLayout {
  const introPx = Math.round(viewportHeight);
  const perStopPx = Math.round(viewportHeight * STOP_STRETCH);
  const walkPx = perStopPx * Math.max(0, stopCount - 1);
  // One more viewport height: the sticky stage stays until the walker reaches the last stop.
  return { introPx, perStopPx, stopCount, trackPx: introPx + walkPx + Math.round(viewportHeight) };
}

/** The scroll (from the top of the track) at which the walker stands on stop `index`. */
export function stopScroll(index: number, { introPx, perStopPx }: WalkLayout): number {
  return introPx + index * perStopPx;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Where the walk is for a scroll: the camera drop's share (0–1) and the progress in stops. */
export function walkAt(localScroll: number, { introPx, perStopPx, stopCount }: WalkLayout): { intro: number; progress: number } {
  return {
    intro: clamp(localScroll / introPx, 0, 1),
    progress: clamp((localScroll - introPx) / perStopPx, 0, Math.max(0, stopCount - 1)),
  };
}

/** The walker's world x for a progress in stops: on a stop's x, or between two. */
export function positionAt(progress: number, xs: readonly number[]): number {
  const last = xs.length - 1;
  if (last <= 0) return xs[0] ?? 0;
  const at = clamp(progress, 0, last);
  const index = Math.min(Math.floor(at), last - 1);
  return xs[index] + (xs[index + 1] - xs[index]) * (at - index);
}

export function nearestStop(progress: number, stopCount: number): number {
  return clamp(Math.round(progress), 0, stopCount - 1);
}

/**
 * Where a released scroll settles (spec §3.2): the nearest stop during the walk, the banner or the
 * walk start during the camera drop, and nowhere special past the walk's end.
 */
export function snapScroll(localScroll: number, layout: WalkLayout): number {
  const lastStop = stopScroll(layout.stopCount - 1, layout);
  if (localScroll > lastStop) return localScroll;
  if (localScroll < layout.introPx) return localScroll < layout.introPx / 2 ? 0 : layout.introPx;
  return stopScroll(nearestStop(walkAt(localScroll, layout).progress, layout.stopCount), layout);
}

/** The walk counts as settled after this long without moving. */
export const SETTLE_MS = 160;
/** The avatar looks at the stop for this long after arriving, then rests. */
export const ARRIVED_MS = 2000;

/**
 * What the avatar should do after the walk has been still for `stillMs`: arrive if it settled on a
 * stop, halt if between stops, rest after looking a while. Nothing while it's still moving.
 */
export function avatarEventAt(avatar: Avatar, stillMs: number, isOnStop: boolean): AvatarEvent | undefined {
  if (avatar.mode === "walking" && stillMs >= SETTLE_MS) return isOnStop ? { type: "arrive" } : { type: "halt" };
  if (avatar.mode === "arrived" && stillMs >= SETTLE_MS + ARRIVED_MS) return { type: "rest" };
  return undefined;
}

/**
 * The avatar after `stillMs` of stillness: every step the time calls for, so a long gap between
 * frames (a background tab) settles fully in one go. Stops as soon as a step changes nothing.
 */
export function settle(avatar: Avatar, stillMs: number, isOnStop: boolean): Avatar {
  let current = avatar;
  for (;;) {
    const event = avatarEventAt(current, stillMs, isOnStop);
    const next = event ? nextAvatar(current, event) : current;
    if (next === current) return current;
    current = next;
  }
}

/**
 * Where ←/→ (and A/D) lead from a stop (spec §3.2): one stop along, never past either end. On the
 * banner (`from` −1) → starts the walk and ← does nothing.
 */
export function stepStop(from: number, direction: 1 | -1, stopCount: number): number {
  if (from < 0) return direction > 0 ? 0 : from;
  return Math.min(stopCount - 1, Math.max(0, from + direction));
}
