"use client";

import { useMemo } from "react";
import type { Building } from "@/scene/buildings";
import type { Scene } from "@/scene/draw-op";
import type { Grid, WorldView } from "@/scene/layer";
import { createWorld, walkView } from "@/scene/world";
import { PixelCanvas } from "../PixelCanvas";

/** The walk at its start: the walker idle at the first stop. */
function startScene(buildings: readonly Building[]): Scene {
  const start = { x: buildings[0]?.x ?? 0, mode: "idle" as const, facing: "right" as const };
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

/** The horizon world at the start of the walk. Issue 007 makes it move. */
export function HorizonCanvas({ buildings }: { buildings: readonly Building[] }) {
  // Memoized: the canvas remounts the engine whenever its scene function changes.
  const scene = useMemo(() => startScene(buildings), [buildings]);
  return <PixelCanvas scene={scene} />;
}
