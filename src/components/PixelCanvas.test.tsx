import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { rect } from "@/scene/draw-op";
import { stubCanvasEnvironment } from "@/test/canvas-env";
import { PixelCanvas } from "./PixelCanvas";

const scene = () => [rect(0, 0, 4, 4, "ink")];

let canvasEnv: ReturnType<typeof stubCanvasEnvironment>;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] });
  canvasEnv = stubCanvasEnvironment({ width: 960, height: 540 });
});

afterEach(() => {
  delete document.documentElement.dataset.load;
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  setTabHidden(false);
});

/** Fills painted while `run` runs. */
function fillsDuring(run: () => void): number {
  const before = canvasEnv.fills();
  run();
  return canvasEnv.fills() - before;
}

function setTabHidden(isHidden: boolean) {
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => (isHidden ? "hidden" : "visible") });
  document.dispatchEvent(new Event("visibilitychange"));
}

function nextFrames(ms = 100) {
  act(() => vi.advanceTimersByTime(ms));
}

describe("PixelCanvas", () => {
  it("renders a canvas, and its slow-load walker, hidden from assistive tech", () => {
    const { container } = render(<PixelCanvas scene={scene} />);
    const parts = [...(container.firstElementChild?.children ?? [])];

    expect(parts).toHaveLength(2);
    for (const part of parts) expect(part).toHaveAttribute("aria-hidden", "true");
  });

  it("tells the page its art is on screen once it has painted, so the slow-load walker steps aside", () => {
    // Issue 010, slow load (spec §2.4).
    render(<PixelCanvas scene={scene} />);

    expect(document.documentElement.dataset.load).toBe("art");
  });

  it("sizes the canvas to whole device pixels of its container", () => {
    // 960×540 at DPR 1 → scale 2, 480×270 art.
    const { container } = render(<PixelCanvas scene={scene} />);
    const canvas = container.querySelector("canvas");

    expect({ width: canvas?.width, height: canvas?.height }).toEqual({ width: 960, height: 540 });
    expect(canvas).toHaveStyle({ width: "960px", height: "540px" });
  });

  it("paints the scene on every frame while mounted", () => {
    render(<PixelCanvas scene={scene} />);

    expect(fillsDuring(() => nextFrames())).toBeGreaterThan(1);
  });

  it("repaints as soon as its container resizes, without waiting for a frame", () => {
    const { container } = render(<PixelCanvas scene={scene} />);
    nextFrames();

    const fills = fillsDuring(() => canvasEnv.resizeContainer(800, 500));

    expect(container.querySelector("canvas")?.width).toBe(800);
    expect(fills).toBeGreaterThan(0);
  });

  it("paints nothing while the tab is hidden, and resumes when it's visible", () => {
    render(<PixelCanvas scene={scene} />);
    nextFrames();

    setTabHidden(true);
    const fillsWhileHidden = fillsDuring(() => nextFrames());
    setTabHidden(false);

    expect(fillsWhileHidden).toBe(0);
    expect(fillsDuring(() => nextFrames())).toBeGreaterThan(0);
  });

  describe("with a scene that hands back the same ops", () => {
    const ops = [rect(0, 0, 4, 4, "ink")];
    const stillScene = () => ops;

    it("skips repainting frames that would draw the same thing", () => {
      render(<PixelCanvas scene={stillScene} />);
      nextFrames();

      expect(fillsDuring(() => nextFrames())).toBe(0);
    });

    it("still repaints on resize, which may have cleared the canvas", () => {
      render(<PixelCanvas scene={stillScene} />);
      nextFrames();

      expect(fillsDuring(() => canvasEnv.resizeContainer(800, 500))).toBeGreaterThan(0);
    });
  });

  it("stops the loop when unmounted", () => {
    const { unmount } = render(<PixelCanvas scene={scene} />);
    nextFrames();

    unmount();

    expect(fillsDuring(() => nextFrames())).toBe(0);
  });

  describe("with reduced motion (spec §3.5)", () => {
    // A scene that changes every frame, so only a loop that has stopped shows nothing new.
    const timedScene = (_: unknown, time: number) => [rect(0, 0, 1 + (Math.floor(time) % 4), 1, "ink")];
    beforeEach(() => vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("reduce"), addEventListener() {}, removeEventListener() {} })));

    it("paints one still frame and doesn't animate", () => {
      const fills = fillsDuring(() => render(<PixelCanvas scene={timedScene} />));

      expect(fills).toBeGreaterThan(0);
      expect(fillsDuring(() => nextFrames(1_000))).toBe(0);
    });

    it("repaints the still frame when its container resizes", () => {
      render(<PixelCanvas scene={timedScene} />);

      expect(fillsDuring(() => canvasEnv.resizeContainer(800, 500))).toBeGreaterThan(0);
    });
  });
});
