import { drawWalker, walkStep } from "./avatar";
import { backdropLayer, farHillsLayer } from "./backdrop";
import { drawBannerProps } from "./banner-props";
import { lifeStep } from "./places/kit";
import { buildingsLayer, type Building } from "./buildings";
import { drawClouds } from "./clouds";
import type { DrawOp, Scene } from "./draw-op";
import { fossilsLayer } from "./fossils";
import { drawGround } from "./ground";
import { BANNER_RISE, layerFrame, type Grid, type Layer, type Walker, type WorldView } from "./layer";
import { drawSky } from "./sky";
import { skyLifeLayer } from "./sky-life";
import { walkLineLayer } from "./walk-line";

/** Stands in for the walker's x when there is none; unlike NaN, it equals itself. */
const NO_WALKER = -Infinity;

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
    { name: "walker", factor: 1, draw: drawWalker },
  ];

  function draw(grid: Grid, time: number, view: WorldView): DrawOp[] {
    // The walker snaps to whole art pixels once, so every layer that places it agrees (pixel-craft).
    const snapped = view.walker ? { ...view, walker: { ...view.walker, x: Math.round(view.walker.x) } } : view;
    return layers.flatMap((layer) => layer.draw(layerFrame(grid, time, snapped, layer.factor)));
  }

  function scene(getView: (grid: Grid, time: number) => WorldView): Scene {
    let ops: DrawOp[] = [];
    // What the last drawn frame showed; NaN never equals anything, so the first frame draws.
    const last = { artWidth: NaN, artHeight: NaN, cameraX: NaN, cameraY: NaN, walkerX: NaN, mode: "", facing: "", step: NaN, life: NaN };
    return (grid, time) => {
      const { camera, walker } = getView(grid, time);
      const step = walkStep(walker, time);
      // The cities are alive (issue 010): the scene moves on once per life step.
      const life = lifeStep(time);
      const isSame =
        grid.artWidth === last.artWidth &&
        grid.artHeight === last.artHeight &&
        camera.x === last.cameraX &&
        camera.y === last.cameraY &&
        (walker?.x ?? NO_WALKER) === last.walkerX &&
        (walker?.mode ?? "") === last.mode &&
        (walker?.facing ?? "") === last.facing &&
        step === last.step &&
        life === last.life;
      if (isSame) return ops;
      Object.assign(last, {
        artWidth: grid.artWidth,
        artHeight: grid.artHeight,
        cameraX: camera.x,
        cameraY: camera.y,
        walkerX: walker?.x ?? NO_WALKER,
        mode: walker?.mode ?? "",
        facing: walker?.facing ?? "",
        step,
        life,
      });
      ops = draw(grid, time, { camera, walker });
      return ops;
    };
  }

  return { layers, draw, scene };
}
