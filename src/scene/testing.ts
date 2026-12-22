import type { DrawOp, PaletteColor } from "./draw-op";

/** A painted art grid, row by row; `undefined` where nothing was drawn. */
export type PaintedGrid = (PaletteColor | undefined)[][];

/**
 * Paints ops onto a grid the way the painter does (later ops cover earlier ones), clipped to the
 * grid. Tests use it to assert what ends up on screen instead of how the ops were built.
 */
export function paintGrid(ops: readonly DrawOp[], { artWidth, artHeight }: { artWidth: number; artHeight: number }): PaintedGrid {
  const grid: PaintedGrid = Array.from({ length: artHeight }, () => new Array(artWidth).fill(undefined));
  for (const op of ops) {
    for (let y = Math.max(0, op.y); y < Math.min(artHeight, op.y + op.height); y++) {
      for (let x = Math.max(0, op.x); x < Math.min(artWidth, op.x + op.width); x++) grid[y][x] = op.color;
    }
  }
  return grid;
}
