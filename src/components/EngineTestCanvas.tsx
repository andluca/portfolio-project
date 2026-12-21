"use client";

import { testScene } from "@/scene/test-scene";
import { PixelCanvas } from "./PixelCanvas";

/** The engine test scene. A client wrapper, because a server page can't pass a scene function. */
export function EngineTestCanvas() {
  return <PixelCanvas scene={testScene} />;
}
