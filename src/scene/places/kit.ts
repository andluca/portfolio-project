import { rect, type PaletteColor, type RectOp } from "../draw-op";

/**
 * Shared pieces for the places on the horizon (issue 010). Pieces draw in world coordinates of
 * their layer, from a ground line (`base`) upward, so the same spot always looks the same however
 * the camera moves. Ported from the design sketches André approved.
 */

/** Draws one rect; pieces call it stroke by stroke. */
export type Pen = (x: number, y: number, width: number, height: number, color: PaletteColor) => void;

/** The rects a drawing makes, with x snapped to whole art pixels. */
export function drawWith(draw: (pen: Pen) => void): RectOp[] {
  const ops: RectOp[] = [];
  draw((x, y, width, height, color) => ops.push(rect(Math.round(x), y, width, height, color)));
  return ops;
}

/**
 * The noise the design sketches used, kept so the layouts André approved come out the same.
 * Only for placing art; `noise.hash` stays the engine's noise everywhere else.
 */
export function jitter(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const WALLS: readonly PaletteColor[] = ["paper", "wallYellow", "wallPink", "wallBlue", "paper"];
const TOWERS: readonly PaletteColor[] = ["towerWhite", "towerBeige", "towerPeach", "towerGray", "towerSteel", "towerSand"];
const HAZY_TOWERS: readonly PaletteColor[] = ["hazeBlue", "hazePale", "hazeSteel"];

/** A small house with a stepped terracotta roof, a door and a row of windows. */
export function house(pen: Pen, x: number, width: number, height: number, index: number, base: number): void {
  pen(x, base - height, width, height, WALLS[index % WALLS.length]);
  for (let r = 0; r < 3; r++) pen(x - 1 + r, base - height - 3 + r, width + 2 - r * 2, 1, r === 2 ? "roofDark" : "roof");
  pen(x + 1, base - 3, 1, 3, "window");
  for (let wx = x + 4; wx + 1 < x + width - 1; wx += 3) pen(wx, base - height + 2, 1, 1, "window");
}

/** A carpet of small red-roof houses, the look of every aerial photo of these cities. */
export function roofBand(pen: Pen, from: number, to: number, seed: number, tallest: number, base: number): void {
  for (let x = from; x < to; ) {
    const width = 5 + Math.floor(jitter(x + seed) * 5);
    const height = 3 + Math.floor(jitter(x + seed + 1) * tallest);
    pen(x, base - height, width, height, WALLS[Math.floor(jitter(x) * 5)]);
    pen(x - 1, base - height - 2, width + 2, 2, jitter(x + 3) < 0.5 ? "roof" : "roofDark");
    x += width + 1;
  }
}

/** A row of round treetops. */
export function treeClump(pen: Pen, x: number, width: number, base: number): void {
  for (let i = 0; i < width; i += 4) {
    const height = 4 + Math.floor(jitter(x + i) * 3);
    pen(x + i, base - height, 5, height, "tree");
    pen(x + i + 1, base - height - 1, 3, 1, "treeLight");
  }
}

/** A tall tree with a broad canopy. */
export function bigTree(pen: Pen, x: number, height: number, width: number, base: number): void {
  pen(x + Math.floor(width / 2), base - height + 6, 2, height - 6, "wood");
  pen(x, base - height, width, 7, "tree");
  pen(x + 2, base - height - 2, width - 4, 2, "tree");
  pen(x + 2, base - height, 3, 2, "treeLight");
}

export function palm(pen: Pen, x: number, height: number, base: number): void {
  pen(x, base - height, 1, height, "wood");
  for (const [dx, dy, w] of [[-3, 0, 3], [1, 0, 3], [-2, -1, 5], [-4, 1, 2], [3, 1, 2]] as const) pen(x + dx, base - height + dy, w, 1, "palm");
}

/** An imperial palm up close: a tall pale trunk two columns wide, a green crownshaft, a wide crown of 26 columns. */
export function imperialPalm(pen: Pen, x: number, height: number, base: number): void {
  pen(x, base - height, 2, height, "towerShade");
  pen(x, base - height, 1, height, "lightGray");
  pen(x, base - height - 4, 2, 4, "treeLight");
  const top = base - height - 4;
  const fronds = [[-6, 0, 6], [2, 0, 6], [-9, 1, 4], [7, 1, 4], [-11, 2, 3], [10, 2, 3], [-12, 3, 2], [12, 3, 2], [-3, -1, 8], [-1, -2, 4]] as const;
  for (const [dx, dy, width] of fronds) pen(x + dx, top + dy, width, 1, dy < 1 ? "palm" : "tree");
}

/** A residential or office tower with a grid of windows and one of a few rooftops. Hazy towers stand further back. */
export function tower(pen: Pen, x: number, width: number, height: number, seed: number, base: number, isHazy = false): void {
  const colors = isHazy ? HAZY_TOWERS : TOWERS;
  const color = colors[Math.floor(jitter(seed) * colors.length)];
  const shade = isHazy ? "hazeShade" : "towerShade";
  const windowColor = isHazy ? "hazeWindow" : "towerWindow";
  pen(x, base - height, width, height, color);
  pen(x + width - 1, base - height, 1, height, shade);
  for (let y = base - height + 2; y < base - 2; y += 3) for (let wx = x + 1; wx < x + width - 2; wx += 2) pen(wx, y, 1, 1, windowColor);
  const top = jitter(seed + 5);
  if (top < 0.3) pen(x + 1, base - height - 2, Math.max(2, width - 4), 2, shade);
  else if (top < 0.45) {
    pen(x + 1, base - height - 3, width - 2, 3, color);
    pen(x + 2, base - height - 5, width - 4, 2, color);
  } else if (top < 0.55 && width >= 8) {
    pen(x + 2, base - height - 1, width - 4, 1, "offWhite");
    pen(x + Math.floor(width / 2) - 1, base - height - 1, 2, 1, "red");
  }
  if (jitter(seed + 9) < 0.2) pen(x + Math.floor(width / 2), base - height - 6, 1, 4, "ink");
}

/** Still water with a few light ripples. */
export function lake(pen: Pen, x: number, width: number, base: number): void {
  pen(x, base - 4, width, 4, "lake");
  pen(x + 1, base - 5, width - 2, 1, "lake");
  for (let k = 4; k < width - 8; k += 13) pen(x + k, base - 2 - (k % 2), 6, 1, "lakeLight");
}

/**
 * Life on the horizon (issue 010): pre-scripted loops, like a GIF. The scene moves on once per
 * step, so things move in visible steps, and every loop repeats within a minute.
 */
export const LIFE_STEP_MS = 100;
export const LIFE_LOOP_STEPS = 600;

export function lifeStep(time: number): number {
  return Math.floor(time / LIFE_STEP_MS);
}

/** Up to `span` and back down, one per step: a back-and-forth that repeats every 2 × span steps. */
export function pingpong(step: number, span: number): number {
  return span - Math.abs((step % (2 * span)) - span);
}

/**
 * How far along a stretch of `length` something is, going round it once every `period` steps,
 * starting `phase` (0–1) of the way in. Whole pixels, so it moves in steps.
 */
export function along(step: number, period: number, length: number, phase = 0): number {
  return Math.floor((((step % period) / period + phase) % 1) * length);
}
