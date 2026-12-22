import type { DrawOp } from "@/scene/draw-op";
import { palette } from "@/styles/tokens";

/** The parts of a 2D context the painter uses. */
export type PaintContext = Pick<CanvasRenderingContext2D, "fillStyle" | "fillRect">;

/**
 * Executes draw ops in order, at art coordinates × scale. Ops are already in whole art pixels
 * (the scene snaps each parallax layer itself), so every fill lands on whole device pixels.
 * Runs every frame, so it allocates nothing, skips what lies wholly off the canvas, and sets the
 * fill color only when it changes.
 */
export function paint(context: PaintContext, ops: readonly DrawOp[], { scale, artWidth, artHeight }: { scale: number; artWidth: number; artHeight: number }): void {
  let color = "";
  for (const op of ops) {
    if (op.x >= artWidth || op.y >= artHeight || op.x + op.width <= 0 || op.y + op.height <= 0) continue;
    if (op.color !== color) {
      color = op.color;
      context.fillStyle = palette[op.color];
    }
    context.fillRect(op.x * scale, op.y * scale, op.width * scale, op.height * scale);
  }
}
