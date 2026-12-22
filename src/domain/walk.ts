import { nextAvatar, type Avatar, type AvatarEvent } from "./avatar";
import { INTRO_WALK, STOP_SPACING } from "./world";

/** Each step from one stop to the next (150 art px) takes this share of a viewport height of scrolling. */
const STOP_STRETCH = 0.6;
/** Scrolling one viewport height walks this many art pixels: one pace for the whole walk (issue 010). */
export const ART_PX_PER_VIEWPORT = STOP_SPACING / STOP_STRETCH;

/** The intro's first two parts, in viewport heights: the camera drops while the avatar sits, then he stands up. */
const DROP = 0.6;
const STAND_UP = 0.25;
const INTRO_HEIGHTS = DROP + STAND_UP + INTRO_WALK / ART_PX_PER_VIEWPORT;
/** Where the intro's parts start, as shares of it: he stands up at `standUpAt`, walks in from `walkFrom`. */
export const INTRO = { standUpAt: DROP / INTRO_HEIGHTS, walkFrom: (DROP + STAND_UP) / INTRO_HEIGHTS };

/**
 * How the walk's scroll track is laid out, in CSS px of scrolling from the top of the track: the
 * intro, then each step between stops, its scroll in proportion to the ground it covers.
 * `stopPx` is the scroll at which the walker stands on each stop.
 */
export type WalkLayout = {
  introPx: number;
  stopPx: readonly number[];
  stopXs: readonly number[];
  stopCount: number;
  trackPx: number;
  /** The scroll for one step between neighbors in a place (150 art px): the unit of walking time. */
  stepPx: number;
};

/** The track for a viewport height and the stops' world x, in walk order. */
export function walkLayout(viewportHeight: number, stopXs: readonly number[]): WalkLayout {
  const scrollFor = (artPx: number) => Math.round((viewportHeight * artPx) / ART_PX_PER_VIEWPORT);
  const introPx = Math.round(viewportHeight * INTRO_HEIGHTS);
  const stopPx: number[] = [];
  stopXs.forEach((x, i) => stopPx.push(i === 0 ? introPx : stopPx[i - 1] + scrollFor(x - stopXs[i - 1])));
  const lastStop = stopPx.at(-1) ?? introPx;
  // One more viewport height: the sticky stage stays until the walker reaches the last stop.
  return { introPx, stopPx, stopXs, stopCount: stopXs.length, trackPx: lastStop + Math.round(viewportHeight), stepPx: scrollFor(STOP_SPACING) };
}

/** The scroll (from the top of the track) at which the walker stands on stop `index`. */
export function stopScroll(index: number, { introPx, stopPx }: WalkLayout): number {
  return stopPx[index] ?? introPx;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Where the walk is for a scroll: the intro's share (0–1) and the progress in stops. */
export function walkAt(localScroll: number, { introPx, stopPx }: WalkLayout): { intro: number; progress: number } {
  return { intro: clamp(localScroll / introPx, 0, 1), progress: progressAt(localScroll, stopPx) };
}

/** The scroll for a progress in stops: the inverse of `walkAt` once the intro is done. */
export function scrollAt(progress: number, { introPx, stopPx }: WalkLayout): number {
  const last = stopPx.length - 1;
  if (last <= 0) return stopPx[0] ?? introPx;
  const at = clamp(progress, 0, last);
  const index = Math.min(Math.floor(at), last - 1);
  return stopPx[index] + (stopPx[index + 1] - stopPx[index]) * (at - index);
}

/** The progress in stops for a scroll: whole on a stop, fractional on the step it's part way along. */
function progressAt(localScroll: number, stopPx: readonly number[]): number {
  const last = stopPx.length - 1;
  if (last <= 0 || localScroll <= stopPx[0]) return 0;
  if (localScroll >= stopPx[last]) return last;
  const index = stopPx.findIndex((_, i) => localScroll < stopPx[i + 1]);
  return index + (localScroll - stopPx[index]) / (stopPx[index + 1] - stopPx[index]);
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
 * Where a released scroll settles (spec §3.2): the nearest stop during the walk; during the intro,
 * the banner if the camera has barely moved, else the first stop; nowhere special past the walk's end.
 */
export function snapScroll(localScroll: number, layout: WalkLayout): number {
  const lastStop = stopScroll(layout.stopCount - 1, layout);
  if (localScroll > lastStop) return localScroll;
  // Back to the banner only while he still sits; once the camera has mostly dropped, he walks on.
  if (localScroll < layout.introPx) return localScroll < (layout.introPx * INTRO.standUpAt) / 2 ? 0 : layout.introPx;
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
