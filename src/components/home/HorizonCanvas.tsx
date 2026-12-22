"use client";

import { useMemo } from "react";
import type { Building } from "@/scene/buildings";
import type { Scene } from "@/scene/draw-op";
import type { Grid, WorldView } from "@/scene/layer";
import { createWorld, walkView } from "@/scene/world";
import { PixelCanvas } from "../PixelCanvas";

/** The walk paused at a stop: the walker idle beside its building. */
function restingScene(buildings: readonly Building[], at: number): Scene {
  const start = { x: buildings[at]?.x ?? 0, mode: "idle" as const, facing: "right" as const };
  // The view only depends on the grid width, so it's built once per width, not every frame.
  let width = NaN;
  let view: WorldView;
  return createWorld(buildings).scene((grid: Grid) => {
    if (grid.artWidth !== width) {
      width = grid.artWidth;
      view = walkView(grid, start);
    }
    return view;
  });
}

/** The horizon world seen from one stop, still: a section of the vertical path (spec §3.5). */
export function HorizonCanvas({ buildings, at }: { buildings: readonly Building[]; at: number }) {
  // Memoized: the canvas remounts the engine whenever its scene function changes.
  const scene = useMemo(() => restingScene(buildings, at), [buildings, at]);
  return <PixelCanvas scene={scene} />;
}
