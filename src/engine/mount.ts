import type { PixelLayout } from "@/domain/pixel-scale";
import type { DrawOp, Scene } from "@/scene/draw-op";
import { browserClock, createLoop, documentVisibility, eitherHidden, onScreenVisibility } from "./loop";
import { createScenePainter } from "./painter";
import { sceneNow } from "./scene-clock";
import { createSurface } from "./surface";
import { elementViewport } from "./viewport";

/** Visitors who ask for reduced motion get still art (spec §3.5). */
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Wires the engine to the browser: sizes the canvas to its container, then paints the scene every
 * frame it changes, until the returned function is called. With reduced motion there's no frame
 * loop: one still frame, painted again on each resize. The only place that asks the canvas for a context.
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
  // A scene covers its whole canvas, so the browser needn't blend it with what's behind.
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) return () => {};
  const paintScene = createScenePainter(context);

  // The first paint is already at the scene clock's time, so the first frame finds nothing new to
  // draw. With reduced motion the scene holds one still moment: time 0.
  const isStill = window.matchMedia(REDUCED_MOTION_QUERY).matches;
  let lastFrameTime = isStill ? 0 : sceneNow();
  let painted: readonly DrawOp[] | undefined;
  // The layout carries the scale, so it doubles as the painter's view without a per-frame object.
  // A scene that hands back the ops it gave last time has nothing new to show: skip the frame.
  const draw = (layout: PixelLayout, isForced: boolean) => {
    const ops = scene(layout, lastFrameTime);
    if (ops === painted && !isForced) return;
    painted = ops;
    paintScene(ops, layout, isForced);
  };

  // A resize can clear the canvas, so it always repaints at once instead of showing a blank frame.
  const surface = createSurface({
    canvas,
    viewport: elementViewport(container, window),
    onResize: (layout) => draw(layout, true),
  });
  const loop = createLoop({
    clock: browserClock(window),
    // The art is alive (issue 010), so a canvas pauses in a background tab and when scrolled out of view.
    visibility: eitherHidden(documentVisibility(document), onScreenVisibility(container, window)),
    // The frame paces the loop; the scene runs on the scene clock (see scene-clock).
    onFrame() {
      lastFrameTime = sceneNow();
      draw(surface.layout(), false);
    },
  });

  surface.start();
  if (!isStill) loop.start();
  return () => {
    loop.stop();
    surface.stop();
    // Give the bitmap's memory back: a stopped canvas is off screen, or gone.
    canvas.width = 0;
    canvas.height = 0;
  };
}
