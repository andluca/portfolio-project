import type { DrawOp, PaletteColor } from "@/scene/draw-op";
import { palette } from "@/styles/tokens";

/**
 * A frame of pixel art in memory, one 32-bit number per art pixel, beside the one shown before it.
 * Composing here and sending the canvas only the rows that changed takes one image instead of the
 * thousands of rects a scene is made of, ten times a second (2026-12-24: it was most of the page's idle cost).
 */
export type Frame = { artWidth: number; artHeight: number; pixels: Uint32Array<ArrayBuffer>; shown: Uint32Array<ArrayBuffer> };

export function createFrame({ artWidth, artHeight }: { artWidth: number; artHeight: number }): Frame {
  return { artWidth, artHeight, pixels: new Uint32Array(artWidth * artHeight), shown: new Uint32Array(artWidth * artHeight) };
}

/** Palette colors as a canvas stores them: red in the lowest byte, opaque. Every platform a browser runs on is little-endian. */
const COLORS = Object.fromEntries(
  Object.entries(palette).map(([name, hex]) => {
    const rgb = parseInt(hex.slice(1), 16);
    return [name, ((255 << 24) | ((rgb & 255) << 16) | (rgb & 0xff00) | (rgb >> 16)) >>> 0];
  }),
) as Record<PaletteColor, number>;

const WIDE = 24;

/** Paints the ops into the frame, in order, each clipped to it. Runs for every new frame, so it allocates nothing. */
export function compose({ artWidth, artHeight, pixels }: Frame, ops: readonly DrawOp[]): void {
  for (const op of ops) {
    const left = Math.max(0, op.x);
    const right = Math.min(artWidth, op.x + op.width);
    if (left >= right) continue;
    const color = COLORS[op.color];
    const bottom = Math.min(artHeight, op.y + op.height);
    for (let y = Math.max(0, op.y); y < bottom; y++) {
      const from = y * artWidth + left;
      const to = y * artWidth + right;
      // Most of a scene is windows and tiles a few pixels wide: calling fill() for them costs more than the pixels.
      if (to - from > WIDE) pixels.fill(color, from, to);
      else for (let i = from; i < to; i++) pixels[i] = color;
    }
  }
}

/** The rows, from `top` up to `bottom`, where the frame differs from the one last asked about, or none. Remembers this one as shown. */
export function changedRows({ artWidth, pixels, shown }: Frame): { top: number; bottom: number } | undefined {
  let first = 0;
  while (first < pixels.length && pixels[first] === shown[first]) first++;
  if (first === pixels.length) return undefined;
  let last = pixels.length - 1;
  while (pixels[last] === shown[last]) last--;
  shown.set(pixels);
  return { top: Math.floor(first / artWidth), bottom: Math.floor(last / artWidth) + 1 };
}
