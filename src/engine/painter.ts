import type { DrawOp } from "@/scene/draw-op";
import { palette } from "@/styles/tokens";
import { changedRows, compose, createFrame, type Frame } from "./frame";

/** The parts of a 2D context the painter uses. */
export type PaintContext = Pick<CanvasRenderingContext2D, "fillStyle" | "fillRect">;

/**
 * Executes draw ops in order, at art coordinates × scale. Ops are already in whole art pixels
 * (the scene snaps each parallax layer itself), so every fill lands on whole device pixels.
 * For a few rects at a time (the pixel blocks); a scene has its own painter below. It skips what
 * lies wholly off the canvas, and sets the fill color only when it changes.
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

/**
 * Paints whole scenes onto a canvas of the art's own size: composed in memory (see frame), then only
 * the rows that changed. `isForced` paints it all, for a canvas a resize has cleared.
 */
export function createScenePainter(context: Pick<CanvasRenderingContext2D, "putImageData">): (ops: readonly DrawOp[], grid: { artWidth: number; artHeight: number }, isForced: boolean) => void {
  let frame: Frame | undefined;
  let image: ImageData | undefined;
  return (ops, { artWidth, artHeight }, isForced) => {
    if (!frame || !image || frame.artWidth !== artWidth || frame.artHeight !== artHeight) {
      frame = createFrame({ artWidth, artHeight });
      image = new ImageData(new Uint8ClampedArray(frame.pixels.buffer), artWidth, artHeight);
    }
    compose(frame, ops);
    const changed = changedRows(frame);
    const rows = isForced ? { top: 0, bottom: artHeight } : changed;
    if (rows) context.putImageData(image, 0, 0, 0, rows.top, artWidth, rows.bottom - rows.top);
  };
}
