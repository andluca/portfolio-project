import { BLINK_MS, drawBannerProps } from "./banner-props";
import type { DrawOp, Scene } from "./draw-op";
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
  { name: "banner props", factor: 1, draw: drawBannerProps },
];

/** The whole world for one frame, as seen from the view's camera. */
export function drawWorld(grid: Grid, time: number, { camera }: WorldView): DrawOp[] {
  return WORLD_LAYERS.flatMap(({ factor, draw }) => draw(layerFrame(grid, time, camera, factor)));
}

/**
 * A canvas scene of the world, seen from whatever view `getView` returns at each frame. The world
 * only changes with the grid, the camera or the blink step, so in between it hands back the same
 * ops and the canvas can skip repainting: an idle banner costs nothing.
 */
export function worldScene(getView: () => WorldView): Scene {
  let last: { artWidth: number; artHeight: number; x: number; y: number; step: number; ops: DrawOp[] } | undefined;
  return (grid, time) => {
    const { camera } = getView();
    const step = Math.floor(time / BLINK_MS);
    const isSame =
      last?.artWidth === grid.artWidth &&
      last.artHeight === grid.artHeight &&
      last.x === camera.x &&
      last.y === camera.y &&
      last.step === step;
    if (!isSame || !last) {
      last = { artWidth: grid.artWidth, artHeight: grid.artHeight, x: camera.x, y: camera.y, step, ops: drawWorld(grid, time, { camera }) };
    }
    return last.ops;
  };
}
