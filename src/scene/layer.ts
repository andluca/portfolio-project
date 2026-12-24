import type { Avatar } from "@/domain/avatar";
import type { DoorwayFrame } from "./going-in";
import type { PixelLayout } from "@/domain/pixel-scale";
import type { DrawOp } from "./draw-op";

/** The art grid a scene draws into. */
export type Grid = Pick<PixelLayout, "artWidth" | "artHeight">;

/** The world position at the top-left of the walk view, in art pixels; negative y looks higher. */
export type Camera = { x: number; y: number };

/** The avatar on the walk: where it stands (world x) and what it's doing; `isRising` while he gets up from the hill. */
export type Walker = Avatar & { x: number; isRising?: boolean };

/** André at a building's door (spec §3.6), going in or coming out: which building, by its world x, and the frame; `passage` is half the width of its open passage, if it has one instead of a door, and `isStreet` whether it's a street he walks up. */
export type Doorway = { x: number; frame: DoorwayFrame; passage?: number; isStreet?: boolean };

/** Where the camera looks at the world, the walker once the walk has begun, and him at a building's door. */
export type WorldView = { camera: Camera; walker?: Walker; doorway?: Doorway };

/** Rows of earth below the ground line when the camera is at walk height. */
export const GROUND_DEPTH = 54;
/** How far above the walk the banner camera looks, in rows: the ground line sits lower. */
export const BANNER_RISE = 30;
/** Rows of earth under the ground line in the banner's view. */
export const BANNER_GROUND = GROUND_DEPTH - BANNER_RISE;

/** What one layer needs to draw a frame, already moved by its parallax. */
export type LayerFrame = Grid & {
  time: number;
  /** The world x at the grid's left edge, for this layer. */
  left: number;
  /** The row of this layer's horizon: the ground line, for the nearest layer. */
  horizon: number;
  /** The walker, if the walk has begun; the banner has none. */
  walker?: Walker;
  doorway?: Doorway;
};

export type Layer = {
  name: string;
  /** How much of the camera's movement this layer follows: 1 moves with the ground, less lags. */
  factor: number;
  draw: (frame: LayerFrame) => DrawOp[];
};

/**
 * Where a layer sits for this camera. The offset snaps to whole art pixels per layer, so slow
 * layers move in visible steps (pixel-craft). Everything is measured from the bottom row, so any
 * height from 270 to 337 rows works.
 */
export function layerFrame({ artWidth, artHeight }: Grid, time: number, { camera, walker, doorway }: WorldView, factor: number): LayerFrame {
  return {
    artWidth,
    artHeight,
    time,
    left: Math.round(camera.x * factor),
    horizon: artHeight - GROUND_DEPTH - Math.round(camera.y * factor),
    walker,
    doorway,
  };
}
