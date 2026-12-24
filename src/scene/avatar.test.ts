import { describe, expect, it } from "vitest";
import { drawWalker, WALK_STEP_MS, walkerFrame, walkStrip } from "./avatar";
import { comingOutAt, GOING_IN_FRAME_MS, goingInAt } from "./going-in";
import { hillHeightAt, hillX } from "./hill";
import { GROUND_DEPTH, layerFrame, type Walker } from "./layer";
import { paintGrid } from "./testing";
import { createWorld, walkView } from "./world";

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

  it("holds still while idle or arrived", () => {
    for (const mode of ["idle", "arrived"] as const) expect(walkerFrame(mode, 0)).toEqual(walkerFrame(mode, 7 * WALK_STEP_MS));
  });
});

// Issue 010, slow load (spec §2.4): the loader is the walk cycle in CSS, one frame per step.
describe("walkStrip", () => {
  const grid = { artWidth: 480, artHeight: 270 };
  const { frameWidth, height, frames, ops } = walkStrip();

  it("lays the walk cycle out side by side, each frame as the walker shows it at that step", () => {
    const strip = paintGrid(ops, { artWidth: frameWidth * frames, artHeight: height });
    for (let step = 0; step < frames; step++) {
      const walker = { x: Math.floor(frameWidth / 2), mode: "walking" as const, facing: "right" as const };
      const frame = layerFrame(grid, step * WALK_STEP_MS, { camera: { x: 0, y: 0 }, walker }, 1);
      const walking = paintGrid(drawWalker(frame), grid)
        .slice(frame.horizon - height, frame.horizon)
        .map((row) => row.slice(0, frameWidth));

      expect(strip.map((row) => row.slice(step * frameWidth, (step + 1) * frameWidth))).toEqual(walking);
    }
  });

  it("holds the whole cycle: the walk repeats right after its last frame", () => {
    expect(walkerFrame("walking", frames * WALK_STEP_MS)).toBe(walkerFrame("walking", 0));
  });
});

describe("drawWalker", () => {
  const grid = { artWidth: 480, artHeight: 270 };
  const view = (facing: "left" | "right") => ({ camera: { x: 100, y: 0 }, walker: { x: 260, mode: "idle" as const, facing } });

  it("stands on the ground line, centered on its x, in whole pixels", () => {
    const frame = layerFrame(grid, 0, view("right"), 1);
    const ops = drawWalker(frame);
    const left = Math.min(...ops.map((op) => op.x));
    const right = Math.max(...ops.map((op) => op.x + op.width));

    expect(Math.max(...ops.map((op) => op.y + op.height))).toBe(frame.horizon);
    expect(Math.abs((left + right) / 2 - (260 - 100))).toBeLessThanOrEqual(1);
    for (const op of ops) expect([op.x, op.y, op.width, op.height].every(Number.isInteger)).toBe(true);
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

// Spec §3.8: a building that's a street has no door: he walks up it, away from us.
describe("walking up a street", () => {
  const grid = { artWidth: 480, artHeight: 270 };
  const walker = { x: 240, mode: "idle" as const, facing: "right" as const };
  const box = (frame: ReturnType<typeof goingInAt>) => {
    const ops = drawWalker(layerFrame(grid, 0, { camera: { x: 0, y: 0 }, walker, doorway: { x: 240, frame, isStreet: true } }, 1));
    const [top, bottom] = [Math.min(...ops.map((op) => op.y)), Math.max(...ops.map((op) => op.y + op.height))];
    return { bottom, height: bottom - top };
  };

  it("takes him further up and makes him smaller at every step, and he never disappears", () => {
    const steps = Array.from({ length: 9 }, (_, step) => box(goingInAt(step * GOING_IN_FRAME_MS)));

    steps.slice(1).forEach((step, i) => {
      expect(step.bottom).toBeLessThan(steps[i].bottom);
      expect(step.height).toBeLessThanOrEqual(steps[i].height);
    });
    expect(steps.at(-1)!.height).toBeLessThan(steps[0].height);
    expect(steps.at(-1)!.height).toBeGreaterThan(0);
  });

  it("brings him back to the same spot coming out", () => {
    expect(box(comingOutAt(10_000))).toEqual(box(goingInAt(0)));
  });
});

// André, 2026-12-24: at the last stop he takes a seat on its bench.
describe("sitting on a stop's bench", () => {
  const grid = { artWidth: 480, artHeight: 270 };
  const world = createWorld([{ id: "next", x: 1000, kind: "next", emphasis: "regular", place: "road" }]);
  const ground = grid.artHeight - GROUND_DEPTH;
  /** The row under his shoes. */
  const feet = (walker: Walker) => Math.max(...world.draw(grid, 0, walkView(grid, walker)).filter((op) => op.color === "sole").map((op) => op.y + op.height));

  it("lifts his feet off the ground once he rests there, and puts them back to walk or anywhere else", () => {
    expect(feet({ x: 1000, mode: "idle", facing: "right" })).toBeLessThan(ground);
    expect(feet({ x: 1000, mode: "walking", facing: "left" })).toBe(ground);
    expect(feet({ x: 960, mode: "idle", facing: "right" })).toBe(ground);
  });
});
