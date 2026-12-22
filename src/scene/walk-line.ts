import type { Building } from "./buildings";
import { rect, type DrawOp } from "./draw-op";
import type { Layer } from "./layer";

/** The line starts this many columns before the first stop. */
const LINE_LEAD = 40;

/**
 * The walk's line along the ground (spec §3.2): dim ahead, amber from its start up to the walker.
 * It starts just before the first building and never ends: past the last one it runs on into the
 * horizon.
 */
export function walkLineLayer(buildings: readonly Building[]): Layer {
  const lineStart = buildings.length > 0 ? buildings[0].x - LINE_LEAD : Infinity;
  return {
    name: "walk line",
    factor: 1,
    draw({ artWidth, horizon, left, walker }): DrawOp[] {
      const start = Math.max(0, lineStart - left);
      if (start >= artWidth) return [];
      const ops = [rect(start, horizon, artWidth - start, 1, "muted")];
      const end = walker ? Math.min(artWidth, walker.x - left) : start;
      if (end > start) ops.push(rect(start, horizon, end - start, 1, "amber"));
      return ops;
    },
  };
}
