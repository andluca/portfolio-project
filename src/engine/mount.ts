import type { PixelLayout } from "@/domain/pixel-scale";
import type { DrawOp, Scene } from "@/scene/draw-op";
import { browserClock, createLoop, documentVisibility } from "./loop";
import { paint } from "./painter";
import { createSurface } from "./surface";
import { elementViewport } from "./viewport";

/**
 * Wires the engine to the browser: sizes the canvas to its container, then paints the scene every
 * frame it changes, until the returned function is called. The only place that asks the canvas for a context.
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
  let painted: readonly DrawOp[] | undefined;
  // The layout carries the scale, so it doubles as the painter's view without a per-frame object.
  // A scene that hands back the ops it gave last time has nothing new to show: skip the frame.
  const draw = (layout: PixelLayout, isForced: boolean) => {
    const ops = scene(layout, lastFrameTime);
    if (ops === painted && !isForced) return;
    painted = ops;
    paint(context, ops, layout);
  };

  // A resize can clear the canvas, so it always repaints at once instead of showing a blank frame.
  const surface = createSurface({
    canvas,
    context,
    viewport: elementViewport(container, window),
    onResize: (layout) => draw(layout, true),
  });
  const loop = createLoop({
    clock: browserClock(window),
    visibility: documentVisibility(document),
    onFrame(time) {
      lastFrameTime = time;
      draw(surface.layout(), false);
    },
  });

  surface.start();
  loop.start();
  return () => {
    loop.stop();
    surface.stop();
  };
}
