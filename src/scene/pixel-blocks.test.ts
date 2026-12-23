import { describe, expect, it } from "vitest";
import { BLOCK_LEVELS, pixelBlocks } from "./pixel-blocks";
import { paintGrid } from "./testing";

// Issue 010, getting in (spec §3.6): the screen goes to ink in chunky dithered blocks, and the
// room comes back the same way.

const grid = { artWidth: 100, artHeight: 50 };
const inked = (level: number) => paintGrid(pixelBlocks(grid, level), grid).flat().filter((color) => color === "ink").length;

describe("pixelBlocks", () => {
  it("covers nothing at level 0 and the whole screen at the last level", () => {
    expect(inked(0)).toBe(0);
    expect(inked(BLOCK_LEVELS)).toBe(grid.artWidth * grid.artHeight);
  });

  it("only ever adds blocks as the level rises, so the screen fills without flicker", () => {
    for (let level = 1; level <= BLOCK_LEVELS; level++) {
      const before = paintGrid(pixelBlocks(grid, level - 1), grid);
      const after = paintGrid(pixelBlocks(grid, level), grid);

      expect(inked(level)).toBeGreaterThan(inked(level - 1));
      expect(before.every((row, y) => row.every((color, x) => color !== "ink" || after[y][x] === "ink"))).toBe(true);
    }
  });

  it("spreads each level's blocks over the whole screen, not in one corner", () => {
    const painted = paintGrid(pixelBlocks(grid, 2), grid);
    const inkIn = (from: number, to: number) => painted.flatMap((row) => row.slice(from, to)).filter((color) => color === "ink").length;

    expect(inkIn(0, grid.artWidth / 2)).toBeGreaterThan(0);
    expect(inkIn(grid.artWidth / 2, grid.artWidth)).toBeGreaterThan(0);
  });
});
