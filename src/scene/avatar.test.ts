import { describe, expect, it } from "vitest";
import { palette } from "@/styles/tokens";
import { drawWalker, WALK_STEP_MS, walkerFrame } from "./avatar";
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

  it("draws nothing when the world has no walker (the banner)", () => {
    expect(drawWalker(layerFrame(grid, 0, { camera: { x: 0, y: 0 } }, 1))).toEqual([]);
  });
});
