import type { DrawOp } from "@/scene/draw-op";
import { palette } from "@/styles/tokens";

/** The parts of a 2D context the painter uses. */
export type PaintContext = Pick<CanvasRenderingContext2D, "fillStyle" | "fillRect">;

/**
 * Executes draw ops in order, at art coordinates × scale. Ops are already in whole art pixels
 * (the scene snaps each parallax layer itself), so every fill lands on whole device pixels.
 * Runs every frame: no allocation.
 */
export function paint(context: PaintContext, ops: readonly DrawOp[], { scale }: { scale: number }): void {
  for (const op of ops) {
    context.fillStyle = palette[op.color];
    context.fillRect(op.x * scale, op.y * scale, op.width * scale, op.height * scale);
  }
}
