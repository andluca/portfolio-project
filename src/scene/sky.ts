import { rect, type DrawOp, type PaletteColor } from "./draw-op";
import type { LayerFrame } from "./layer";

/**
 * The day sky ("clear noon", issue 010): bands that lighten toward the horizon, each edge dithered
 * one row, and a big yellow sun low over the hills. Night, dawn and dusk come with the clock sky.
 */

/** Each band's top, in rows above the horizon, high to low; the first fills the sky above. */
const BANDS: readonly (readonly [number, PaletteColor])[] = [
  [168, "skyUpper"],
  [112, "skyMiddle"],
  [72, "skyLower"],
  [38, "skyLow"],
];
const SUN_RADIUS = 24;
const SUN_CORE_RADIUS = 17;
/** The sun's center sits this far above the horizon: low, its bottom behind the hills. */
const SUN_LIFT = 88;
/** Where the sun sits across the opening (banner) view, as a fraction of its width. */
const SUN_AT = 0.68;

export function drawSky(frame: LayerFrame): DrawOp[] {
  const { artWidth, artHeight, horizon, left } = frame;
  // Each band runs down to the next band's top (the last, to the bottom): every row painted once.
  const ops: DrawOp[] = [rect(0, 0, artWidth, horizon - BANDS[0][0], "skyHigh")];
  for (const [i, [lift, color]] of BANDS.entries()) {
    const top = horizon - lift;
    const bottom = i + 1 < BANDS.length ? horizon - BANDS[i + 1][0] : artHeight;
    ops.push(rect(0, top, artWidth, bottom - top, color));
    // A dithered row on the band's edge, every other column of the layer.
    for (let x = left + (left & 1); x < left + artWidth; x += 2) ops.push(rect(x - left, top - 1, 1, 1, color));
  }
  const centerX = Math.round(artWidth * SUN_AT) - left;
  const centerY = horizon - SUN_LIFT;
  return [...ops, ...disc(centerX, centerY, SUN_RADIUS, "sun"), ...disc(centerX, centerY, SUN_CORE_RADIUS, "sunCore")];
}

function disc(centerX: number, centerY: number, radius: number, color: PaletteColor): DrawOp[] {
  const ops: DrawOp[] = [];
  for (let dy = -radius; dy < radius; dy++) {
    const half = Math.floor(Math.sqrt(radius ** 2 - (dy + 0.5) ** 2));
    if (half > 0) ops.push(rect(centerX - half, centerY + dy, half * 2, 1, color));
  }
  return ops;
}
