import { rect, type DrawOp } from "./draw-op";
import type { LayerFrame } from "./layer";
import { hash } from "./noise";

/** Mountain heights step by this many rows, so the ridge reads as pixel art, not a smooth curve. */
const RIDGE_STEP = 2;

function ridgeHeight(worldX: number): number {
  const height = 26 + Math.sin(worldX * 0.045) * 12 + Math.sin(worldX * 0.11 + 2) * 6;
  return Math.round(height / RIDGE_STEP) * RIDGE_STEP;
}

/** Far mountains: a ridge that runs the whole world, drawn down to the bottom edge. */
export function drawMountains({ artWidth, artHeight, horizon, left }: LayerFrame): DrawOp[] {
  const ops: DrawOp[] = [];
  let start = 0;
  while (start < artWidth) {
    const height = ridgeHeight(start + left);
    let end = start + 1;
    while (end < artWidth && ridgeHeight(end + left) === height) end++;
    ops.push(rect(start, horizon - height, end - start, artHeight - horizon + height, "muted"));
    start = end;
  }
  return ops;
}

/** [x offset, width, height] of each tower in the skyline. Placeholder shapes, tuned in the design pass. */
const TOWERS = [
  [0, 8, 14],
  [9, 6, 22],
  [16, 8, 11],
  [25, 5, 30],
  [31, 9, 18],
  [41, 6, 26],
  [48, 8, 13],
  [57, 7, 20],
] as const;
/** Where the skyline starts across the opening (banner) view, as a fraction of its width. */
const SKYLINE_AT = 0.42;
const WINDOW_ROW_GAP = 3;
const WINDOW_LIT_ODDS = 0.35;

/** The Campinas skyline behind the banner hill, with a few lit windows. */
export function drawSkyline({ artWidth, artHeight, horizon, left }: LayerFrame): DrawOp[] {
  const start = Math.round(artWidth * SKYLINE_AT) - left;
  return TOWERS.flatMap(([offset, width, height], tower) => {
    const x = start + offset;
    const top = horizon - height;
    return [rect(x, top, width, artHeight - top, "ink"), ...towerWindows(tower, x, top, width, height)];
  });
}

/** Lit windows, seeded by their place in the tower, so they never reshuffle as the camera moves. */
function towerWindows(tower: number, x: number, top: number, width: number, height: number): DrawOp[] {
  const windows: DrawOp[] = [];
  for (let row = 2; row < height - 2; row += WINDOW_ROW_GAP) {
    for (let column = 1; column < width - 1; column += 2) {
      if (hash(tower * 1000 + row * 31 + column) < WINDOW_LIT_ODDS) windows.push(rect(x + column, top + row, 1, 1, "amber"));
    }
  }
  return windows;
}
