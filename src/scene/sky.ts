import { rect, type DrawOp } from "./draw-op";
import type { LayerFrame } from "./layer";
import { hash } from "./noise";

/** Rows of low, warm sky above the horizon. */
const GLOW_ROWS = 40;
/** Thin lines of warm sky above the glow, spaced wider as they rise: a stepped gradient. */
const STEP_LINES = [3, 7, 12, 18];
/** One star per this many columns, at a hashed spot. */
const STAR_CELL = 24;
/** Stars stay this many rows clear of the glow... */
const STAR_MARGIN = 16;
/** ...and scatter over this many rows above that, the tallest sky a 337-row grid can show. */
const STAR_BAND = 240;
const SUN_RADIUS = 14;
/** The sun's center sits this far above the horizon: above most of the ridge, low enough to dip behind its peaks. */
const SUN_LIFT = 32;
/** Where the sun sits across the opening (banner) view, as a fraction of its width. */
const SUN_AT = 0.68;

/** A dusk sky: flat high sky, a warm glow over the horizon, stars and a low sun. */
export function drawSky(frame: LayerFrame): DrawOp[] {
  const { artWidth, artHeight, horizon } = frame;
  const glowTop = horizon - GLOW_ROWS;
  return [
    rect(0, 0, artWidth, artHeight, "skyHigh"),
    rect(0, glowTop, artWidth, artHeight - glowTop, "skyLow"),
    ...STEP_LINES.map((gap) => rect(0, glowTop - gap, artWidth, 1, "skyLow")),
    ...stars(frame, glowTop - STAR_MARGIN),
    ...sun(frame),
  ];
}

/** Stars hang at fixed heights above the horizon, so the whole field moves as one with the camera. */
function stars({ artWidth, left }: LayerFrame, bottom: number): DrawOp[] {
  const ops: DrawOp[] = [];
  for (let cell = Math.floor(left / STAR_CELL); cell * STAR_CELL < left + artWidth; cell++) {
    const x = cell * STAR_CELL + Math.floor(hash(cell) * STAR_CELL) - left;
    const y = bottom - 1 - Math.floor(hash(cell + 7919) * STAR_BAND);
    if (x >= 0 && x < artWidth && y >= 0) ops.push(rect(x, y, 1, 1, hash(cell + 104729) < 0.3 ? "paper" : "muted"));
  }
  return ops;
}

function sun({ artWidth, horizon, left }: LayerFrame): DrawOp[] {
  const centerX = Math.round(artWidth * SUN_AT) - left;
  const centerY = horizon - SUN_LIFT;
  const ops: DrawOp[] = [];
  for (let dy = -SUN_RADIUS; dy < SUN_RADIUS; dy++) {
    const half = Math.floor(Math.sqrt(SUN_RADIUS ** 2 - (dy + 0.5) ** 2));
    if (half > 0) ops.push(rect(centerX - half, centerY + dy, half * 2, 1, "amber"));
  }
  return ops;
}
