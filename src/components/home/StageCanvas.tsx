"use client";

import { useMemo, type MouseEvent } from "react";
import type { WalkStore } from "@/engine/walk-store";
import { reachOf, type Building } from "@/scene/buildings";
import type { Scene } from "@/scene/draw-op";
import { COMING_OUT_MS, comingOutAt, goingInAt } from "@/scene/going-in";
import { BANNER_GROUND, type Grid, type WorldView } from "@/scene/layer";
import { STOP_ART } from "@/scene/stops";
import { stageView, stopAtScreenX } from "@/scene/walk-view";
import { createWorld } from "@/scene/world";
import { PixelCanvas } from "../PixelCanvas";
import { sceneNow } from "@/engine/scene-clock";

/** The grid of the last frame drawn: a click maps through it. */
type LastGrid = { current?: Grid };


/**
 * The stage's scene: the world as the walk store says, remembering the grid for clicks. The view
 * is rebuilt only when the walk or the grid changes, so an idle stage allocates nothing per frame.
 */
function stageScene(buildings: readonly Building[], stopXs: readonly number[], store: WalkStore): { scene: Scene; last: LastGrid } {
  const last: LastGrid = {};
  let seen = { width: NaN, intro: NaN, progress: NaN, avatar: undefined as unknown };
  let view: WorldView;
  const scene = createWorld(buildings).scene((grid, time) => {
    last.current = grid;
    const walk = store.state(time);
    if (grid.artWidth !== seen.width || walk.intro !== seen.intro || walk.progress !== seen.progress || walk.avatar !== seen.avatar) {
      seen = { width: grid.artWidth, intro: walk.intro, progress: walk.progress, avatar: walk.avatar };
      view = stageView(walk, grid, stopXs);
    }
    // At a building's door (spec §3.6): its door, his shadow and the blocks, frame by frame, going
    // in or coming out; once he's out, the walk goes on as before.
    const doorway = store.doorway();
    const elapsed = doorway ? time - doorway.since : 0;
    if (!doorway || (doorway.way === "out" && elapsed >= COMING_OUT_MS)) return view;
    const { passage, isStreet } = STOP_ART[buildings[doorway.stop].id] ?? {};
    return { ...view, doorway: { x: stopXs[doorway.stop], passage, isStreet, frame: doorway.way === "in" ? goingInAt(elapsed) : comingOutAt(elapsed) } };
  });
  return { scene, last };
}

type Props = { buildings: readonly Building[]; store: WalkStore; onPickStop: (stop: number) => void };

/**
 * The one canvas on the desktop stage. A click on a building walks there (spec §3.2); keyboard
 * users have the arrow keys and the dots, which do the same.
 */
export function StageCanvas({ buildings, store, onPickStop }: Props) {
  const stopXs = useMemo(() => buildings.map((building) => building.x), [buildings]);
  const targets = useMemo(() => buildings.map((building) => ({ x: building.x, reach: reachOf(building) })), [buildings]);
  // Memoized: the canvas remounts the engine whenever its scene function changes.
  const { scene, last } = useMemo(() => stageScene(buildings, stopXs, store), [buildings, stopXs, store]);

  function pick(event: MouseEvent<HTMLDivElement>) {
    const canvas = event.currentTarget.querySelector("canvas");
    if (!canvas || !last.current) return;
    const box = canvas.getBoundingClientRect();
    const column = Math.floor(((event.clientX - box.left) / box.width) * last.current.artWidth);
    // The view as the store has it now, not as the last frame drew it: frames can lag a scroll.
    const view = stageView(store.state(sceneNow()), last.current, stopXs);
    const stop = stopAtScreenX(column, view, targets);
    if (stop >= 0) onPickStop(stop);
  }

  return (
    <div className="absolute inset-0" onClick={pick}>
      {/* The stage opens on the banner's view. */}
      <PixelCanvas scene={scene} ground={BANNER_GROUND} />
    </div>
  );
}
