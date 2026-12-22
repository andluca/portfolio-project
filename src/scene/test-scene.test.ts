import { describe, expect, it } from "vitest";
import { pixelLayout } from "@/domain/pixel-scale";
import { palette } from "@/styles/tokens";
import { testScene } from "./test-scene";

// The test scene exists to prove the engine: whole art pixels, palette colors, and the ground on
// the bottom edge whatever the viewport. Its exact drawing is free to change.
const layouts = [
  pixelLayout({ cssWidth: 1920, cssHeight: 1080, dpr: 1 }), // 480×270, the design size
  pixelLayout({ cssWidth: 1440, cssHeight: 900, dpr: 2 }), // 480×300, extra sky
  pixelLayout({ cssWidth: 360, cssHeight: 780, dpr: 3 }), // 135×292, a narrow phone
  pixelLayout({ cssWidth: 800, cssHeight: 500, dpr: 1 }), // 800×337, capped sky
];

describe("testScene", () => {
  describe.each(layouts)("on a $artWidth×$artHeight art grid", (layout) => {
    const { artWidth, artHeight } = layout;
    const ops = testScene(layout);

    it("draws something", () => {
      expect(ops.length).toBeGreaterThan(0);
    });

    it("draws whole art pixels inside the grid", () => {
      for (const op of ops) {
        expect([op.x, op.y, op.width, op.height].every(Number.isInteger)).toBe(true);
        expect(op.width).toBeGreaterThan(0);
        expect(op.height).toBeGreaterThan(0);
        expect(op.x).toBeGreaterThanOrEqual(0);
        expect(op.y).toBeGreaterThanOrEqual(0);
        expect(op.x + op.width).toBeLessThanOrEqual(artWidth);
        expect(op.y + op.height).toBeLessThanOrEqual(artHeight);
      }
    });

    it("uses palette colors only", () => {
      for (const op of ops) {
        expect(Object.keys(palette)).toContain(op.color);
      }
    });

    it("fills the whole grid first, so no pixel is left transparent", () => {
      expect(ops[0]).toMatchObject({ x: 0, y: 0, width: artWidth, height: artHeight });
    });

    it("lays the ground across the full width, down to the bottom row", () => {
      const ground = ops.find((op) => op.color === "ground");

      expect(ground).toMatchObject({ x: 0, width: artWidth });
      expect(ground && ground.y + ground.height).toBe(artHeight);
    });

    it("marks both edge columns, so a cropped or shifted canvas shows up in snapshots", () => {
      expect(ops.some((op) => op.x === 0 && op.width === 1)).toBe(true);
      expect(ops.some((op) => op.x === artWidth - 1 && op.width === 1)).toBe(true);
    });
  });
});
