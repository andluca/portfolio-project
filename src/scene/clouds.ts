import { rect, type DrawOp } from "./draw-op";
import type { LayerFrame } from "./layer";
import { jitter } from "./places/kit";

/** One small, far cloud per span of this many columns, high in the sky (issue 010: deep in the sky, far away). */
const CLOUD_CELL = 70;
/** Clouds float between these many rows above the horizon. */
const CLOUD_TOP = 236;
const CLOUD_BAND = 100;
/** Clouds drift one column to the left this often: a slow breeze, in steps. */
const DRIFT_MS = 800;

export function drawClouds({ artWidth, horizon, left, time }: LayerFrame): DrawOp[] {
  const ops: DrawOp[] = [];
  // Drifting is the same as the layer sliding a little further: clouds stay world-anchored.
  const origin = left + Math.floor(time / DRIFT_MS);
  for (let cell = Math.floor(origin / CLOUD_CELL) - 1; cell * CLOUD_CELL < origin + artWidth; cell++) {
    const x = cell * CLOUD_CELL + Math.floor(jitter(cell) * 40) - origin;
    const y = horizon - CLOUD_TOP + Math.floor(jitter(cell + 50) * CLOUD_BAND);
    const width = 12 + Math.floor(jitter(cell + 90) * 20);
    ops.push(rect(x, y, width, 3, "cloud"), rect(x + 3, y - 2, width - 9, 2, "cloud"), rect(x, y + 3, width, 1, "cloudShade"));
  }
  return ops;
}
