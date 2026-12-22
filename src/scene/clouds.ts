import { rect, type DrawOp } from "./draw-op";
import type { LayerFrame } from "./layer";
import { hash } from "./noise";

/** One cloud may sit in each span of this many columns. */
const CLOUD_CELL = 90;
const CLOUD_ODDS = 0.6;
/** Clouds float this far above the horizon, give or take their hashed band. */
const CLOUD_LIFT = 56;
const CLOUD_BAND = 70;
/** A cloud is three stacked bars, each this many rows tall and narrower than the one below. */
const BAR_ROWS = 2;
const BAR_STEP = 6;

/** Flat stepped clouds drifting slower than the ground (spec §3.2, parallax). */
export function drawClouds({ artWidth, horizon, left }: LayerFrame): DrawOp[] {
  const ops: DrawOp[] = [];
  for (let cell = Math.floor(left / CLOUD_CELL) - 1; cell * CLOUD_CELL < left + artWidth; cell++) {
    if (hash(cell + 3001) >= CLOUD_ODDS) continue;
    const x = cell * CLOUD_CELL + Math.floor(hash(cell + 4001) * 40) - left;
    const y = horizon - CLOUD_LIFT - Math.floor(hash(cell + 5003) * CLOUD_BAND);
    const bars = 4 + Math.floor(hash(cell + 6007) * 4);
    ops.push(
      rect(x, y, bars * BAR_STEP, BAR_ROWS, "skyLow"),
      rect(x + BAR_STEP, y - BAR_ROWS, (bars - 2) * BAR_STEP, BAR_ROWS, "skyLow"),
      rect(x + 2 * BAR_STEP, y - 2 * BAR_ROWS, Math.max(1, bars - 4) * BAR_STEP, BAR_ROWS, "muted"),
    );
  }
  return ops;
}
