import { describe, expect, it } from "vitest";
import type { Avatar } from "./avatar";
import { ARRIVED_MS, avatarEventAt, nearestStop, positionAt, SETTLE_MS, settle, snapScroll, stepStop, stopScroll, walkAt, walkLayout } from "./walk";

// Issue 007, step 1. Spec §3.1 and §3.2: on desktop, scroll drives the walk. The first viewport
// height drops the camera from the banner onto the walk; then each stop gets an equal stretch.

const VIEWPORT = 800;
const layout = walkLayout(VIEWPORT, 11);

describe("walkLayout", () => {
  it("gives the intro one viewport height and each step between stops the same stretch", () => {
    expect(layout.introPx).toBe(VIEWPORT);
    expect(layout.perStopPx).toBeGreaterThan(0);
    expect(stopScroll(0, layout)).toBe(VIEWPORT);
    expect(stopScroll(3, layout) - stopScroll(2, layout)).toBe(layout.perStopPx);
  });

  it("ends the track when the walker reaches the last stop, so the stage releases into the footer", () => {
    // The sticky stage stays while local scroll ≤ track − viewport.
    expect(layout.trackPx - VIEWPORT).toBe(stopScroll(10, layout));
  });
});

describe("walkAt", () => {
  it.each([
    { scroll: 0, intro: 0, progress: 0, why: "the banner" },
    { scroll: VIEWPORT / 2, intro: 0.5, progress: 0, why: "halfway through the camera drop" },
    { scroll: VIEWPORT, intro: 1, progress: 0, why: "the walk starts at the first stop" },
    { scroll: -50, intro: 0, progress: 0, why: "overscroll above the page" },
  ])("is intro $intro, progress $progress at $why", ({ scroll, intro, progress }) => {
    expect(walkAt(scroll, layout)).toEqual({ intro, progress });
  });

  it("walks one stop per stretch, between stops too, and stops at the last one", () => {
    expect(walkAt(stopScroll(4, layout), layout).progress).toBe(4);
    expect(walkAt(stopScroll(4, layout) + layout.perStopPx / 4, layout).progress).toBeCloseTo(4.25);
    expect(walkAt(layout.trackPx + 500, layout)).toEqual({ intro: 1, progress: 10 });
  });
});

describe("positionAt", () => {
  const xs = [100, 250, 400];

  it("is the stop's x on a stop, and in between between stops", () => {
    expect(positionAt(1, xs)).toBe(250);
    expect(positionAt(1.5, xs)).toBe(325);
  });

  it("stays at the ends", () => {
    expect(positionAt(-1, xs)).toBe(100);
    expect(positionAt(7, xs)).toBe(400);
  });
});

describe("nearestStop", () => {
  it.each([
    [0.4, 0],
    [0.5, 1],
    [3.7, 4],
    [12, 10],
    [-2, 0],
  ])("from progress %d is stop %d", (progress, stop) => {
    expect(nearestStop(progress, 11)).toBe(stop);
  });
});

describe("snapScroll", () => {
  it("settles on the nearest stop during the walk", () => {
    expect(snapScroll(stopScroll(2, layout) + layout.perStopPx * 0.3, layout)).toBe(stopScroll(2, layout));
    expect(snapScroll(stopScroll(2, layout) + layout.perStopPx * 0.7, layout)).toBe(stopScroll(3, layout));
  });

  it("settles on the banner or the walk start during the camera drop", () => {
    expect(snapScroll(VIEWPORT * 0.3, layout)).toBe(0);
    expect(snapScroll(VIEWPORT * 0.7, layout)).toBe(VIEWPORT);
  });

  it("leaves the footer alone, past the end of the walk", () => {
    expect(snapScroll(layout.trackPx + 100, layout)).toBe(layout.trackPx + 100);
  });
});

describe("avatarEventAt", () => {
  const walking: Avatar = { mode: "walking", facing: "right" };
  const arrived: Avatar = { mode: "arrived", facing: "right" };
  const idle: Avatar = { mode: "idle", facing: "right" };

  it("keeps walking while the walk is still moving", () => {
    expect(avatarEventAt(walking, SETTLE_MS - 1, true)).toBeUndefined();
  });

  it("arrives once the walk settles on a stop", () => {
    expect(avatarEventAt(walking, SETTLE_MS, true)).toEqual({ type: "arrive" });
  });

  it("halts if the walk settles between stops", () => {
    expect(avatarEventAt(walking, SETTLE_MS, false)).toEqual({ type: "halt" });
  });

  it("rests a while after arriving", () => {
    expect(avatarEventAt(arrived, SETTLE_MS + ARRIVED_MS - 1, true)).toBeUndefined();
    expect(avatarEventAt(arrived, SETTLE_MS + ARRIVED_MS, true)).toEqual({ type: "rest" });
  });

  it("has nothing to do while idle", () => {
    expect(avatarEventAt(idle, 10_000, true)).toBeUndefined();
  });
});

describe("stepStop", () => {
  it.each([
    { from: 3, direction: 1, to: 4, why: "→ walks to the next stop" },
    { from: 3, direction: -1, to: 2, why: "← walks back one" },
    { from: -1, direction: 1, to: 0, why: "→ on the banner starts the walk" },
    { from: -1, direction: -1, to: -1, why: "← on the banner does nothing" },
    { from: 0, direction: -1, to: 0, why: "← at the first stop stays" },
    { from: 10, direction: 1, to: 10, why: "→ at the last stop stays" },
  ] as const)("$why", ({ from, direction, to }) => {
    expect(stepStop(from, direction, 11)).toBe(to);
  });
});

describe("settle", () => {
  const walking: Avatar = { mode: "walking", facing: "left" };

  it("applies every step the time calls for, in one go", () => {
    expect(settle(walking, 60_000, true)).toEqual({ mode: "idle", facing: "left" });
  });

  it("returns the same avatar when nothing is due", () => {
    expect(settle(walking, SETTLE_MS - 1, true)).toBe(walking);
  });
});
