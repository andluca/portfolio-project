import type { AvatarMode } from "@/domain/avatar";
import type { DrawOp } from "./draw-op";
import { hillHeightAt } from "./hill";
import type { LayerFrame, Walker } from "./layer";
import { spriteOps, type SpriteColors, type SpriteGrid } from "./sprite";

/**
 * André, drawn with him in the design pass (issue 010): brown skin, shoulder-length dark curly
 * hair, no beard, a dark green tee, khaki baggy pants, white sneakers. 16 columns by 31 rows, facing
 * right; "left" mirrors him.
 */

/** One walk-cycle frame lasts this long: stepped motion, never a blend (pixel-craft). */
export const WALK_STEP_MS = 120;

const COLORS: SpriteColors = {
  H: "hair",
  h: "hairLight",
  S: "skin",
  s: "skinShade",
  e: "ink",
  T: "tee",
  t: "teeShade",
  P: "khaki",
  p: "khakiShade",
  K: "offWhite",
  k: "sole",
};

/** His head, facing right; looking up, the whole head tilts back, chin raised. */
const HEAD: SpriteGrid = [
  "......hHHh......",
  "....hHHhHHHh....",
  "...HHhHHHhHHh...",
  "..hHHHHhHHHHHh..",
  "..HHhHHHHHhHHH..",
  ".hHHHHHHHSSSSHh.",
  ".HHhHHHHSSSSSSH.",
  ".HHHHHHSSSSeSSS.",
  "hHHhHHHSSSSSSSSS",
  ".HHHHHHsSSSSSSS.",
  ".HhHHHHsSSSSSSS.",
  "..HHHhHsSSSSSSs.",
  "..hHHHHHsSSSSs..",
  "...HhHHHsss.....",
];
const HEAD_UP: SpriteGrid = [
  "......hHHh......",
  "....hHHhHHHh....",
  "...HHhHHHhHHh...",
  "..hHHHHhHHHHHh..",
  "..HHhHHHHSSSHH..",
  ".hHHHHHHSSSSSSh.",
  ".HHhHHHSSSSeSSSS",
  ".HHHHHHSSSSSSSSs",
  "hHHhHHHSSSSSSSS.",
  ".HHHHHHsSSSSSSs.",
  ".HhHHHHsSSSSSs..",
  "..HHHhHHsSSSs...",
  "..hHHHHHHsss....",
  "...HhHHHsss.....",
];
const SHOULDERS: SpriteGrid = ["...HHTTTTTTTT...", "...TTTTTTTTTTT..", "..TTTTTTTTTTTTT."];
const UPPER = [...HEAD, ...SHOULDERS];

/** His arm at his side: the sleeve, then the forearm and hand, swinging `swing` columns as he walks. */
function arm(swing: number): SpriteGrid {
  return Array.from({ length: 6 }, (_, row) => {
    const chars = [...(row < 5 ? "..TTTTTTTTTTTTT." : "...TTTTTTTTTT...")];
    const column = 7 + (row >= 2 ? Math.sign(swing) : 0) + (row >= 4 ? swing - Math.sign(swing) : 0);
    chars[column] = row < 4 ? "t" : "S";
    return chars.join("");
  });
}

/** Baggy legs, the back one and the front one spread by `back` and `front` columns at the feet. */
function legs(back: number, front: number): SpriteGrid {
  const rows = 8;
  return Array.from({ length: rows }, (_, row) => {
    const chars = Array<string>(16).fill(".");
    const share = row / (rows - 1);
    const backLeft = 3 + Math.round(back * share);
    const frontLeft = 9 + Math.round(front * share);
    const isShoe = row >= rows - 2;
    const shoe = row === rows - 1 ? "k" : "K";
    for (let c = backLeft; c < backLeft + 6; c++) if (c >= 0 && c < 16) chars[c] = isShoe ? shoe : c === backLeft + 5 ? "p" : "P";
    for (let c = frontLeft; c < frontLeft + (isShoe ? 7 : 6); c++) if (c >= 0 && c < 16) chars[c] = isShoe ? shoe : c === frontLeft ? "p" : "P";
    if (row === 0) for (let c = 3; c < 15; c++) chars[c] = "P";
    return chars.join("");
  });
}

const STANDING = [...UPPER, ...arm(0), ...legs(0, 0)];
const WALK_CYCLE: readonly SpriteGrid[] = [
  [...UPPER, ...arm(2), ...legs(-4, 4)],
  [...UPPER, ...arm(1), ...legs(-2, 1)],
  [...UPPER, ...arm(-2), ...legs(2, -3)],
  [...UPPER, ...arm(-1), ...legs(1, -1)],
];
/** Arrived: his arm up toward the building, looking at it. */
const ARRIVED = [
  ...UPPER,
  "..TTTTTTtttSSS..",
  "..TTTTTTTTTTTTT.",
  "..TTTTTTTTTTTTT.",
  "..TTTTTTTTTTTTT.",
  "..TTTTTTTTTTTTT.",
  "...TTTTTTTTTT...",
  ...legs(0, 0),
];
/** Getting up from the hill: on one knee. */
const RISING = [
  ...UPPER,
  "..TTTTTTTTTTTTT.",
  "..TTTTTTTtTTTTT.",
  "...TTTTTTSTTTT..",
  "...PPPPPPPPPPPP.",
  "...PPPPPPPPPPPPP",
  "...PPPPPP.PPPPPP",
  "...kkkkkk.KKKKKK",
  "..........kkkkkk",
];

/** The sprite frame for a mode at a time: the walk cycle steps while walking, other modes hold. */
export function walkerFrame(mode: AvatarMode, time: number): SpriteGrid {
  if (mode === "walking") return WALK_CYCLE[Math.floor(time / WALK_STEP_MS) % WALK_CYCLE.length];
  return mode === "arrived" ? ARRIVED : STANDING;
}

/** The walk-cycle step, or -1 while the walker isn't walking (its sprite doesn't change then). */
export function walkStep(walker: Walker | undefined, time: number): number {
  return walker?.mode === "walking" ? Math.floor(time / WALK_STEP_MS) : -1;
}

/**
 * The walker on the ground line (or on the banner hill, while he walks down it), centered on its
 * world x, facing the way it goes.
 */
export function drawWalker({ walker, left, horizon, time, artWidth }: LayerFrame): DrawOp[] {
  if (!walker) return [];
  const grid = walker.isRising ? RISING : walkerFrame(walker.mode, time);
  const x = walker.x - left - Math.floor(grid[0].length / 2);
  const feet = horizon - hillHeightAt(walker.x, artWidth);
  return spriteOps(grid, COLORS, x, feet - grid.length, { facing: walker.facing });
}

// ---- On the banner hill: sitting behind the laptop ----

/** Typing: one hand or the other lifts a pixel over the keys. */
function sittingArms(hand: 0 | 1 | null): SpriteGrid {
  return [
    "..TTTTTTTTTTTTT..",
    `..TTTTTTTTTTTttS${hand === 0 ? "S" : "."}`,
    `..TTTTTTTTTTTT..${hand === 1 ? "S" : "."}`,
    "...TTTTTTTTTT....",
  ];
}
const LAP: SpriteGrid = ["..PPPPPPPPPPPPPPP", ".PPPPPPPPPPPPPPPP", ".KpppppppppppppKK"];

/** Life steps between hand swaps while typing, and how often and how long he looks up. */
const TYPE_STEPS = 3;
const LOOK_EVERY = 60;
const LOOK_FOR = 15;

/** Him sitting at a life step: typing, or every so often looking up at the horizon. */
export function sittingFrame(step: number): SpriteGrid {
  const isLookingUp = step % LOOK_EVERY >= LOOK_EVERY - LOOK_FOR;
  const hand = isLookingUp ? null : (Math.floor(step / TYPE_STEPS) % 2) as 0 | 1;
  return [...(isLookingUp ? HEAD_UP : HEAD), ...SHOULDERS, ...sittingArms(hand), ...LAP];
}

/** The sitting sprite, centered on x with its bottom row on `ground`. */
export function drawSitting(x: number, ground: number, step: number): DrawOp[] {
  const grid = sittingFrame(step);
  return spriteOps(grid, COLORS, x - Math.floor(grid[0].length / 2), ground - grid.length);
}

/** His laptop, open toward him: the lid with its screen glowing with code, the base with keys. */
const LAPTOP: SpriteGrid = [
  "....aAAAAAa",
  "....aGGGGGa",
  "...aGcGgGGa",
  "...aGGcccGa",
  "...aGgGGGa.",
  "..aGcccGGa.",
  "..aGGGgGa..",
  ".aBdBdBdBa.",
  "aBdBdBdBBBa",
  "aaaaaaaaaaa",
];
const LAPTOP_COLORS: SpriteColors = { A: "laptopLid", a: "laptopEdge", G: "screen", g: "screenDim", c: "code", B: "laptopBase", d: "laptopKey" };

/** The laptop with its left edge at x and its bottom row on `ground`. */
export function drawLaptop(x: number, ground: number): DrawOp[] {
  return spriteOps(LAPTOP, LAPTOP_COLORS, x, ground - LAPTOP.length);
}
