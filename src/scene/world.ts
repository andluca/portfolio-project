import { drawSeated, drawWalker, walkStep } from "./avatar";
import { backdropLayer, farHillsLayer } from "./backdrop";
import { drawBannerProps } from "./banner-props";
import { lifeStep } from "./places/kit";
import { buildingsLayer, type Building } from "./buildings";
import { drawClouds } from "./clouds";
import type { DrawOp, Scene } from "./draw-op";
import { fossilsLayer } from "./fossils";
import { drawGround } from "./ground";
import { pixelBlocks } from "./pixel-blocks";
import { BANNER_RISE, layerFrame, type Grid, type Layer, type Walker, type WorldView } from "./layer";
import { drawSky } from "./sky";
import { skyLifeLayer } from "./sky-life";
import { STOP_ART } from "./stops";
import { walkLineLayer } from "./walk-line";

/** Stand in for the walker's x and the going-in frame when there are none; unlike NaN, they equal themselves. */
const NO_WALKER = -Infinity;
const NO_DOORWAY = -1;

/** The opening view: the banner, before the walk begins. */
export const BANNER_VIEW: WorldView = { camera: { x: 0, y: -BANNER_RISE } };

/** The walk's view: the camera at walk height, keeping the walker at the left third (spec §3.2). */
export function walkView({ artWidth }: Grid, walker: Walker): WorldView {
  return { camera: { x: walker.x - Math.floor(artWidth / 3), y: 0 }, walker };
}

/** A world built from its buildings: its layers, a one-frame draw, and a cached canvas scene. */
export type World = {
  /** Back to front. Distant layers follow less of the camera's movement (parallax). */
  layers: readonly Layer[];
  /** The whole world for one frame, as seen from the view. */
  draw: (grid: Grid, time: number, view: WorldView) => DrawOp[];
  /**
   * A canvas scene, seen from whatever view `getView` returns for the grid and frame time. Between
   * changes (the grid, the camera, the walker, a walk step or a life step) it hands back the
   * same ops without allocating, so the canvas skips repainting: an idle scene costs nothing.
   */
  scene: (getView: (grid: Grid, time: number) => WorldView) => Scene;
};

/** The walker, on his feet; resting at a stop with a bench, he sits on it. */
function walkerLayer(buildings: readonly Building[]): Layer {
  const benches = buildings.filter(({ id }) => STOP_ART[id]?.hasBench).map(({ x }) => x);
  return {
    name: "walker",
    factor: 1,
    draw(frame) {
      const { walker, left, horizon, time } = frame;
      return walker?.mode === "idle" && benches.includes(walker.x) ? drawSeated(walker.x - left, horizon, lifeStep(time)) : drawWalker(frame);
    },
  };
}

export function createWorld(buildings: readonly Building[]): World {
  const layers: readonly Layer[] = [
    { name: "sky", factor: 0.1, draw: drawSky },
    { name: "clouds", factor: 0.2, draw: drawClouds },
    skyLifeLayer,
    farHillsLayer(buildings),
    backdropLayer(buildings),
    { name: "ground", factor: 1, draw: drawGround },
    fossilsLayer(buildings),
    walkLineLayer(buildings),
    buildingsLayer(buildings),
    { name: "banner props", factor: 1, draw: drawBannerProps },
    walkerLayer(buildings),
    // Over everything: the pixel blocks at a building's door, going in or coming out (spec §3.6).
    { name: "doorway blocks", factor: 1, draw: (frame) => (frame.doorway ? pixelBlocks(frame, frame.doorway.frame.blocks) : []) },
  ];

  function draw(grid: Grid, time: number, { camera, walker, doorway }: WorldView): DrawOp[] {
    // The camera and the walker snap to whole art pixels once, before any layer moves, so every
    // layer agrees and a slow layer never steps while the ground holds still (pixel-craft).
    const snapped: WorldView = { camera: { x: Math.round(camera.x), y: Math.round(camera.y) }, walker: walker && { ...walker, x: Math.round(walker.x) }, doorway };
    return layers.flatMap((layer) => layer.draw(layerFrame(grid, time, snapped, layer.factor)));
  }

  function scene(getView: (grid: Grid, time: number) => WorldView): Scene {
    let ops: DrawOp[] = [];
    // What the last drawn frame showed; NaN never equals anything, so the first frame draws.
    const last = { artWidth: NaN, artHeight: NaN, cameraX: NaN, cameraY: NaN, walkerX: NaN, mode: "", facing: "", step: NaN, life: NaN, doorway: NaN };
    return (grid, time) => {
      const { camera, walker, doorway } = getView(grid, time);
      const doorwayStep = doorway?.frame.step ?? NO_DOORWAY;
      const step = walkStep(walker, time);
      // The cities are alive (issue 010): the scene moves on once per life step.
      const life = lifeStep(time);
      // Compared as drawn: snapped to whole art pixels, so a fraction of scroll doesn't repaint.
      const [cameraX, cameraY, walkerX] = [Math.round(camera.x), Math.round(camera.y), walker ? Math.round(walker.x) : NO_WALKER];
      const isSame =
        grid.artWidth === last.artWidth &&
        grid.artHeight === last.artHeight &&
        cameraX === last.cameraX &&
        cameraY === last.cameraY &&
        walkerX === last.walkerX &&
        (walker?.mode ?? "") === last.mode &&
        (walker?.facing ?? "") === last.facing &&
        step === last.step &&
        life === last.life &&
        doorwayStep === last.doorway;
      if (isSame) return ops;
      Object.assign(last, {
        artWidth: grid.artWidth,
        artHeight: grid.artHeight,
        cameraX,
        cameraY,
        walkerX,
        mode: walker?.mode ?? "",
        facing: walker?.facing ?? "",
        step,
        life,
        doorway: doorwayStep,
      });
      ops = draw(grid, time, { camera, walker, doorway });
      return ops;
    };
  }

  return { layers, draw, scene };
}
