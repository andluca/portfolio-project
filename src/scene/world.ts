import type { DrawOp } from "./draw-op";
import { drawGround } from "./ground";
import { drawMountains, drawSkyline } from "./landscape";
import { layerFrame, type Camera, type Grid, type Layer } from "./layer";
import { drawSky } from "./sky";


/** Where the camera looks at the world. */
export type WorldView = { camera: Camera };

/** How far above the walk the banner camera looks, in rows: the ground line sits lower. */
const BANNER_RISE = 30;

/** The opening view: the banner, before the walk begins. */
export const BANNER_VIEW: WorldView = { camera: { x: 0, y: -BANNER_RISE } };
/** The camera at walk height, at the start of the world. */
export const WALK_VIEW: WorldView = { camera: { x: 0, y: 0 } };

/** Back to front. Distant layers follow less of the camera's movement (parallax). */
export const WORLD_LAYERS: readonly Layer[] = [
  { name: "sky", factor: 0.1, draw: drawSky },
  { name: "mountains", factor: 0.3, draw: drawMountains },
  { name: "skyline", factor: 0.6, draw: drawSkyline },
  { name: "ground", factor: 1, draw: drawGround },
];

/** The whole world for one frame, as seen from the view's camera. */
export function drawWorld(grid: Grid, time: number, { camera }: WorldView): DrawOp[] {
  return WORLD_LAYERS.flatMap(({ factor, draw }) => draw(layerFrame(grid, time, camera, factor)));
}
