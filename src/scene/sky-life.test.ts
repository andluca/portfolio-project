import { describe, expect, it } from "vitest";
import { layerFrame, type WorldView } from "./layer";
import { LIFE_STEP_MS } from "./places/kit";
import { SKY_LIFE_BAND, skyLifeLayer } from "./sky-life";

// Issue 010: life in the sky, pre-scripted like the cities'. Flocks of small birds in loose Vs,
// green maritacas in pairs, urubus circling high, and jets crossing with a contrail behind them.

const grid = { artWidth: 480, artHeight: 270 };
const view: WorldView = { camera: { x: 900, y: 0 } };
const at = (step: number, v: WorldView = view) => skyLifeLayer.draw(layerFrame(grid, step * LIFE_STEP_MS, v, skyLifeLayer.factor));

describe("skyLifeLayer", () => {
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

  it("draws in whole pixels", () => {
    const ops = at(12);

    expect(ops.length).toBeGreaterThan(0);
    for (const op of ops) expect([op.x, op.y, op.width, op.height].every(Number.isInteger)).toBe(true);
  });
});
