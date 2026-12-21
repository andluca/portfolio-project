import type { DrawOp } from "@/scene/draw-op";
import { palette } from "@/styles/tokens";

/** The parts of a 2D context the painter uses. */
export type PaintContext = Pick<CanvasRenderingContext2D, "fillStyle" | "fillRect">;

/** The world position at the canvas's top-left corner, in art pixels. */
export type Camera = { x: number; y: number };

const ORIGIN: Camera = { x: 0, y: 0 };

/**
 * Executes draw ops in order. The camera snaps to whole art pixels before anything is scaled
 * (pixel-craft), so every fill lands on whole device pixels. Runs every frame: no allocation.
 */
export function paint(
  context: PaintContext,
  ops: readonly DrawOp[],
  { scale, camera = ORIGIN }: { scale: number; camera?: Camera },
): void {
  const cameraX = Math.round(camera.x);
  const cameraY = Math.round(camera.y);
  for (const op of ops) {
    context.fillStyle = palette[op.color];
    context.fillRect((op.x - cameraX) * scale, (op.y - cameraY) * scale, op.width * scale, op.height * scale);
  }
}
