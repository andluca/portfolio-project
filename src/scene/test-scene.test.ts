import { describe, expect, it } from "vitest";
import { pixelLayout } from "@/domain/pixel-scale";
import { testScene } from "./test-scene";
import { paintGrid } from "./testing";

// The test scene exists to prove the engine: whole art pixels and the ground on the bottom edge
// whatever the viewport. Its exact drawing is free to change.
const layouts = [
  pixelLayout({ cssWidth: 1920, cssHeight: 1080, dpr: 1 }), // 480×270, the design size
  pixelLayout({ cssWidth: 1440, cssHeight: 900, dpr: 2 }), // 480×300, extra sky
  pixelLayout({ cssWidth: 360, cssHeight: 780, dpr: 3 }), // 135×292, a narrow phone
  pixelLayout({ cssWidth: 800, cssHeight: 500, dpr: 1 }), // 800×337, capped sky
];
const painted = (layout: (typeof layouts)[number]) => paintGrid(testScene(layout), layout);

describe("testScene", () => {
  it("covers every pixel of the grid in whole art pixels, drawing nothing outside it", () => {
    for (const layout of layouts) {
      const { artWidth, artHeight } = layout;
      for (const op of testScene(layout)) {
        expect([op.x, op.y, op.width, op.height].every(Number.isInteger)).toBe(true);
        expect(op.x).toBeGreaterThanOrEqual(0);
        expect(op.y).toBeGreaterThanOrEqual(0);
        expect(op.x + op.width).toBeLessThanOrEqual(artWidth);
        expect(op.y + op.height).toBeLessThanOrEqual(artHeight);
      }
      expect(painted(layout).flat().includes(undefined), `${artWidth}×${artHeight}`).toBe(false);
    }
  });

  it("lays the ground across the full width on the bottom row", () => {
    for (const layout of layouts) {
      expect(new Set(painted(layout).at(-1)), `${layout.artWidth}×${layout.artHeight}`).toEqual(new Set(["ground"]));
    }
  });

  it("marks both edge columns, so a cropped or shifted canvas shows up in snapshots", () => {
    for (const layout of layouts) {
      const grid = painted(layout);
      const w = layout.artWidth;

      expect(grid.some((row) => row[0] !== row[1])).toBe(true);
      expect(grid.some((row) => row[w - 1] !== row[w - 2])).toBe(true);
    }
  });
});
