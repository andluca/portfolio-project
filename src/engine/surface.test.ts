import { describe, expect, it } from "vitest";
import type { PixelLayout, Viewport } from "@/domain/pixel-scale";
import { createSurface, type SurfaceCanvas } from "./surface";
import type { ViewportSource } from "./viewport";

/**
 * Like a real canvas, setting its size clears the bitmap and resets the context, which turns
 * smoothing back on.
 */
function fakeCanvas(): SurfaceCanvas & { context: { imageSmoothingEnabled: boolean }; clears: number } {
  const context = { imageSmoothingEnabled: true };
  let width = 300;
  let height = 150;
  return {
    context,
    clears: 0,
    get width() {
      return width;
    },
    set width(value) {
      width = value;
      this.clears++;
      context.imageSmoothingEnabled = true;
    },
    get height() {
      return height;
    },
    set height(value) {
      height = value;
      this.clears++;
      context.imageSmoothingEnabled = true;
    },
    style: { width: "", height: "", left: "", top: "" },
  };
}

function fakeViewport(initial: Viewport): ViewportSource & { set(viewport: Viewport): void } {
  let current = initial;
  const listeners = new Set<() => void>();
  return {
    read: () => current,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    set(viewport) {
      current = viewport;
      listeners.forEach((listener) => listener());
    },
  };
}

function setup(initial: Viewport) {
  const canvas = fakeCanvas();
  const viewport = fakeViewport(initial);
  const resizes: PixelLayout[] = [];
  const surface = createSurface({
    canvas,
    context: canvas.context,
    viewport,
    onResize: (layout) => resizes.push(layout),
  });
  return { canvas, viewport, resizes, surface };
}

describe("createSurface", () => {
  it("sizes the canvas to the layout on start", () => {
    // 1000×700 at DPR 1.25 → scale 3, 416×291 art, 1248×873 backing, 2 leftover device pixels each way.
    const { canvas, surface } = setup({ cssWidth: 1000, cssHeight: 700, dpr: 1.25 });

    surface.start();

    expect({ width: canvas.width, height: canvas.height }).toEqual({ width: 1248, height: 873 });
    expect(canvas.style).toEqual({ width: "998.4px", height: "698.4px", left: "0.8px", top: "1.6px" });
  });

  it("turns smoothing off after sizing the canvas", () => {
    const { canvas, surface } = setup({ cssWidth: 1920, cssHeight: 1080, dpr: 1 });

    surface.start();

    expect(canvas.context.imageSmoothingEnabled).toBe(false);
  });

  it("reports the layout it applied", () => {
    const { resizes, surface } = setup({ cssWidth: 1920, cssHeight: 1080, dpr: 1 });

    surface.start();

    expect(resizes).toMatchObject([{ scale: 4, artWidth: 480, artHeight: 270 }]);
    expect(surface.layout()).toBe(resizes[0]);
  });

  describe("when the viewport changes", () => {
    it("resizes the canvas and turns smoothing off again", () => {
      const { canvas, viewport, resizes, surface } = setup({ cssWidth: 1920, cssHeight: 1080, dpr: 1 });
      surface.start();

      viewport.set({ cssWidth: 1440, cssHeight: 900, dpr: 2 });

      expect({ width: canvas.width, height: canvas.height }).toEqual({ width: 2880, height: 1800 });
      expect(canvas.context.imageSmoothingEnabled).toBe(false);
      expect(resizes.at(-1)).toMatchObject({ scale: 6, artHeight: 300 });
    });

    it("follows a devicePixelRatio change alone, as browser zoom causes", () => {
      const { canvas, viewport, surface } = setup({ cssWidth: 1920, cssHeight: 1080, dpr: 1 });
      surface.start();

      viewport.set({ cssWidth: 1920, cssHeight: 1080, dpr: 2 });

      expect(canvas.width).toBe(3840);
      expect(surface.layout().scale).toBe(8);
    });

    it("keeps the bitmap when the backing size stays the same, so the scene doesn't blink", () => {
      // 1923 CSS columns still give 480 art columns at scale 4; only the position changes.
      const { canvas, viewport, resizes, surface } = setup({ cssWidth: 1920, cssHeight: 1080, dpr: 1 });
      surface.start();
      const clearsBefore = canvas.clears;

      viewport.set({ cssWidth: 1923, cssHeight: 1080, dpr: 1 });

      expect(canvas.clears).toBe(clearsBefore);
      expect(canvas.style.left).toBe("1px");
      expect(resizes).toHaveLength(2);
    });

    it("repaints nothing when the viewport reports the layout it already has", () => {
      // A ResizeObserver reports the size it starts with: that's not a change worth a frame.
      const { viewport, resizes, surface } = setup({ cssWidth: 1920, cssHeight: 1080, dpr: 1 });
      surface.start();

      viewport.set({ cssWidth: 1920, cssHeight: 1080, dpr: 1 });

      expect(resizes).toHaveLength(1);
    });

    it("stops following it after stop()", () => {
      const { canvas, viewport, surface } = setup({ cssWidth: 1920, cssHeight: 1080, dpr: 1 });
      surface.start();
      surface.stop();

      viewport.set({ cssWidth: 1440, cssHeight: 900, dpr: 2 });

      expect(canvas.width).toBe(1920);
    });
  });
});
