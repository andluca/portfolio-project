import { describe, expect, it } from "vitest";
import { drawBannerProps } from "./banner-props";
import { layerFrame, type WorldView } from "./layer";
import { LIFE_STEP_MS } from "./places/kit";
import type { PaletteColor } from "./draw-op";

// Issue 010: André on the banner hill, sitting behind his laptop. He types, now and then tilts his
// head up to the horizon and back down, and when he gets up to walk the laptop stays on the hill.

const grid = { artWidth: 480, artHeight: 270 };
const banner: WorldView = { camera: { x: 0, y: 0 } };
const at = (step: number, view: WorldView = banner) => drawBannerProps(layerFrame(grid, step * LIFE_STEP_MS, view, 1));
const colors = (step: number, view?: WorldView) => new Set<PaletteColor>(at(step, view).map((op) => op.color));
const topOf = (step: number, color: PaletteColor) => Math.min(...at(step).filter((op) => op.color === color).map((op) => op.y));

describe("the banner hill", () => {
  it("has him sitting behind his laptop, its screen lit", () => {
    const seen = colors(0);
    expect(seen.has("skin")).toBe(true);
    expect(seen.has("screen")).toBe(true);
    expect(seen.has("laptopBase")).toBe(true);
  });

  it("has him typing: his hands move from one step to the next", () => {
    const frames = [0, 3, 6].map((step) => JSON.stringify(at(step)));
    expect(new Set(frames).size).toBeGreaterThan(1);
  });

  it("tilts his head up to the horizon now and then, and back down to the screen", () => {
    const tops = Array.from({ length: 60 }, (_, step) => topOf(step, "skin"));
    const down = Math.max(...tops);
    const up = Math.min(...tops);
    expect(up).toBeLessThan(down);
    expect(tops.filter((top) => top === up).length).toBeGreaterThan(5);
    expect(tops.filter((top) => top === down).length).toBeGreaterThan(tops.length / 2);
  });

  it("leaves the laptop on the hill once he's up and walking", () => {
    const walking: WorldView = { camera: { x: 0, y: 0 }, walker: { x: 600, mode: "walking", facing: "right" } };
    const seen = colors(0, walking);
    expect(seen.has("screen")).toBe(true);
    expect(seen.has("skin")).toBe(false);
  });
});
