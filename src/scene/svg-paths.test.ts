import { describe, expect, it } from "vitest";
import { rect } from "./draw-op";
import { svgPaths, visibleRuns } from "./svg-paths";
import { paintGrid } from "./testing";

// Issue 010, performance: pixel art in HTML as one SVG path per color instead of a rect per run.

describe("svgPaths", () => {
  it("draws every rect as a closed box in its color's path, one path per color", () => {
    const paths = svgPaths([rect(0, 0, 2, 1, "lime"), rect(3, 2, 1, 4, "ink"), rect(5, 0, 1, 1, "lime")]);

    expect(paths).toEqual([
      { color: "lime", d: "M0 0h2v1h-2zM5 0h1v1h-1z" },
      { color: "ink", d: "M3 2h1v4h-1z" },
    ]);
  });

  // Issue 010: a building's room is drawn in layers (the chalk over the board over the wall).
  describe("visibleRuns", () => {
    const grid = { artWidth: 6, artHeight: 2 };
    const layered = [rect(0, 0, 6, 2, "paper"), rect(1, 0, 4, 2, "signGreen"), rect(2, 1, 2, 1, "white")];

    it("keeps what's on top where rects overlap, so one path per color still looks the same", () => {
      expect(paintGrid(visibleRuns(layered, grid), grid)).toEqual(paintGrid(layered, grid));
    });

    it("leaves no two runs on the same pixel", () => {
      const covered = visibleRuns(layered, grid).reduce((sum, op) => sum + op.width * op.height, 0);

      expect(covered).toBe(grid.artWidth * grid.artHeight);
    });
  });
});
