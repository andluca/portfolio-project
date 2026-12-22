import { describe, expect, it } from "vitest";
import { palette } from "@/styles/tokens";
import { drawWalker, WALK_STEP_MS, walkerFrame } from "./avatar";
import { hillHeightAt, hillX } from "./hill";
import { layerFrame } from "./layer";
import { paintGrid } from "./testing";

// Issue 006, step 3. Spec §3.2: the avatar faces the direction of travel and plays a walk cycle
// while moving. Motion is stepped (pixel-craft): whole frames, never a blend.

describe("walkerFrame", () => {
  it("steps through a four-frame walk cycle, one frame per step", () => {
    const frames = [0, 1, 2, 3, 4].map((step) => walkerFrame("walking", step * WALK_STEP_MS).join("|"));

    expect(new Set(frames.slice(0, 4)).size).toBe(4);
    expect(frames[4]).toBe(frames[0]);
  });

  it("holds one frame for a whole step", () => {
    expect(walkerFrame("walking", 2 * WALK_STEP_MS)).toEqual(walkerFrame("walking", 3 * WALK_STEP_MS - 1));
  });

  it.each(["idle", "arrived"] as const)("holds still while %s", (mode) => {
    expect(walkerFrame(mode, 0)).toEqual(walkerFrame(mode, 7 * WALK_STEP_MS));
  });
});

describe("drawWalker", () => {
  const grid = { artWidth: 480, artHeight: 270 };
  const view = (facing: "left" | "right") => ({ camera: { x: 100, y: 0 }, walker: { x: 260, mode: "idle" as const, facing } });

  it("stands on the ground line, centered on its x, in whole pixels and palette colors", () => {
    const frame = layerFrame(grid, 0, view("right"), 1);
    const ops = drawWalker(frame);
    const left = Math.min(...ops.map((op) => op.x));
    const right = Math.max(...ops.map((op) => op.x + op.width));

    expect(Math.max(...ops.map((op) => op.y + op.height))).toBe(frame.horizon);
    expect(Math.abs((left + right) / 2 - (260 - 100))).toBeLessThanOrEqual(1);
    for (const op of ops) {
      expect([op.x, op.y, op.width, op.height].every(Number.isInteger)).toBe(true);
      expect(palette).toHaveProperty(op.color);
    }
  });

  it("mirrors when it faces left", () => {
    const right = paintGrid(drawWalker(layerFrame(grid, 0, view("right"), 1)), grid);
    const left = paintGrid(drawWalker(layerFrame(grid, 0, view("left"), 1)), grid);
    // The sprite's own columns: centered on the walker at screen x 160.
    const width = walkerFrame("idle", 0)[0].length;
    const start = 160 - Math.floor(width / 2);
    const rows = (painted: typeof right) => painted.map((row) => row.slice(start, start + width));

    expect(rows(left).map((row) => [...row].reverse())).not.toEqual(rows(left));
    expect(rows(left).map((row) => [...row].reverse().join())).toEqual(rows(right).map((row) => row.join()));
  });

  // Issue 010: him, simply: dark hair, brown skin, a dark green tee, khaki cargo pants.
  it("is André: dark hair, brown skin, a green tee and khaki cargo pants", () => {
    const seen = new Set(drawWalker(layerFrame(grid, 0, view("right"), 1)).map((op) => op.color));

    for (const color of ["hair", "skin", "tee", "khaki", "khakiShade", "sole"] as const) expect(seen).toContain(color);
  });

  it("draws nothing when the world has no walker (the banner)", () => {
    expect(drawWalker(layerFrame(grid, 0, { camera: { x: 0, y: 0 } }, 1))).toEqual([]);
  });

  // Issue 010: the intro walks him down the banner hill, so his feet follow its surface there.
  describe("on the banner hill", () => {
    const hill = hillX(grid.artWidth);
    const at = (x: number, isRising = false) =>
      layerFrame(grid, 0, { camera: { x: 0, y: 0 }, walker: { x, mode: "idle", facing: "right", ...(isRising && { isRising }) } }, 1);
    const bottom = (x: number, isRising = false) => Math.max(...drawWalker(at(x, isRising)).map((op) => op.y + op.height));
    const height = (x: number, isRising = false) => bottom(x, isRising) - Math.min(...drawWalker(at(x, isRising)).map((op) => op.y));

    it("stands on the hill's surface on the hill, and on the ground line past it", () => {
      expect(hillHeightAt(hill, grid.artWidth)).toBeGreaterThan(0);
      expect(bottom(hill)).toBe(at(hill).horizon - hillHeightAt(hill, grid.artWidth));
      expect(bottom(hill + 80)).toBe(at(hill + 80).horizon);
    });

    it("crouches while rising, shorter than standing", () => {
      expect(height(hill, true)).toBeLessThan(height(hill));
      expect(bottom(hill, true)).toBe(bottom(hill));
    });
  });
});
