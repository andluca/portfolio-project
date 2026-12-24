import { describe, expect, it } from "vitest";
import { rect } from "./draw-op";
import { flatten } from "./flatten";
import { paintGrid } from "./testing";

// Performance (2026-12-24): a building's strokes, painted over each other or column by column,
// become the fewest rects that look the same, so a frame costs less.

const grid = { artWidth: 12, artHeight: 8 };

describe("flatten", () => {
  const layered = [rect(1, 1, 10, 6, "paper"), rect(3, 2, 4, 3, "brick"), rect(4, 3, 1, 1, "white")];

  it("looks exactly like the strokes it came from, what's on top kept", () => {
    expect(paintGrid(flatten(layered), grid)).toEqual(paintGrid(layered, grid));
  });

  it("paints no pixel twice, and leaves the unpainted ones alone", () => {
    const covered = flatten(layered).reduce((sum, op) => sum + op.width * op.height, 0);

    expect(covered).toBe(paintGrid(layered, grid).flat().filter(Boolean).length);
  });

  it("joins a wall drawn column by column into one rect", () => {
    const columns = Array.from({ length: 9 }, (_, x) => rect(x, 0, 1, 5, "brick"));

    expect(flatten(columns)).toEqual([rect(0, 0, 9, 5, "brick")]);
  });

  it("works left of and above the origin, where buildings are drawn from", () => {
    expect(flatten([rect(-4, -3, 2, 1, "brick"), rect(-2, -3, 2, 1, "brick")])).toEqual([rect(-4, -3, 4, 1, "brick")]);
    expect(flatten([])).toEqual([]);
  });
});
