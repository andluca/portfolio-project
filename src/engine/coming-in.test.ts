import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { COMING_IN_MS, GOING_IN_FRAME_MS } from "@/scene/going-in";
import { stubCanvasEnvironment } from "@/test/canvas-env";
import { playComingIn } from "./coming-in";

// Issue 010, getting in (spec §3.6): arriving from the walk, the page inside shows all ink at
// first, and the pixel blocks clear off it.

let canvasEnv: ReturnType<typeof stubCanvasEnvironment>;
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] });
  canvasEnv = stubCanvasEnvironment();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("playComingIn", () => {
  it("covers the page in ink at once, before the browser paints it", () => {
    playComingIn({ canvas: document.createElement("canvas"), win: window, onDone: () => {} });

    expect(canvasEnv.fills()).toBeGreaterThan(0);
  });

  it("covers the whole viewport in whole device pixels, even its leftover edge", () => {
    const canvas = document.createElement("canvas");
    playComingIn({ canvas, win: window, onDone: () => {} });

    expect(canvas.width).toBeGreaterThanOrEqual(window.innerWidth);
    expect(canvas.height).toBeGreaterThanOrEqual(window.innerHeight);
  });

  it("clears the blocks off frame by frame, then says it's done", () => {
    const onDone = vi.fn();
    playComingIn({ canvas: document.createElement("canvas"), win: window, onDone });

    vi.advanceTimersByTime(COMING_IN_MS - GOING_IN_FRAME_MS);
    expect(onDone).not.toHaveBeenCalled();
    vi.advanceTimersByTime(GOING_IN_FRAME_MS * 2);
    expect(onDone).toHaveBeenCalledOnce();
  });

  it("stops when the page goes away", () => {
    const onDone = vi.fn();
    const stop = playComingIn({ canvas: document.createElement("canvas"), win: window, onDone });

    stop();
    vi.advanceTimersByTime(COMING_IN_MS * 2);

    expect(onDone).not.toHaveBeenCalled();
  });
});
