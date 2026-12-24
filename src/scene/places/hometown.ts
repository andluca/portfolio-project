import type { RectOp } from "../draw-op";
import { drawWith, house, jitter, pingpong, type Pen } from "./kit";

/**
 * The hometown on the banner's horizon (spec §3.1): low houses with terracotta roofs, the church,
 * the water tower and the soccer field. Inspired by Severínia; the site doesn't name it.
 * Laid out on a 480-column view and centered on `center`.
 */
const LAYOUT_CENTER = 240;
const FIELD_X = 332;

/** The soccer field, relative to the hometown's center: the kids play inside it. */
export const HOMETOWN_FIELD = { from: FIELD_X - LAYOUT_CENTER, to: FIELD_X + 40 - LAYOUT_CENTER };
const TEAMS = ["red", "churchTrim"] as const;

function smallTree(pen: Pen, x: number, size: number, base: number): void {
  pen(x + Math.floor(size / 2), base - 2, 1, 2, "roofDark");
  pen(x, base - 2 - size, size, size, "tree");
  pen(x + 1, base - 1 - size, 1, 1, "treeLight");
}

function church(pen: Pen, x: number, base: number): void {
  pen(x, base - 16, 18, 16, "church");
  for (let r = 0; r < 5; r++) pen(x + r, base - 21 + r, 18 - r * 2, 1, "roof");
  pen(x + 6, base - 38, 7, 22, "church");
  pen(x + 6, base - 38, 7, 1, "churchTrim");
  for (let r = 0; r < 5; r++) pen(x + 7 + Math.floor(r / 2), base - 43 + r, 5 - Math.floor(r / 2) * 2, 1, "churchTrim");
  pen(x + 9, base - 49, 1, 6, "ink");
  pen(x + 8, base - 47, 3, 1, "ink");
  pen(x + 8, base - 34, 3, 4, "window");
  pen(x + 8, base - 6, 3, 6, "window");
  pen(x + 2, base - 12, 2, 3, "window");
  pen(x + 14, base - 12, 2, 3, "window");
  pen(x, base - 16, 18, 1, "churchTrim");
}

function waterTower(pen: Pen, x: number, base: number): void {
  pen(x + 1, base - 24, 1, 24, "ink");
  pen(x + 7, base - 24, 1, 24, "ink");
  for (let y = base - 20; y < base; y += 5) pen(x + 1, y, 7, 1, "ink");
  pen(x - 1, base - 32, 11, 8, "church");
  pen(x - 1, base - 32, 11, 1, "churchTrim");
  pen(x - 1, base - 25, 11, 1, "churchTrim");
}

function soccerField(pen: Pen, x: number, base: number): void {
  pen(x, base - 1, 40, 1, "white");
  for (const goal of [1, 35]) {
    pen(x + goal, base - 5, 1, 5, "white");
    pen(x + goal, base - 5, 4, 1, "white");
    pen(x + goal + 3, base - 5, 1, 5, "white");
  }
  pen(x + 20, base - 26, 1, 26, "ink");
  pen(x + 17, base - 28, 7, 2, "church");
}

export function drawHometown(center: number, base: number): RectOp[] {
  const offset = center - LAYOUT_CENTER;
  return drawWith((pen) => {
    let index = 0;
    const houses = (from: number, to: number) => {
      for (let x = from; x < to; ) {
        const width = 9 + Math.floor(jitter(x) * 6);
        const height = 7 + Math.floor(jitter(x + 3) * 4);
        if (x + width > to) break;
        house(pen, x + offset, width, height, index++, base);
        x += width + 2 + Math.floor(jitter(x + 9) * 3);
        if (jitter(x) < 0.3 && x + 8 < to) {
          smallTree(pen, x + offset, 6, base);
          x += 8;
        }
      }
    };
    waterTower(pen, 196 + offset, base);
    houses(209, 262);
    church(pen, 263 + offset, base);
    houses(284, 330);
    soccerField(pen, FIELD_X + offset, base);
    houses(375, 420);
  });
}

/** The hometown's extent around its center: the composition sits right of center, as on the banner sketch. */
export const HOMETOWN_SPAN = { from: 196 - 2 - LAYOUT_CENTER, to: 420 + 2 - LAYOUT_CENTER };

/** Four kids running up and down the pitch, two per team, and a bouncing ball. */
export function hometownLife(center: number, base: number, step: number): RectOp[] {
  const field = center + HOMETOWN_FIELD.from;
  return drawWith((pen) => {
    for (let k = 0; k < 4; k++) {
      const x = field + 5 + pingpong(step + k * 11, 30);
      pen(x, base - 4, 1, 1, "paper");
      pen(x, base - 3, 1, 2, TEAMS[k % 2]);
    }
    pen(field + 6 + pingpong(step + 15, 30), base - 2 - (step % 4 < 2 ? 1 : 0), 1, 1, "white");
  });
}
