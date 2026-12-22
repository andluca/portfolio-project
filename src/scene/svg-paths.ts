import type { PaletteColor, RectOp } from "./draw-op";

/**
 * Pixel art for HTML: one SVG path per color, each rect a closed box in it. Far fewer elements
 * than a rect per run, for art whose rects don't overlap (a sprite's runs never do).
 */
export function svgPaths(ops: readonly RectOp[]): { color: PaletteColor; d: string }[] {
  const byColor = new Map<PaletteColor, string>();
  for (const { x, y, width, height, color } of ops) byColor.set(color, `${byColor.get(color) ?? ""}M${x} ${y}h${width}v${height}h-${width}z`);
  return [...byColor].map(([color, d]) => ({ color, d }));
}
