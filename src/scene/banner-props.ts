import { rect, type DrawOp } from "./draw-op";
import type { LayerFrame } from "./layer";
import { hash } from "./noise";
import { spriteOps, type SpriteColors, type SpriteGrid } from "./sprite";

/** Where the hill stands across the opening (banner) view, as a fraction of its width... */
const HILL_AT = 0.8;
const HILL_ROWS = 12;
const HILL_HALF_WIDTH = 22;
/** Fireflies switch on and off once per step: stepped motion, never a smooth fade. */
export const BLINK_MS = 400;
const FIREFLY_ODDS = 0.55;
/** Firefly spots around the hilltop, [dx, dy]. */
const FIREFLIES = [
  [-24, -18],
  [-10, -26],
  [12, -22],
  [26, -14],
  [34, -30],
  [-36, -9],
  [6, -34],
] as const;

/** ...but never so close to the right edge that the hill or a firefly falls off a phone screen. */
const HILL_EDGE_MARGIN = Math.max(HILL_HALF_WIDTH, ...FIREFLIES.map(([dx]) => dx)) + 2;

/** The hill's world x, set by the width of the opening (banner) view. */
export function hillX(artWidth: number): number {
  return Math.min(Math.round(artWidth * HILL_AT), artWidth - HILL_EDGE_MARGIN);
}

/**
 * The fireflies' blink step, or -1 while the hill is off screen: then nothing on this layer
 * changes over time, and a cached frame stays valid. `left` is the camera's x (this layer moves
 * with the ground).
 */
export function fireflyStep(artWidth: number, left: number, time: number): number {
  const screenX = hillX(artWidth) - Math.round(left);
  const isOnScreen = screenX + HILL_EDGE_MARGIN >= 0 && screenX - HILL_EDGE_MARGIN < artWidth;
  return isOnScreen ? Math.floor(time / BLINK_MS) : -1;
}

/** André sitting on the hill with a laptop. Placeholder sprite, redrawn in the design pass. */
const SITTING: SpriteGrid = [
  "..hhh....",
  ".hhhhh...",
  ".hsss....",
  "..ss.....",
  ".bbbb.gg.",
  "bbbbbbll.",
  ".bbbb.ll.",
  ".jjjjjjj.",
  ".jjjjjjjj",
];
const SITTING_COLORS: SpriteColors = { h: "ink", s: "paper", b: "amber", j: "ink", l: "muted", g: "paper" };

/**
 * The banner's hill: the avatar on top with a laptop, and fireflies blinking around it. Once the
 * walk has a walker, the avatar has stood up and the hill is empty.
 */
export function drawBannerProps({ artWidth, horizon, left, time, walker }: LayerFrame): DrawOp[] {
  const centerX = hillX(artWidth) - left;
  const top = horizon - HILL_ROWS;
  const hill = Array.from({ length: HILL_ROWS }, (_, row) => {
    const half = Math.round(HILL_HALF_WIDTH * Math.sqrt((row + 1) / HILL_ROWS));
    return rect(centerX - half, top + row, half * 2, 1, "ground");
  });
  const avatar = walker ? [] : spriteOps(SITTING, SITTING_COLORS, centerX - Math.floor(SITTING[0].length / 2), top - SITTING.length);
  const step = Math.floor(time / BLINK_MS);
  const fireflies = FIREFLIES.flatMap(([dx, dy], i) =>
    hash(i * 131 + step) < FIREFLY_ODDS ? [rect(centerX + dx, top + dy, 1, 1, i % 2 === 1 ? "paper" : "amber")] : [],
  );
  return [...hill, ...avatar, ...fireflies];
}
