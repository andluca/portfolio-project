"use client";

import { PixelCanvas } from "@/components/PixelCanvas";
import { catalogScene } from "@/scene/catalog";

/** The building catalog. A client wrapper, because a server page can't pass a scene function. */
export function BuildingsCanvas() {
  return <PixelCanvas scene={catalogScene} />;
}
