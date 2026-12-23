import { rect, type RectOp } from "./draw-op";

/** Art pixels on a side of one block: chunky at any scale. */
export const BLOCK_SIZE = 12;

/** A 4×4 ordered-dither matrix: each block's level, so every level spreads evenly over the screen. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const BAYER_SIDE = 4;
export const BLOCK_LEVELS = BAYER.length;

/**
 * The ink blocks of the getting-in transition (spec §3.6): at `level` 0 none, at BLOCK_LEVELS the
 * whole grid. Each level adds blocks and never takes any away, so the screen fills (or, counted
 * down, clears) without flicker.
 */
export function pixelBlocks({ artWidth, artHeight }: { artWidth: number; artHeight: number }, level: number, size = BLOCK_SIZE): RectOp[] {
  const ops: RectOp[] = [];
  if (level <= 0) return ops;
  for (let row = 0; row * size < artHeight; row++) {
    for (let column = 0; column * size < artWidth; column++) {
      if (BAYER[(row % BAYER_SIDE) * BAYER_SIDE + (column % BAYER_SIDE)] < level) ops.push(rect(column * size, row * size, size, size, "ink"));
    }
  }
  return ops;
}
