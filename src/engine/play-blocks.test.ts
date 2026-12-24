import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COMING_IN_MS, comingInAt, GOING_IN_FRAME_MS } from "@/scene/going-in";
import { stubCanvasEnvironment } from "@/test/canvas-env";
import { playBlocks } from "./play-blocks";

// Issue 010, getting in (spec §3.6): arriving from the walk, the page inside shows all ink at
// first, and the pixel blocks clear off it; leaving, they cover it the same way.

let canvasEnv: ReturnType<typeof stubCanvasEnvironment>;
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] });
  canvasEnv = stubCanvasEnvironment();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const comingIn = { levelAt: comingInAt, duration: COMING_IN_MS };

describe("playBlocks", () => {
  it("covers the page in ink at once, before the browser paints it", () => {
    playBlocks({ canvas: document.createElement("canvas"), win: window, ...comingIn, onDone: () => {} });

    expect(canvasEnv.paints()).toBeGreaterThan(0);
  });

  it("covers the whole viewport in whole device pixels, even its leftover edge", () => {
    const canvas = document.createElement("canvas");
    playBlocks({ canvas, win: window, ...comingIn, onDone: () => {} });

    expect(canvas.width).toBeGreaterThanOrEqual(window.innerWidth);
    expect(canvas.height).toBeGreaterThanOrEqual(window.innerHeight);
  });

  it("plays its levels frame by frame, then says it's done", () => {
    const onDone = vi.fn();
    playBlocks({ canvas: document.createElement("canvas"), win: window, ...comingIn, onDone });

    vi.advanceTimersByTime(COMING_IN_MS - GOING_IN_FRAME_MS);
    expect(onDone).not.toHaveBeenCalled();
    vi.advanceTimersByTime(GOING_IN_FRAME_MS * 2);
    expect(onDone).toHaveBeenCalledOnce();
  });

  it("stops when the page goes away", () => {
    const onDone = vi.fn();
    const stop = playBlocks({ canvas: document.createElement("canvas"), win: window, ...comingIn, onDone });

    stop();
    vi.advanceTimersByTime(COMING_IN_MS * 2);

    expect(onDone).not.toHaveBeenCalled();
  });
});
