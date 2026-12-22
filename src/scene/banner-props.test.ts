import { describe, expect, it } from "vitest";
import { drawBannerProps } from "./banner-props";
import type { PaletteColor } from "./draw-op";
import { hillHeightAt } from "./hill";
import { layerFrame, type WorldView } from "./layer";
import { LIFE_STEP_MS } from "./places/kit";

// Issue 010: André on the banner hill with his laptop on his lap, seen from the side. He taps the
// keys, his head holds still, and the screen's glow pulses. When he gets up to walk he leaves the
// laptop on the grass, still glowing.

const grid = { artWidth: 480, artHeight: 270 };
const banner: WorldView = { camera: { x: 0, y: 0 } };
const walking: WorldView = { camera: { x: 0, y: 0 }, walker: { x: 600, mode: "walking", facing: "right" } };
const at = (step: number, view: WorldView = banner) => drawBannerProps(layerFrame(grid, step * LIFE_STEP_MS, view, 1));
const colors = (step: number, view?: WorldView) => new Set<PaletteColor>(at(step, view).map((op) => op.color));
const topOf = (step: number, color: PaletteColor) => Math.min(...at(step).filter((op) => op.color === color).map((op) => op.y));
const bottomOf = (step: number, colorsOf: PaletteColor[], view?: WorldView) =>
  Math.max(...at(step, view).filter((op) => colorsOf.includes(op.color)).map((op) => op.y + op.height));
const LAPTOP: PaletteColor[] = ["laptopLid", "laptopEdge"];
/** The glow's color at a step: the one screen tone on the hill. */
const GLOW_TONES: PaletteColor[] = ["screen", "screenGlow", "white"];
const glowAt = (step: number, view?: WorldView) => [...colors(step, view)].filter((color) => GLOW_TONES.includes(color));

describe("the banner hill", () => {
  it("has him sitting with his laptop on his lap, its screen lit", () => {
    const seen = colors(0);
    expect(seen.has("skin")).toBe(true);
    expect(seen.has("laptopLid")).toBe(true);
    expect(glowAt(0)).toEqual(["screen"]);
    expect(bottomOf(0, LAPTOP)).toBeLessThan(bottomOf(0, ["khaki", "khakiShade"]));
  });

  it("has him tapping the keys: his hand moves from one step to the next", () => {
    const frames = Array.from({ length: 6 }, (_, step) => JSON.stringify(at(step)));
    expect(new Set(frames).size).toBeGreaterThan(1);
  });

  it("holds his head still", () => {
    const heads = Array.from({ length: 60 }, (_, step) => `${topOf(step, "hair")},${topOf(step, "skin")}`);
    expect(new Set(heads).size).toBe(1);
  });

  it("pulses the screen's glow up to white and back, then rests on the screen color", () => {
    const glows = Array.from({ length: 24 }, (_, step) => glowAt(step));
    const flat = glows.map((tones) => tones.join());

    expect(glows.every((tones) => tones.length === 1)).toBe(true);
    expect(new Set(flat)).toEqual(new Set(GLOW_TONES));
    expect(flat.filter((tone) => tone === "screen").length).toBeGreaterThan(flat.length / 2);
    expect(flat.slice(12)).toEqual(flat.slice(0, 12));
  });

  it("draws nothing once the walk has left the hill behind, off screen", () => {
    const farOn: WorldView = { camera: { x: 2000, y: 0 }, walker: { x: 2160, mode: "walking", facing: "right" } };
    expect(at(0, farOn)).toEqual([]);
  });

  it("leaves the laptop on the grass once he's up and walking, still glowing", () => {
    const seen = colors(0, walking);
    expect(seen.has("skin")).toBe(false);
    expect(seen.has("laptopLid")).toBe(true);

    const laptop = at(0, walking).filter((op) => LAPTOP.includes(op.color));
    const ground = (op: (typeof laptop)[number]) => layerFrame(grid, 0, walking, 1).horizon - hillHeightAt(op.x, grid.artWidth);
    expect(laptop.some((op) => op.y + op.height === ground(op))).toBe(true);

    const glows = new Set(Array.from({ length: 12 }, (_, step) => glowAt(step, walking).join()));
    expect(glows).toEqual(new Set(GLOW_TONES));
  });
});
