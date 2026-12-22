import { rect, type DrawOp } from "./draw-op";
import type { LayerFrame } from "./layer";
import { spriteOps, type SpriteColors, type SpriteGrid } from "./sprite";

/** Where the hill stands across the opening (banner) view, as a fraction of its width (issue 010: on the right). */
const HILL_AT = 0.8;
const HILL_ROWS = 16;
const HILL_HALF_WIDTH = 40;
/** The hill stays this far inside either edge, so it never falls off a phone screen. */
const HILL_EDGE_MARGIN = HILL_HALF_WIDTH + 2;

/** The hill's world x, set by the width of the opening (banner) view. */
export function hillX(artWidth: number): number {
  return Math.max(HILL_EDGE_MARGIN, Math.min(Math.round(artWidth * HILL_AT), artWidth - HILL_EDGE_MARGIN));
}

/** The hill's height at a world x (it moves with the ground): 0 off the hill. The walker's feet follow it. */
export function hillHeightAt(worldX: number, artWidth: number): number {
  const dx = worldX - hillX(artWidth);
  if (dx < -HILL_HALF_WIDTH || dx >= HILL_HALF_WIDTH) return 0;
  return Math.max(0, Math.round(HILL_ROWS * Math.sin(((dx + HILL_HALF_WIDTH) / (2 * HILL_HALF_WIDTH)) * Math.PI)));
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

/** The banner's grassy hill with the avatar on top. Once the walk has a walker, the avatar has stood up and the hill is empty. */
export function drawBannerProps({ artWidth, horizon, left, walker }: LayerFrame): DrawOp[] {
  const centerX = hillX(artWidth) - left;
  const hill: DrawOp[] = [];
  for (let dx = -HILL_HALF_WIDTH; dx < HILL_HALF_WIDTH; dx++) {
    const height = hillHeightAt(hillX(artWidth) + dx, artWidth);
    if (height > 0) hill.push(rect(centerX + dx, horizon - height, 1, height, "grass"), rect(centerX + dx, horizon - height, 1, 1, "grassLight"));
  }
  const avatar = walker ? [] : spriteOps(SITTING, SITTING_COLORS, centerX - Math.floor(SITTING[0].length / 2), horizon - HILL_ROWS - SITTING.length);
  return [...hill, ...avatar];
}
