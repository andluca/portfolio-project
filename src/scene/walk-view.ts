import type { Avatar } from "@/domain/avatar";
import { positionAt } from "@/domain/walk";
import { hillX } from "./banner-props";
import { BUILDING_REACH } from "./buildings";
import type { Grid, WorldView } from "./layer";
import { BANNER_VIEW, walkView } from "./world";

/** Share of the camera drop after which the avatar has stood up and starts down the hill. */
export const STAND_UP_AT = 0.6;

/** Where the walk stands: the camera drop's share (0–1), the progress in stops, the avatar. */
export type WalkState = { intro: number; progress: number; avatar: Avatar };

const lerp = (from: number, to: number, share: number) => from + (to - from) * share;

/**
 * What the stage's camera sees (spec §3.1, §3.2). Through the intro the camera drops from the
 * banner toward the walk at the first stop, the sky lagging by parallax; past `STAND_UP_AT` the
 * avatar has left the hill and walks to the first stop. Then the camera follows the walker.
 * `stopXs` are the stops' world x, in walk order.
 */
export function stageView({ intro, progress, avatar }: WalkState, grid: Grid, stopXs: readonly number[]): WorldView {
  const firstX = stopXs[0] ?? 0;
  if (intro >= 1) return walkView(grid, { ...avatar, x: positionAt(progress, stopXs) });

  if (intro <= 0) return BANNER_VIEW;
  const target = walkView(grid, { ...avatar, x: firstX }).camera;
  const camera = { x: lerp(BANNER_VIEW.camera.x, target.x, intro), y: lerp(BANNER_VIEW.camera.y, target.y, intro) };
  if (intro < STAND_UP_AT) return { camera };
  const walkedShare = (intro - STAND_UP_AT) / (1 - STAND_UP_AT);
  return { camera, walker: { ...avatar, x: lerp(hillX(grid.artWidth), firstX, walkedShare) } };
}

/** The stop whose building is under a screen column (in art pixels) of this view, or -1. */
export function stopAtScreenX(screenX: number, { camera }: WorldView, stopXs: readonly number[]): number {
  const worldX = screenX + Math.round(camera.x);
  return stopXs.findIndex((x) => Math.abs(worldX - x) <= BUILDING_REACH);
}
