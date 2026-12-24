"use client";

import { useMemo } from "react";
import type { Building } from "@/scene/buildings";
import { BANNER_GROUND } from "@/scene/layer";
import { BANNER_VIEW, createWorld } from "@/scene/world";
import { PixelCanvas } from "../PixelCanvas";

/** The world from the banner's camera position: dusk sky, skyline, and André on the hill. */
export function BannerCanvas({ buildings }: { buildings: readonly Building[] }) {
  // Memoized: the canvas remounts the engine whenever its scene function changes.
  const scene = useMemo(() => createWorld(buildings).scene(() => BANNER_VIEW), [buildings]);
  return <PixelCanvas scene={scene} ground={BANNER_GROUND} />;
}
