import { rect, type PaletteColor, type RectOp } from "./draw-op";

/**
 * Pixel art for HTML: one SVG path per color, each rect a closed box in it. Far fewer elements
 * than a rect per run, for art whose rects don't overlap (a sprite's runs never do).
 */
export function svgPaths(ops: readonly RectOp[]): { color: PaletteColor; d: string }[] {
  const byColor = new Map<PaletteColor, string>();
  for (const { x, y, width, height, color } of ops) byColor.set(color, `${byColor.get(color) ?? ""}M${x} ${y}h${width}v${height}h-${width}z`);
  return [...byColor].map(([color, d]) => ({ color, d }));
}

/**
 * Art drawn in layers, as only its visible pixels: painted in order like the painter does, then
 * read back as one run per stretch of a color in each row. Then svgPaths, whose paths don't keep
 * the drawing order, shows the same picture.
 */
export function visibleRuns(ops: readonly RectOp[], { artWidth, artHeight }: { artWidth: number; artHeight: number }): RectOp[] {
  const grid: (PaletteColor | undefined)[][] = Array.from({ length: artHeight }, () => new Array(artWidth).fill(undefined));
  for (const op of ops) {
    for (let y = Math.max(0, op.y); y < Math.min(artHeight, op.y + op.height); y++) {
      for (let x = Math.max(0, op.x); x < Math.min(artWidth, op.x + op.width); x++) grid[y][x] = op.color;
    }
  }
  const runs: RectOp[] = [];
  grid.forEach((row, y) => {
    let start = 0;
    while (start < artWidth) {
      const color = row[start];
      let end = start + 1;
      while (end < artWidth && row[end] === color) end++;
      if (color) runs.push(rect(start, y, end - start, 1, color));
      start = end;
    }
  });
  return runs;
}
