import { rect, type PaletteColor, type RectOp } from "./draw-op";

/**
 * Art drawn in overlapping strokes, as a few rects that look the same: painted in order like
 * the painter does, then read back as blocks of one color, each as wide and then as tall as it
 * goes. For art that's drawn once and shown many times (a stop's building).
 */
export function flatten(ops: readonly RectOp[]): RectOp[] {
  if (ops.length === 0) return [];
  const left = Math.min(...ops.map((op) => op.x));
  const top = Math.min(...ops.map((op) => op.y));
  const width = Math.max(...ops.map((op) => op.x + op.width)) - left;
  const height = Math.max(...ops.map((op) => op.y + op.height)) - top;
  const pixels: (PaletteColor | undefined)[] = new Array(width * height).fill(undefined);
  for (const op of ops) {
    for (let y = op.y - top; y < op.y - top + op.height; y++) pixels.fill(op.color, y * width + op.x - left, y * width + op.x - left + op.width);
  }

  const blocks: RectOp[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const color = pixels[y * width + x];
      if (!color) continue;
      let right = x + 1;
      while (right < width && pixels[y * width + right] === color) right++;
      let bottom = y + 1;
      while (bottom < height && isRun(pixels, bottom * width + x, bottom * width + right, color)) bottom++;
      for (let row = y; row < bottom; row++) pixels.fill(undefined, row * width + x, row * width + right);
      blocks.push(rect(left + x, top + y, right - x, bottom - y, color));
      x = right - 1;
    }
  }
  return blocks;
}

function isRun(pixels: readonly (PaletteColor | undefined)[], from: number, to: number, color: PaletteColor): boolean {
  for (let i = from; i < to; i++) if (pixels[i] !== color) return false;
  return true;
}
