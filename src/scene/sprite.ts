import type { Facing } from "@/domain/avatar";
import { rect, type PaletteColor, type RectOp } from "./draw-op";

/** One string per row, one character per art pixel; "." is transparent. */
export type SpriteGrid = readonly string[];
export type SpriteColors = Readonly<Record<string, PaletteColor>>;

const TRANSPARENT = ".";

/**
 * Turns a character-grid sprite into rects with its top-left corner at (x, y). Runs of the same
 * color merge into one rect, so a 10-pixel row costs a few fills instead of ten. Sprites are drawn
 * facing right; "left" mirrors them.
 */
export function spriteOps(
  grid: SpriteGrid,
  colors: SpriteColors,
  x: number,
  y: number,
  { facing = "right" }: { facing?: Facing } = {},
): RectOp[] {
  const ops: RectOp[] = [];
  grid.forEach((line, row) => {
    const pixels = facing === "left" ? [...line].reverse().join("") : line;
    let start = 0;
    while (start < pixels.length) {
      const char = pixels[start];
      let end = start + 1;
      while (end < pixels.length && pixels[end] === char) end++;
      if (char !== TRANSPARENT) ops.push(rect(x + start, y + row, end - start, 1, colorOf(colors, char)));
      start = end;
    }
  });
  return ops;
}

function colorOf(colors: SpriteColors, char: string): PaletteColor {
  const color = colors[char];
  if (!color) throw new Error(`sprite character "${char}" has no color`);
  return color;
}
