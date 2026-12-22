import { describe, expect, it } from "vitest";
import type { Avatar } from "@/domain/avatar";
import { hillX } from "./banner-props";
import { STAND_UP_AT, stageView, stopAtScreenX } from "./walk-view";
import { BANNER_VIEW, walkView } from "./world";

// Issue 007, step 2. Spec §3.1: scrolling from the banner drops the camera toward the ground
// line; the avatar stands up and steps onto the path at the first stop; then the walk begins.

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

  it("moves the camera smoothly through the drop: every 1% of scroll, at most 1% of the way", () => {
    const cameras = Array.from({ length: 101 }, (_, i) => stageView({ intro: i / 100, progress: 0, avatar: walking }, grid, stopXs).camera);
    const [start, end] = [cameras[0], cameras[100]];

    cameras.slice(1).forEach((camera, i) => {
      expect(Math.abs(camera.x - cameras[i].x)).toBeLessThanOrEqual(Math.abs(end.x - start.x) / 100 + 1e-9);
      expect(Math.abs(camera.y - cameras[i].y)).toBeLessThanOrEqual(Math.abs(end.y - start.y) / 100 + 1e-9);
    });
  });

  it("keeps the avatar on the hill until it stands up, then walks it from the hill to the first stop", () => {
    const at = (intro: number) => stageView({ intro, progress: 0, avatar: walking }, grid, stopXs).walker;

    expect(at(STAND_UP_AT - 0.01)).toBeUndefined();
    expect(at(STAND_UP_AT)?.x).toBeCloseTo(hillX(grid.artWidth));
    expect(at(1)?.x).toBe(760);
  });

  it("puts the walker between two stops mid-walk, in the avatar's state", () => {
    const view = stageView({ intro: 1, progress: 1.5, avatar: { mode: "walking", facing: "left" } }, grid, stopXs);

    expect(view.walker).toEqual({ x: 985, mode: "walking", facing: "left" });
  });
});

describe("stopAtScreenX", () => {
  const view = walkView(grid, { x: 910, mode: "idle", facing: "right" });
  const screenX = (worldX: number) => worldX - Math.round(view.camera.x);

  it("finds the stop whose building is under a click", () => {
    expect(stopAtScreenX(screenX(910), view, stopXs)).toBe(1);
    expect(stopAtScreenX(screenX(1060) + 20, view, stopXs)).toBe(2);
  });

  it("finds nothing on the open ground between buildings", () => {
    expect(stopAtScreenX(screenX(835), view, stopXs)).toBe(-1);
  });
});
