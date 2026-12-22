import { describe, expect, it } from "vitest";
import { rect } from "./draw-op";
import { svgPaths } from "./svg-paths";

// Issue 010, performance: pixel art in HTML as one SVG path per color instead of a rect per run.

describe("svgPaths", () => {
  it("draws every rect as a closed box in its color's path, one path per color", () => {
    const paths = svgPaths([rect(0, 0, 2, 1, "lime"), rect(3, 2, 1, 4, "ink"), rect(5, 0, 1, 1, "lime")]);

    expect(paths).toEqual([
      { color: "lime", d: "M0 0h2v1h-2zM5 0h1v1h-1z" },
      { color: "ink", d: "M3 2h1v4h-1z" },
    ]);
  });
});
