import { describe, expect, it } from "vitest";
import { BLOCK_LEVELS } from "./pixel-blocks";
import { COMING_IN_MS, COMING_OUT_MS, comingInAt, comingOutAt, GOING_IN_FRAME_MS, GOING_IN_MS, goingInAt, LEAVING_MS, leavingAt, walkIn } from "./going-in";

// Issue 010, getting in (spec §3.6), as André picked it: at the door, it opens, he steps into the
// dark, it closes, and the screen goes to ink in pixel blocks; inside, the blocks clear off the
// room. One frame every 80 ms (20% faster than the preview).

const frames = Array.from({ length: GOING_IN_MS / GOING_IN_FRAME_MS }, (_, i) => goingInAt(i * GOING_IN_FRAME_MS));
const first = (test: (frame: (typeof frames)[number]) => boolean) => frames.findIndex(test);

describe("goingInAt", () => {
  it("starts with André at the closed door, the screen clear", () => {
    expect(goingInAt(0)).toMatchObject({ door: 0, walker: "shown", blocks: 0 });
  });

  it("opens the door, then he steps into the shadow and is gone, then it closes behind him", () => {
    const opened = first((frame) => frame.door === 1);
    const shadow = first((frame) => frame.walker === "shadow");
    const gone = first((frame) => frame.walker === "gone");
    const closed = gone + frames.slice(gone).findIndex((frame) => frame.door === 0);

    expect(opened).toBeLessThan(shadow);
    expect(shadow).toBeLessThan(gone);
    expect(closed).toBeGreaterThan(gone);
  });

  it("covers the screen in blocks only once the door has closed, all of it by the end", () => {
    const blocking = first((frame) => frame.blocks > 0);

    expect(frames[blocking - 1]).toMatchObject({ door: 0, walker: "gone" });
    expect(goingInAt(GOING_IN_MS).blocks).toBe(BLOCK_LEVELS);
  });

  it("moves in steps: each frame holds for 80 ms", () => {
    expect(goingInAt(GOING_IN_FRAME_MS * 3 + 79)).toEqual(goingInAt(GOING_IN_FRAME_MS * 3));
    expect(goingInAt(GOING_IN_FRAME_MS * 3 + 79).step).toBe(3);
  });
});

describe("comingInAt", () => {
  it("clears the blocks off the room, from all ink to none", () => {
    expect(comingInAt(0)).toBe(BLOCK_LEVELS);
    expect(comingInAt(COMING_IN_MS)).toBe(0);
    for (let t = GOING_IN_FRAME_MS; t <= COMING_IN_MS; t += GOING_IN_FRAME_MS) expect(comingInAt(t)).toBeLessThan(comingInAt(t - GOING_IN_FRAME_MS));
  });
});

describe("walkIn", () => {
  it("walks him in from the room's left edge to his place, in whole steps of three art pixels", () => {
    const { from, steps } = walkIn(36);

    expect(from).toBeGreaterThanOrEqual(0);
    expect(from).toBeLessThan(10);
    expect(from + steps * 3).toBe(36);
  });
});

// Coming back (André, 2026-12-23): the same transition, the other way, at the same stop.
describe("leavingAt", () => {
  it("covers the page inside in blocks, from none to all ink", () => {
    expect(leavingAt(0)).toBeGreaterThan(0);
    expect(leavingAt(LEAVING_MS)).toBe(BLOCK_LEVELS);
    for (let t = GOING_IN_FRAME_MS; t < LEAVING_MS; t += GOING_IN_FRAME_MS) expect(leavingAt(t)).toBeGreaterThan(leavingAt(t - GOING_IN_FRAME_MS));
  });
});

describe("comingOutAt", () => {
  const frames = Array.from({ length: COMING_OUT_MS / GOING_IN_FRAME_MS }, (_, i) => comingOutAt(i * GOING_IN_FRAME_MS));
  const first = (test: (frame: (typeof frames)[number]) => boolean) => frames.findIndex(test);

  it("starts all ink, and ends with André at the closed door, the screen clear", () => {
    expect(comingOutAt(0)).toMatchObject({ blocks: BLOCK_LEVELS, walker: "gone" });
    expect(comingOutAt(COMING_OUT_MS)).toMatchObject({ door: 0, walker: "shown", blocks: 0 });
  });

  it("clears the blocks, then opens the door, and he steps out of the shadow before it closes", () => {
    const opened = first((frame) => frame.door === 1);
    const shadow = first((frame) => frame.walker === "shadow");
    const shown = first((frame) => frame.walker === "shown");
    const closed = shown + frames.slice(shown).findIndex((frame) => frame.door === 0);

    expect(frames[opened - 1].blocks).toBe(0);
    expect(opened).toBeLessThanOrEqual(shadow);
    expect(shadow).toBeLessThan(shown);
    expect(closed).toBeGreaterThan(shown);
  });
});
