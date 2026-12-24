import type { Avatar } from "@/domain/avatar";
import { INTRO, positionAt } from "@/domain/walk";
import { hillX } from "./hill";
import type { Grid, WorldView } from "./layer";
import type { Reach } from "./stops/building";
import { BANNER_VIEW, walkView } from "./world";

/** Where the walk stands: the camera drop's share (0–1), the progress in stops, the avatar. */
export type WalkState = { intro: number; progress: number; avatar: Avatar };

const lerp = (from: number, to: number, share: number) => from + (to - from) * share;

/**
 * What the stage's camera sees (spec §3.1, §3.2), with the intro in three parts (issue 010): the
 * camera drops toward the ground line while the avatar sits on the hill; he stands up, rising
 * first; then he walks down the hill to the first stop as the camera follows. Then the camera
 * follows the walker. `stopXs` are the stops' world x, in walk order.
 */
export function stageView({ intro, progress, avatar }: WalkState, grid: Grid, stopXs: readonly number[]): WorldView {
  const firstX = stopXs[0] ?? 0;
  if (intro >= 1) return walkView(grid, { ...avatar, x: positionAt(progress, stopXs) });
  if (intro <= 0) return BANNER_VIEW;

  const dropped = Math.min(1, intro / INTRO.standUpAt);
  const ground = { x: BANNER_VIEW.camera.x, y: lerp(BANNER_VIEW.camera.y, 0, dropped) };
  if (intro < INTRO.standUpAt) return { camera: ground };

  const hill = hillX(grid.artWidth);
  if (intro < INTRO.walkFrom) {
    const isRising = (intro - INTRO.standUpAt) / (INTRO.walkFrom - INTRO.standUpAt) < RISING_SHARE;
    return { camera: ground, walker: { x: hill, mode: "idle", facing: "right", ...(isRising && { isRising }) } };
  }

  const walked = (intro - INTRO.walkFrom) / (1 - INTRO.walkFrom);
  const target = walkView(grid, { ...avatar, x: firstX }).camera;
  return { camera: { x: lerp(ground.x, target.x, walked), y: 0 }, walker: { ...avatar, x: lerp(hill, firstX, walked) } };
}

/** Share of the stand-up part he spends rising from the ground, before he stands. */
const RISING_SHARE = 0.5;

/** Where a stop's building can be clicked: its world x, and how far it reaches on each side. */
export type ClickTarget = { x: number; reach: Reach };

/** The stop whose building is under a screen column (in art pixels) of this view, or -1. */
export function stopAtScreenX(screenX: number, { camera }: WorldView, targets: readonly ClickTarget[]): number {
  const worldX = screenX + Math.round(camera.x);
  return targets.findIndex(({ x, reach }) => worldX >= x - reach.left && worldX <= x + reach.right);
}
