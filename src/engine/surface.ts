import { pixelLayout, type PixelLayout } from "@/domain/pixel-scale";
import type { ViewportSource } from "./viewport";

/** The parts of a canvas the surface touches. A real HTMLCanvasElement fits. */
export type SurfaceCanvas = {
  width: number;
  height: number;
  style: { width: string; height: string; left: string; top: string };
};

export type Surface = { start(): void; stop(): void; layout(): PixelLayout };

function px(value: number): string {
  return `${value}px`;
}

const sameLayout = (a: PixelLayout, b: PixelLayout) => (Object.keys(a) as (keyof PixelLayout)[]).every((key) => a[key] === b[key]);

/**
 * Keeps the canvas at a whole-number scale of its viewport (pixel-craft): backing size, CSS size and
 * position come from pixelLayout, and smoothing goes off again after every resize, which resets it.
 */
export function createSurface({
  canvas,
  context,
  viewport,
  onResize,
}: {
  canvas: SurfaceCanvas;
  context: { imageSmoothingEnabled: boolean };
  viewport: ViewportSource;
  onResize?: (layout: PixelLayout) => void;
}): Surface {
  let current = pixelLayout(viewport.read());
  let unsubscribe: (() => void) | null = null;
  let hasApplied = false;

  function resize() {
    const next = pixelLayout(viewport.read());
    // A viewport reporting the layout already applied (a ResizeObserver's first report) changes nothing.
    if (hasApplied && sameLayout(next, current)) return;
    hasApplied = true;
    current = next;
    // Setting the size clears the bitmap even to the same value, so only touch it when it changes.
    if (canvas.width !== current.backingWidth || canvas.height !== current.backingHeight) {
      canvas.width = current.backingWidth;
      canvas.height = current.backingHeight;
    }
    canvas.style.width = px(current.cssWidth);
    canvas.style.height = px(current.cssHeight);
    canvas.style.left = px(current.left);
    canvas.style.top = px(current.top);
    context.imageSmoothingEnabled = false;
    onResize?.(current);
  }

  return {
    start() {
      if (unsubscribe) return;
      hasApplied = false;
      unsubscribe = viewport.subscribe(resize);
      resize();
    },
    stop() {
      unsubscribe?.();
      unsubscribe = null;
    },
    layout: () => current,
  };
}
