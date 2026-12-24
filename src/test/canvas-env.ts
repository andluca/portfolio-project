import { act } from "@testing-library/react";
import { vi } from "vitest";

/**
 * jsdom has no canvas drawing, no layout and no ResizeObserver. This stands in for the browser so
 * components that mount the pixel engine can render in tests. Undo it with `vi.restoreAllMocks()`
 * and `vi.unstubAllGlobals()`.
 */
export function stubCanvasEnvironment(size = { width: 960, height: 540 }) {
  let paints = 0;
  let containerSize = size;
  const resizeCallbacks = new Set<() => void>();
  const context = { imageSmoothingEnabled: true, fillStyle: "", fillRect: () => paints++, clearRect: () => {}, putImageData: () => paints++ };
  vi.stubGlobal("ImageData", class {});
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
  // Canvases count as on screen: the observer reports them in view at once, as a browser's first
  // callback does, and never reports them leaving.
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      private readonly callback: (entries: { isIntersecting: boolean }[]) => void;
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        this.callback = callback;
      }
      observe() {
        this.callback([{ isIntersecting: true }]);
      }
      disconnect() {}
    },
  );

  return {
    /** How many times something has been painted on a canvas so far. */
    paints: () => paints,
    /** Resizes the canvas container and notifies its ResizeObservers. */
    resizeContainer(width: number, height: number) {
      containerSize = { width, height };
      act(() => resizeCallbacks.forEach((callback) => callback()));
    },
  };
}
