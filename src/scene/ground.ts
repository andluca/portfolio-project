import { rect, type DrawOp } from "./draw-op";
import type { LayerFrame } from "./layer";
import { jitter } from "./places/kit";

/** Rows of grass on top of the red soil. */
const GRASS_ROWS = 4;
/** One clod of darker soil per span of this many columns, scattered this deep below the grass. */
const CLOD_CELL = 6;
const CLOD_DEPTH = 48;

/** The ground everything stands on: grass with a light edge and tufts, over red soil with darker clods. */
export function drawGround({ artWidth, artHeight, horizon, left }: LayerFrame): DrawOp[] {
  const ops: DrawOp[] = [rect(0, horizon, artWidth, artHeight - horizon, "ground"), rect(0, horizon, artWidth, GRASS_ROWS, "grass"), rect(0, horizon, artWidth, 1, "grassLight")];
  for (let x = left - (((left % 3) + 3) % 3); x < left + artWidth; x += 3) if (jitter(x + 31) < 0.4) ops.push(rect(x - left, horizon - 1, 1, 1, "grass"));
  for (let cell = Math.floor(left / CLOD_CELL) - 1; cell * CLOD_CELL < left + artWidth; cell++) {
    const x = cell * CLOD_CELL + Math.floor(jitter(cell + 7) * CLOD_CELL) - left;
    const y = horizon + GRASS_ROWS + 2 + Math.floor(jitter(cell + 999) * CLOD_DEPTH);
    if (y < artHeight) ops.push(rect(x, y, 2, 1, "groundDark"));
  }
  return ops;
}
