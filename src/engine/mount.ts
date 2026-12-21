import type { PixelLayout } from "@/domain/pixel-scale";
import type { Scene } from "@/scene/draw-op";
import { browserClock, createLoop, documentVisibility } from "./loop";
import { paint } from "./painter";
import { createSurface } from "./surface";
import { elementViewport } from "./viewport";

/**
 * Wires the engine to the browser: sizes the canvas to its container, then paints the scene every
 * frame until the returned function is called. The only place that asks the canvas for a context.
 */
export function mountPixelCanvas({
  container,
  canvas,
  scene,
}: {
  container: HTMLElement;
  canvas: HTMLCanvasElement;
  scene: Scene;
}): () => void {
  const context = canvas.getContext("2d");
  if (!context) return () => {};

  let lastFrameTime = 0;
  // The layout carries the scale, so it doubles as the painter's view without a per-frame object.
  const draw = (layout: PixelLayout) => paint(context, scene(layout, lastFrameTime), layout);

  // A resize clears the canvas, so it repaints at once instead of showing a blank frame.
  const surface = createSurface({ canvas, context, viewport: elementViewport(container, window), onResize: draw });
  const loop = createLoop({
    clock: browserClock(window),
    visibility: documentVisibility(document),
    onFrame(time) {
      lastFrameTime = time;
      draw(surface.layout());
    },
  });

  surface.start();
  loop.start();
  return () => {
    loop.stop();
    surface.stop();
  };
}
