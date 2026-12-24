import type { PaletteColor, RectOp } from "../draw-op";
import { along, drawWith } from "./kit";

/** Fields with a highway past the last city: lanes, overpasses, green signs and a few cars. */
const CARS: readonly PaletteColor[] = ["red", "paper", "churchTrim", "sun"];

export function drawHighway(from: number, to: number, base: number): RectOp[] {
  return drawWith((pen) => {
    const y = base - 3;
    pen(from, y, to - from, 3, "road");
    pen(from, y - 1, to - from, 1, "roadDark");
    for (let x = from; x < to; x += 8) pen(x, y + 1, 4, 1, "white");
    for (const x of [from + 60, to - 90]) {
      pen(x, y - 12, 50, 2, "road");
      pen(x, y - 10, 50, 1, "roadDark");
      pen(x + 6, y - 9, 2, 9, "roadDark");
      pen(x + 42, y - 9, 2, 9, "roadDark");
    }
    for (const x of [from + 140, to - 160]) {
      pen(x, y - 14, 1, 14, "roadDark");
      pen(x + 8, y - 14, 1, 14, "roadDark");
      pen(x - 2, y - 20, 13, 6, "signGreen");
      pen(x, y - 18, 9, 1, "white");
      pen(x, y - 16, 6, 1, "white");
    }
  });
}

const CAR_COUNT = 8;
const CAR_WIDTH = 7;
/** Cars keep this far from the highway's ends, and go its length once a minute. */
const CAR_MARGIN = 20;
const CAR_PERIOD = 600;

/** Cars on the highway, half heading toward São Paulo and half coming back. */
export function highwayLife(from: number, to: number, base: number, step: number): RectOp[] {
  const y = base - 3;
  const run = to - from - 2 * CAR_MARGIN - CAR_WIDTH;
  return drawWith((pen) => {
    for (let k = 0; k < CAR_COUNT; k++) {
      const distance = along(step, CAR_PERIOD, run, k / CAR_COUNT);
      const x = from + CAR_MARGIN + (k % 2 ? run - distance : distance);
      const color = CARS[k % CARS.length];
      pen(x, y - 3, CAR_WIDTH, 3, color);
      pen(x + 5, y - 4, 2, 1, color);
      pen(x + 1, y, 1, 1, "ink");
      pen(x + 5, y, 1, 1, "ink");
    }
  });
}

/** How far the hills dip around São Paulo, so the far city shows above them. */
export const SAO_PAULO_VALLEY = { reach: 90, depth: 30 };

const SAO_PAULO_TOWERS = [[-46, 5, 14], [-40, 6, 20], [-33, 4, 12], [-20, 6, 26], [-13, 5, 32], [-7, 7, 24], [8, 6, 30], [15, 5, 38], [21, 7, 28], [30, 5, 18], [36, 6, 24], [44, 4, 14]] as const;

/** São Paulo far on the horizon, small and hazy: towers, the bridge's mast, the red-and-white tower. */
export function drawFarSaoPaulo(x: number, base: number): RectOp[] {
  return drawWith((pen) => {
    for (const [dx, width, height] of SAO_PAULO_TOWERS) {
      pen(x + dx, base - height, width, height + 20, "spHaze");
      pen(x + dx, base - height, 1, height, "spHazeLight");
    }
    pen(x - 28, base - 30, 1, 30, "spHazeLight");
    pen(x - 26, base - 30, 1, 30, "spHazeLight");
    for (let k = 1; k < 6; k++) {
      pen(x - 27 - k * 2, base - 26 + k * 4, 1, 1, "spHazeLight");
      pen(x - 26 + k * 2, base - 26 + k * 4, 1, 1, "spHazeLight");
    }
    for (let y = 0; y < 44; y += 4) pen(x + 52, base - 44 + y, 1, 4, (y / 4) % 2 ? "spWhite" : "spRed");
    pen(x - 60, base, 130, 20, "spHazeDark");
  });
}
