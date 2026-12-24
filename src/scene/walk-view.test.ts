import { describe, expect, it } from "vitest";
import type { Avatar } from "@/domain/avatar";
import { hillX } from "./hill";
import { INTRO } from "@/domain/walk";
import { stageView, stopAtScreenX } from "./walk-view";
import { BANNER_VIEW, walkView } from "./world";

// Issue 007, step 2. Spec §3.1: scrolling from the banner drops the camera toward the ground
// line; the avatar stands up and steps onto the path at the first stop; then the walk begins.
// Issue 010: in three parts, so it isn't a dash: the camera drops while he sits, he stands up on
// the hill, then he walks down it and on to the first stop.

const grid = { artWidth: 480, artHeight: 270 };
const stopXs = [760, 910, 1060];
const walking: Avatar = { mode: "walking", facing: "right" };

describe("stageView", () => {
  it("is the banner view before any scrolling", () => {
    expect(stageView({ intro: 0, progress: 0, avatar: walking }, grid, stopXs)).toEqual(BANNER_VIEW);
  });

  it("is the walk at the first stop once the camera has dropped", () => {
    expect(stageView({ intro: 1, progress: 0, avatar: walking }, grid, stopXs)).toEqual(
      walkView(grid, { x: 760, ...walking }),
    );
  });

  it("moves the camera without a jump through the whole intro", () => {
    const cameras = Array.from({ length: 1001 }, (_, i) => stageView({ intro: i / 1000, progress: 0, avatar: walking }, grid, stopXs).camera);

    cameras.slice(1).forEach((camera, i) => {
      expect(Math.abs(camera.x - cameras[i].x)).toBeLessThanOrEqual(2);
      expect(Math.abs(camera.y - cameras[i].y)).toBeLessThanOrEqual(2);
    });
  });

  const at = (intro: number) => stageView({ intro, progress: 0, avatar: walking }, grid, stopXs).walker;

  it("keeps him sitting on the hill while the camera drops", () => {
    expect(at(INTRO.standUpAt - 0.001)).toBeUndefined();
  });

  it("stands him up on the hill, rising first, then standing", () => {
    expect(at(INTRO.standUpAt)).toEqual({ x: hillX(grid.artWidth), mode: "idle", facing: "right", isRising: true });
    expect(at(INTRO.walkFrom - 0.001)).toEqual({ x: hillX(grid.artWidth), mode: "idle", facing: "right" });
  });

  it("walks him from the hill to the first stop, never backwards", () => {
    const xs = Array.from({ length: 101 }, (_, i) => at(INTRO.walkFrom + ((1 - INTRO.walkFrom) * i) / 100)?.x ?? NaN);

    expect(xs[0]).toBeCloseTo(hillX(grid.artWidth));
    expect(xs[100]).toBe(760);
    xs.slice(1).forEach((x, i) => expect(x).toBeGreaterThanOrEqual(xs[i]));
  });

  it("puts the walker between two stops mid-walk, in the avatar's state", () => {
    const view = stageView({ intro: 1, progress: 1.5, avatar: { mode: "walking", facing: "left" } }, grid, stopXs);

    expect(view.walker).toEqual({ x: 985, mode: "walking", facing: "left" });
  });
});

describe("stopAtScreenX", () => {
  const view = walkView(grid, { x: 910, mode: "idle", facing: "right" });
  const targets = stopXs.map((x) => ({ x, reach: { left: 26, right: 26 } }));
  const screenX = (worldX: number) => worldX - Math.round(view.camera.x);

  it("finds the stop whose building is under a click", () => {
    expect(stopAtScreenX(screenX(910), view, targets)).toBe(1);
    expect(stopAtScreenX(screenX(1060) + 20, view, targets)).toBe(2);
  });

  it("reaches each building as far as it is wide, on each side", () => {
    const wide = [{ x: 910, reach: { left: 10, right: 46 } }];

    expect(stopAtScreenX(screenX(910) + 40, view, wide)).toBe(0);
    expect(stopAtScreenX(screenX(910) - 40, view, wide)).toBe(-1);
    expect(stopAtScreenX(screenX(910) + 40, view, targets)).toBe(-1);
  });

  it("finds nothing on the open ground between buildings", () => {
    expect(stopAtScreenX(screenX(835), view, targets)).toBe(-1);
  });
});
