import type { AvatarMode } from "@/domain/avatar";
import type { DrawOp } from "./draw-op";
import type { LayerFrame, Walker } from "./layer";
import { hillHeightAt } from "./banner-props";
import { spriteOps, type SpriteColors, type SpriteGrid } from "./sprite";

/** One walk-cycle frame lasts this long: stepped motion, never a blend (pixel-craft). */
export const WALK_STEP_MS = 120;

// Placeholder sprites, redrawn in the design pass. Head and body are shared; the legs animate.
const UPPER: SpriteGrid = [
  "...hhh...",
  "..hhhhh..",
  "..hhsss..",
  "...sss...",
  "..bbbb...",
  ".bbbbbb..",
  ".sbbbbs..",
  "..bbbb...",
  "..jjjj...",
];
const STANDING_LEGS: SpriteGrid = ["..j..j...", "..j..j...", "..k..k..."];
const WALK_LEGS: readonly SpriteGrid[] = [
  [".j....j..", "j......j.", "k......kk"],
  ["..j..j...", "..j..j...", "..kk.k..."],
  ["...jj....", "...jj....", "...kk...."],
  ["..j..j...", "..j..j...", "..k..kk.."],
];
/** Arrived: one arm raised, looking at the building. */
const ARRIVED_UPPER: SpriteGrid = [...UPPER.slice(0, 4), "..bbbb.s.", ".bbbbbbs.", ".sbbbb...", ...UPPER.slice(7)];

const WALK_CYCLE = WALK_LEGS.map((legs) => [...UPPER, ...legs]);
const STANDING = [...UPPER, ...STANDING_LEGS];
const ARRIVED = [...ARRIVED_UPPER, ...STANDING_LEGS];
/** Getting up from the hill: kneeling, knees under him. */
const RISING = [...UPPER, "..jjjj..."];
const COLORS: SpriteColors = { h: "ink", s: "paper", b: "amber", j: "ink", k: "muted" };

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
