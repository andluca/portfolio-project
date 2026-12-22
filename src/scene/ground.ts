import { rect, type DrawOp } from "./draw-op";
import type { LayerFrame } from "./layer";

/** The earth below the ground line, the base everything in the world stands on. */
export function drawGround({ artWidth, artHeight, horizon }: LayerFrame): DrawOp[] {
  return [rect(0, horizon, artWidth, artHeight - horizon, "ground")];
}
