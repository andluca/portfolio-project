import { describe, expect, it } from "vitest";
import type { PixelLayout, Viewport } from "@/domain/pixel-scale";
import { createSurface, type SurfaceCanvas } from "./surface";
import type { ViewportSource } from "./viewport";

/** Like a real canvas, setting its size clears the bitmap. */
function fakeCanvas(): SurfaceCanvas & { clears: number } {
  let width = 300;
  let height = 150;
  return {
    clears: 0,
    get width() {
      return width;
    },
    set width(value) {
      width = value;
      this.clears++;
    },
    get height() {
      return height;
    },
    set height(value) {
      height = value;
      this.clears++;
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
    viewport,
    onResize: (layout) => resizes.push(layout),
  });
  return { canvas, viewport, resizes, surface };
}

describe("createSurface", () => {
  it("sizes the canvas to the layout on start", () => {
    // 1000×700 at DPR 1.25 → scale 3, 416×291 art, 1248×873 device pixels, 2 left over each way.
    const { canvas, surface } = setup({ cssWidth: 1000, cssHeight: 700, dpr: 1.25 });

    surface.start();

    expect({ width: canvas.width, height: canvas.height }).toEqual({ width: 416, height: 291 });
    expect(canvas.style).toEqual({ width: "998.4px", height: "698.4px", left: "0.8px", top: "1.6px" });
  });

  it("reports the layout it applied", () => {
    const { resizes, surface } = setup({ cssWidth: 1920, cssHeight: 1080, dpr: 1 });

    surface.start();

    expect(resizes).toMatchObject([{ scale: 4, artWidth: 480, artHeight: 270 }]);
    expect(surface.layout()).toBe(resizes[0]);
  });

  describe("when the viewport changes", () => {
    it("resizes the canvas to the new grid", () => {
      const { canvas, viewport, resizes, surface } = setup({ cssWidth: 1920, cssHeight: 1080, dpr: 1 });
      surface.start();

      viewport.set({ cssWidth: 1440, cssHeight: 900, dpr: 2 });

      expect({ width: canvas.width, height: canvas.height }).toEqual({ width: 480, height: 300 });
      expect(resizes.at(-1)).toMatchObject({ scale: 6, artHeight: 300 });
    });

    it("follows a devicePixelRatio change alone, as browser zoom causes", () => {
      const { canvas, viewport, surface } = setup({ cssWidth: 1920, cssHeight: 1080, dpr: 1 });
      surface.start();

      viewport.set({ cssWidth: 1920, cssHeight: 1080, dpr: 2 });

      expect(canvas.style.width).toBe("1920px");
      expect(surface.layout().scale).toBe(8);
    });

    it("keeps the bitmap when the grid stays the same, so the scene doesn't blink", () => {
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

      expect(canvas.height).toBe(270);
    });
  });
});
