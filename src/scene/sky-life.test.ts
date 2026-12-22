import { describe, expect, it } from "vitest";
import { palette } from "@/styles/tokens";
import type { PaletteColor } from "./draw-op";
import { layerFrame, type WorldView } from "./layer";
import { LIFE_STEP_MS } from "./places/kit";
import { SKY_LIFE_BAND, skyLifeLayer } from "./sky-life";

// Issue 010: life in the sky, pre-scripted like the cities'. Flocks of small birds in loose Vs,
// green maritacas in pairs, urubus circling high, and jets crossing with a contrail behind them.

const grid = { artWidth: 480, artHeight: 270 };
const view: WorldView = { camera: { x: 900, y: 0 } };
const at = (step: number, v: WorldView = view) => skyLifeLayer.draw(layerFrame(grid, step * LIFE_STEP_MS, v, skyLifeLayer.factor));
const colorsOver = (steps: number) => new Set(Array.from({ length: steps }, (_, step) => at(step).map((op) => op.color)).flat());

describe("skyLifeLayer", () => {
  it("sits between the clouds and the far hills", () => {
    expect(skyLifeLayer.factor).toBeGreaterThan(0.2);
    expect(skyLifeLayer.factor).toBeLessThan(0.3);
  });

  it("has birds, maritacas, urubus and jets with their contrails somewhere along the sky", () => {
    const seen = new Set<PaletteColor>();
    for (let x = 0; x < 4000; x += 400) for (const op of at(37, { camera: { x, y: 0 } })) seen.add(op.color);
    for (const color of ["bird", "maritaca", "urubu", "offWhite", "cloud"] as const) expect(seen).toContain(color);
  });

  it("moves on every life step: wings flap, flocks and planes fly on", () => {
    const frames = Array.from({ length: 6 }, (_, step) => JSON.stringify(at(step)));
    expect(new Set(frames).size).toBe(frames.length);
  });

  it("flies smoothly: nothing jumps, everything moves a few pixels per step at most", () => {
    const left = (step: number) => at(step).map((op) => op.x).sort((a, b) => a - b);
    for (let step = 0; step < 600; step += 50) {
      const now = left(step);
      const next = left(step + 1);
      const nearest = (x: number) => Math.min(...next.map((other) => Math.abs(other - x)));
      expect(Math.max(...now.map(nearest))).toBeLessThanOrEqual(3);
    }
  });

  it("stays in its band of the sky, above the hills", () => {
    for (let step = 0; step < 120; step += 7) {
      const frame = layerFrame(grid, step * LIFE_STEP_MS, view, skyLifeLayer.factor);
      for (const op of skyLifeLayer.draw(frame)) {
        expect(op.y + op.height).toBeLessThanOrEqual(frame.horizon - SKY_LIFE_BAND.low);
        expect(op.y).toBeGreaterThanOrEqual(frame.horizon - SKY_LIFE_BAND.high);
      }
    }
  });

  it("draws in whole pixels and palette colors", () => {
    for (const op of at(12)) {
      expect([op.x, op.y, op.width, op.height].every(Number.isInteger)).toBe(true);
      expect(palette).toHaveProperty(op.color);
    }
    expect(colorsOver(1).size).toBeGreaterThan(0);
  });
});
