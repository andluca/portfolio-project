import type { AvatarMode } from "@/domain/avatar";
import type { DrawOp, PaletteColor, RectOp } from "./draw-op";
import { hillHeightAt } from "./hill";
import type { Doorway, LayerFrame, Walker } from "./layer";
import { spriteOps, type SpriteColors, type SpriteGrid } from "./sprite";

/**
 * André, drawn with him in the design pass (issue 010): a small, simple figure with no face. Brown
 * skin, dark hair falling to his shoulder, a dark green tee, hyper-baggy khaki cargo pants (the far
 * leg a shade darker, a pocket on the near thigh) and grey sneakers. 10 columns by 12 rows, facing
 * right; "left" mirrors him.
 */

/** One walk-cycle frame lasts this long: stepped motion, never a blend (pixel-craft). */
export const WALK_STEP_MS = 120;

const WIDTH = 10;
const COLORS: SpriteColors = { h: "hair", s: "skin", b: "tee", j: "khaki", J: "khakiShade", k: "sole" };
/** In a dark doorway, going in or coming out (spec §3.6): his silhouette. */
const SHADOW: SpriteColors = Object.fromEntries(Object.keys(COLORS).map((char) => [char, "ink"]));

const HEAD: SpriteGrid = ["..hhhh....", ".hhhhhh...", ".hhhsss...", ".hhsss...."];
/** Shoulders (his hair falls onto the back one), arms at his sides, the tee down to the hip. */
const TORSO: SpriteGrid = ["..hbbbb...", "..bbbbbb..", "..sbbbbs..", "...bbbb..."];
/** Arrived: his arm up toward the building. */
const TORSO_ARRIVED: SpriteGrid = ["..hbbbb.s.", "..bbbbbbs.", "..sbbbb...", "...bbbb..."];

const LEG_WIDTH = 3;
const BACK_LEG_LEFT = 2;
const FRONT_LEG_LEFT = BACK_LEG_LEFT + LEG_WIDTH;

/**
 * His legs: the hip, then thigh, shin and shoe rows. Each foot is `back` or `front` columns from where
 * it stands, the knee halfway. The far leg is a shade darker and its shoe narrower, so the two read
 * apart even when they touch.
 */
function legs(back: number, front: number): SpriteGrid {
  const row = () => Array<string>(WIDTH).fill(".");
  const hip = row().fill("j", BACK_LEG_LEFT, FRONT_LEG_LEFT + LEG_WIDTH);
  const lower = [1, 2, 3].map((r) => {
    const chars = row();
    const isShoe = r === 3;
    const backLeft = BACK_LEG_LEFT + Math.round((back * r) / 3);
    const frontLeft = FRONT_LEG_LEFT + Math.round((front * r) / 3);
    const paint = (from: number, width: number, char: string) => {
      for (let c = Math.max(0, from); c < Math.min(WIDTH, from + width); c++) chars[c] = char;
    };
    paint(backLeft, isShoe ? LEG_WIDTH - 1 : LEG_WIDTH, isShoe ? "k" : "J");
    paint(frontLeft, isShoe ? LEG_WIDTH + 1 : LEG_WIDTH, isShoe ? "k" : "j");
    if (r === 1) paint(frontLeft + 1, 1, "J"); // the cargo pocket
    return chars;
  });
  return [hip, ...lower].map((chars) => chars.join(""));
}

const STANDING = [...HEAD, ...TORSO, ...legs(0, 0)];
const WALK_CYCLE: readonly SpriteGrid[] = [legs(-1, 2), legs(0, 1), legs(1, -1), legs(0, 0)].map((stride) => [...HEAD, ...TORSO, ...stride]);
const ARRIVED = [...HEAD, ...TORSO_ARRIVED, ...legs(0, 0)];
/** Getting up from the hill: on one knee. */
const RISING = [...HEAD, ...TORSO, legs(0, 0)[0], ".kJJJjjj.."];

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
export function drawWalker({ walker, left, horizon, time, artWidth, doorway }: LayerFrame): DrawOp[] {
  const shade = doorway?.frame.walker;
  if (!walker || (shade === "gone" && !doorway?.passage && !doorway?.isStreet)) return [];
  const grid = walker.isRising ? RISING : walkerFrame(walker.mode, time);
  const x = walker.x - left - Math.floor(grid[0].length / 2);
  const feet = horizon - hillHeightAt(walker.x, artWidth);
  if (doorway?.isStreet) return walkingUp(doorway, walker.x - left, feet);
  if (doorway?.passage) return walkingIn(doorway, x, feet, doorway.x - left + doorway.passage);
  return spriteOps(grid, shade === "shadow" ? SHADOW : COLORS, x, feet - grid.length, { facing: walker.facing });
}

/** Columns he covers per frame walking into an open passage. */
const PASSAGE_STEP = 2;

/**
 * Walking into a building through its open passage, or out of it: no door, he just walks on, a
 * step deeper, until the passage's far side (`edge`) hides him.
 */
function walkingIn({ frame: { into, facing } }: Doorway, x: number, feet: number, edge: number): DrawOp[] {
  const grid = into === 0 ? STANDING : WALK_CYCLE[into % WALK_CYCLE.length];
  const deeper = Math.min(2, Math.floor(into / 2));
  return spriteOps(grid, COLORS, x + into * PASSAGE_STEP, feet - deeper - grid.length, { facing: into === 0 ? "right" : facing })
    .filter((op) => op.x < edge)
    .map((op) => ({ ...op, width: Math.min(op.width, edge - op.x) }));
}

/** What's left of his size with each step up a street, and how far each takes him. */
const AWAY = { shrink: 0.06, rows: 1.2 };

/** Walking up a building's street, away from us and smaller with each step; or back down it, toward us. */
function walkingUp({ frame: { into, facing } }: Doorway, x: number, feet: number): DrawOp[] {
  const cycle = facing === "left" ? DOWN_CYCLE : UP_CYCLE;
  const grid = shrunk(into === 0 ? STANDING : cycle[into % cycle.length], 1 - into * AWAY.shrink);
  return spriteOps(grid, COLORS, x - Math.floor(grid[0].length / 2), feet - Math.round(into * AWAY.rows) - grid.length);
}

/** A sprite at a smaller size, by leaving out rows and columns: still whole art pixels. */
function shrunk(grid: SpriteGrid, scale: number): SpriteGrid {
  const pick = (size: number) => Array.from({ length: Math.round(size * scale) }, (_, i) => Math.floor((i + 0.5) / scale));
  const columns = pick(grid[0].length);
  return pick(grid.length).map((row) => columns.map((column) => grid[row][column]).join(""));
}

/** André standing, his feet on `feet`: in a building's room (spec §3.6). */
export function standingOps(x: number, feet: number): RectOp[] {
  return spriteOps(STANDING, COLORS, x, feet - STANDING.length);
}

/** Frames in one row, frame after frame, each a sprite width apart. */
export type SpriteStrip = { frameWidth: number; height: number; frames: number; ops: RectOp[] };

const strip = (cycle: readonly SpriteGrid[]): SpriteStrip => ({
  frameWidth: WIDTH,
  height: cycle[0].length,
  frames: cycle.length,
  ops: cycle.flatMap((grid, frame) => spriteOps(grid, COLORS, frame * WIDTH, 0)),
});

/**
 * The walk cycle as a strip: the slow-load walker (spec §2.4) steps through it in CSS, one frame
 * per WALK_STEP_MS, before the engine is up.
 */
export const walkStrip = (): SpriteStrip => strip(WALK_CYCLE);

// ---- In the projects' neighborhood, seen from above: he also walks toward us and away ----

/** Toward us: his hair framing a face with no features. */
const FRONT: SpriteGrid = ["...hhhh...", "..hhhhhh..", "..hssssh..", "..hssssh..", "..hbbbbh..", "..bbbbbb..", "..sbbbbs..", "...bbbb..."];
/** Away: his hair down to the shoulders. */
const BACK: SpriteGrid = ["...hhhh...", "..hhhhhh..", "..hhhhhh..", "..hhhhhh..", "..bhhhhb..", "..bbbbbb..", "..sbbbbs..", "...bbbb..."];
/** His legs from the front or the back: both down, or one lifted. */
const LEGS_DOWN: SpriteGrid = ["..jjjjjj..", "..jjjJJJ..", "..jjjJJJ..", "..kkk.kkk."];
const LEFT_UP: SpriteGrid = ["..jjjjjj..", "..jjjJJJ..", "..kkkJJJ..", ".....kkk.."];
const RIGHT_UP: SpriteGrid = ["..jjjjjj..", "..jjjJJJ..", "..jjjkkk..", "..kkk....."];
const facingUs = (body: SpriteGrid) => [LEFT_UP, LEGS_DOWN, RIGHT_UP, LEGS_DOWN].map((legsOf) => [...body, ...legsOf]);

// ---- On the last stop's bench, facing us: a coffee in his hand, his feet off the ground ----

/** Under his lap: his legs hanging, or one of them swung up. */
const LEGS_HANGING: SpriteGrid = ["..jjjjjj..", "..jjjJJJ..", "..jjjJJJ..", "..kkk.kkk."];
const LEFT_SWUNG: SpriteGrid = ["..jjjjjj..", "..jjjJJJ..", "..kkkJJJ..", ".....kkk.."];
const RIGHT_SWUNG: SpriteGrid = ["..jjjjjj..", "..jjjJJJ..", "..jjjkkk..", "..kkk....."];
const SWING = [LEGS_HANGING, LEFT_SWUNG, LEGS_HANGING, RIGHT_SWUNG];
/** His body with the cup (w) on his lap, and up for a sip, under his chin. */
const CUP_DOWN: SpriteGrid = [...FRONT.slice(0, 6), "..sbbbbs..", "...bbbsww."];
const CUP_UP: SpriteGrid = [...FRONT.slice(0, 3), "..hsssshww", "..hbbbbsww", "..bbbbbs..", "..sbbbb...", "...bbbb..."];
/** Life steps a swing of his legs lasts, and how often and how long he sips. */
const SWING_STEPS = 5;
const SIP = { every: 70, from: 50, until: 60 };
/** His shoes hang this many rows over the ground. */
const DANGLE = 2;

/** André on a bench at x, his feet swinging, taking a sip now and then. */
export function drawSeated(x: number, ground: number, step: number): DrawOp[] {
  const at = step % SIP.every;
  const isSipping = at >= SIP.from && at < SIP.until;
  const grid = [...(isSipping ? CUP_UP : CUP_DOWN), ...SWING[Math.floor(step / SWING_STEPS) % SWING.length]];
  return spriteOps(grid, { ...COLORS, w: "white" }, x - Math.floor(WIDTH / 2), ground - DANGLE - grid.length);
}

const DOWN_CYCLE = facingUs(FRONT);
const UP_CYCLE = facingUs(BACK);

/** His walk cycles in the neighborhood; the second frame of `down` and `up` is him standing. */
export const strollStrips = (): Record<"side" | "down" | "up", SpriteStrip> => ({ side: walkStrip(), down: strip(DOWN_CYCLE), up: strip(UP_CYCLE) });

// ---- On the banner hill: sitting with his laptop on his lap ----

/** Sitting, legs out in front; the laptop rests on his thighs. The hand is filled in per step. */
const SITTING_BODY: SpriteGrid = ["..hbbbb...", "..bbbbbb..", "...bbbb...", "...bbbb...", "..jjjjjjj.", "..jJjjjjj.", ".kJJJJJJkk"];
/** His hand on the deck, and lifted a row between taps: sprite rows and column. */
const HAND_DOWN_ROW = HEAD.length + 2;
const HAND_UP_ROW = HEAD.length + 1;
const HAND_COLUMN = 8;
/** Life steps per tap, and the bursts: he taps for TAP_BURST steps out of every TAP_CYCLE, then rests. */
const TAP_STEPS = 2;
const TAP_CYCLE = 40;
const TAP_BURST = 28;

/** Him sitting at a life step: the head holds still, one hand taps the keys in bursts. */
export function sittingFrame(step: number): SpriteGrid {
  const isHandUp = Math.floor(step / TAP_STEPS) % 2 === 1 && step % TAP_CYCLE < TAP_BURST;
  const handRow = isHandUp ? HAND_UP_ROW : HAND_DOWN_ROW;
  return [...HEAD, ...SITTING_BODY].map((row, r) => (r === handRow ? row.slice(0, HAND_COLUMN) + "s" + row.slice(HAND_COLUMN + 1) : row));
}

/** The sitting sprite, centered on x with its bottom row on `ground`. */
export function drawSitting(x: number, ground: number, step: number): DrawOp[] {
  const grid = sittingFrame(step);
  return spriteOps(grid, COLORS, x - Math.floor(grid[0].length / 2), ground - grid.length);
}

/**
 * His laptop from the side, hinge on the far end: the lid tipped back with its inner edge lit (G), a
 * light deck over a dark underside, the near corner rounded.
 */
const LAPTOP: SpriteGrid = [".....a", "....Ga", "....Ga", "...Ga.", "AAAAa.", ".aaaa."];
export const LAPTOP_WIDTH = LAPTOP[0].length;
/** On his lap: the laptop's left edge this many columns right of his center, its bottom this many rows up from his. */
export const LAPTOP_ON_LAP = { dx: 2, rise: 3 } as const;
/** The screen's glow, one tone per life step: it brightens to white and eases back, then rests. */
const GLOW: readonly PaletteColor[] = ["screen", "screen", "screenGlow", "white", "white", "screenGlow", "screen", "screen", "screen", "screen", "screen", "screen"];

/** The laptop at a life step, with its left edge at x and its bottom row on `ground`. */
export function drawLaptop(x: number, ground: number, step: number): DrawOp[] {
  const colors: SpriteColors = { A: "laptopLid", a: "laptopEdge", G: GLOW[step % GLOW.length] };
  return spriteOps(LAPTOP, colors, x, ground - LAPTOP.length);
}
