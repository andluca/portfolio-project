import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { rect } from "@/scene/draw-op";
import { PixelCanvas } from "./PixelCanvas";

const scene = () => [rect(0, 0, 4, 4, "ink")];

let fills = 0;
let containerSize = { width: 960, height: 540 };
const resizeCallbacks = new Set<() => void>();

beforeEach(() => {
  fills = 0;
  containerSize = { width: 960, height: 540 };
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] });
  // jsdom has no canvas drawing, no layout and no ResizeObserver; these stand in for the browser.
  const context = { imageSmoothingEnabled: true, fillStyle: "", fillRect: () => fills++ };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(() => containerSize as DOMRect);
  vi.stubGlobal(
    "ResizeObserver",
    class {
      private readonly callback: () => void;
      constructor(callback: () => void) {
        this.callback = callback;
      }
      observe() {
        resizeCallbacks.add(this.callback);
      }
      disconnect() {
        resizeCallbacks.delete(this.callback);
      }
    },
  );
  vi.stubGlobal("matchMedia", () => ({ addEventListener() {}, removeEventListener() {} }));
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  resizeCallbacks.clear();
  setTabHidden(false);
});

function resizeContainer(width: number, height: number) {
  containerSize = { width, height };
  act(() => resizeCallbacks.forEach((callback) => callback()));
}

function setTabHidden(isHidden: boolean) {
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => (isHidden ? "hidden" : "visible") });
  document.dispatchEvent(new Event("visibilitychange"));
}

function nextFrames(ms = 100) {
  act(() => vi.advanceTimersByTime(ms));
}

describe("PixelCanvas", () => {
  it("renders a canvas hidden from assistive tech", () => {
    const { container } = render(<PixelCanvas scene={scene} />);

    expect(container.querySelector("canvas")).toHaveAttribute("aria-hidden", "true");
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

    nextFrames();

    expect(fills).toBeGreaterThan(1);
  });

  it("repaints as soon as its container resizes, without waiting for a frame", () => {
    const { container } = render(<PixelCanvas scene={scene} />);
    nextFrames();
    fills = 0;

    resizeContainer(800, 500);

    expect(container.querySelector("canvas")?.width).toBe(800);
    expect(fills).toBeGreaterThan(0);
  });

  it("paints nothing while the tab is hidden, and resumes when it's visible", () => {
    render(<PixelCanvas scene={scene} />);
    nextFrames();

    setTabHidden(true);
    fills = 0;
    nextFrames();
    const fillsWhileHidden = fills;
    setTabHidden(false);
    nextFrames();

    expect(fillsWhileHidden).toBe(0);
    expect(fills).toBeGreaterThan(0);
  });

  it("stops the loop when unmounted", () => {
    const { unmount } = render(<PixelCanvas scene={scene} />);
    nextFrames();

    unmount();
    fills = 0;
    nextFrames();

    expect(fills).toBe(0);
  });
});
