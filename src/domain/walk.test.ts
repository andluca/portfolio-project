import { describe, expect, it } from "vitest";
import type { Avatar } from "./avatar";
import { ARRIVED_MS, ART_PX_PER_VIEWPORT, avatarEventAt, INTRO, nearestStop, positionAt, scrollAt, SETTLE_MS, settle, snapScroll, stepStop, stopScroll, walkAt, walkLayout } from "./walk";
import { INTRO_WALK } from "./world";

// Issue 007, step 1. Spec §3.1 and §3.2: on desktop, scroll drives the walk.
// Issue 010: at one walking pace. Each step's scroll is in proportion to the ground it covers, so the
// road between cities takes longer than a step within one, and the intro (the camera drops, the
// avatar stands up, then walks in from the hill) isn't a dash.

const VIEWPORT = 800;
// Stops as the world places them: 150 apart within a place, a road apart between places.
const XS = [1060, 1210, 1760, 1910, 2060];
const layout = walkLayout(VIEWPORT, XS);
const scrollFor = (artPx: number) => Math.round((VIEWPORT * artPx) / ART_PX_PER_VIEWPORT);
const step = (from: number) => stopScroll(from + 1, layout) - stopScroll(from, layout);

describe("walkLayout", () => {
  it("walks at one pace: each step takes scroll in proportion to the ground it covers", () => {
    XS.slice(1).forEach((x, i) => expect(step(i)).toBe(scrollFor(x - XS[i])));
    // Neighbors in one place take 0.6 of a viewport, as the walk always has.
    expect(step(0)).toBe(VIEWPORT * 0.6);
    expect(step(1)).toBeGreaterThan(3 * step(0));
  });

  it("opens with the intro: the drop and the stand-up, then the walk in from the hill at the same pace", () => {
    expect(stopScroll(0, layout)).toBe(layout.introPx);
    // The intro's last part, from the hill to the first stop, takes the walk's pace.
    expect(layout.introPx * (1 - INTRO.walkFrom)).toBeCloseTo(scrollFor(INTRO_WALK), -1);
    expect(INTRO.standUpAt).toBeGreaterThan(0);
    expect(INTRO.standUpAt).toBeLessThan(INTRO.walkFrom);
    expect(INTRO.walkFrom).toBeLessThan(1);
  });

  it("ends the track when the walker reaches the last stop, so the stage releases into the footer", () => {
    // The sticky stage stays while local scroll ≤ track − viewport.
    expect(layout.trackPx - VIEWPORT).toBe(stopScroll(XS.length - 1, layout));
  });
});

describe("walkAt", () => {
  it.each([
    { scroll: 0, intro: 0, progress: 0, why: "the banner" },
    { scroll: -50, intro: 0, progress: 0, why: "overscroll above the page" },
  ])("is intro $intro, progress $progress at $why", ({ scroll, intro, progress }) => {
    expect(walkAt(scroll, layout)).toEqual({ intro, progress });
  });

  it("is halfway through the intro halfway to the first stop, and done on it", () => {
    expect(walkAt(layout.introPx / 2, layout)).toEqual({ intro: 0.5, progress: 0 });
    expect(walkAt(stopScroll(0, layout), layout)).toEqual({ intro: 1, progress: 0 });
  });

  it("walks one stop per step, between stops too, along the road too, and stops at the last one", () => {
    expect(walkAt(stopScroll(3, layout), layout).progress).toBe(3);
    expect(walkAt(stopScroll(0, layout) + step(0) / 4, layout).progress).toBeCloseTo(0.25);
    expect(walkAt(stopScroll(1, layout) + step(1) / 2, layout).progress).toBeCloseTo(1.5);
    expect(walkAt(layout.trackPx + 500, layout)).toEqual({ intro: 1, progress: XS.length - 1 });
  });
});

describe("scrollAt", () => {
  it("is the scroll for a progress, on stops and part way along a step, the inverse of walkAt", () => {
    expect(scrollAt(2, layout)).toBe(stopScroll(2, layout));
    expect(scrollAt(1.5, layout)).toBe(stopScroll(1, layout) + step(1) / 2);
    for (const progress of [0, 0.3, 1.75, 3.2]) expect(walkAt(scrollAt(progress, layout), layout).progress).toBeCloseTo(progress);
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
  it("settles on the nearest stop during the walk, on the road too", () => {
    expect(snapScroll(stopScroll(1, layout) + step(1) * 0.3, layout)).toBe(stopScroll(1, layout));
    expect(snapScroll(stopScroll(1, layout) + step(1) * 0.7, layout)).toBe(stopScroll(2, layout));
  });

  // Issue 010: the intro is long now, so once he starts getting up he walks on instead of going back.
  it("settles back on the banner only while he still sits, else walks on to the first stop", () => {
    expect(snapScroll(layout.introPx * INTRO.standUpAt * 0.4, layout)).toBe(0);
    expect(snapScroll(layout.introPx * INTRO.standUpAt * 0.6, layout)).toBe(layout.introPx);
    expect(snapScroll(layout.introPx * 0.3, layout)).toBe(layout.introPx);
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
