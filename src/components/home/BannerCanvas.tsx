"use client";

import { BANNER_VIEW, worldScene } from "@/scene/world";
import { PixelCanvas } from "../PixelCanvas";

/** Module-level, so it stays the same function and the engine mounts once. */
const bannerScene = worldScene(() => BANNER_VIEW);

/** The world from the banner's camera position: dusk sky, skyline, and André on the hill. */
export function BannerCanvas() {
  return <PixelCanvas scene={bannerScene} />;
}
