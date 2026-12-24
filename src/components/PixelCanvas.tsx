"use client";

import { useEffect, useRef } from "react";
import { whileNear } from "@/engine/loop";
import { mountPixelCanvas } from "@/engine/mount";
import type { Scene } from "@/scene/draw-op";
import { GROUND_DEPTH } from "@/scene/layer";
import { CanvasLoader } from "./CanvasLoader";
import { markArtShown } from "./page-load";

/**
 * A pixel-art canvas that fills its parent. Decorative: everything it shows also exists as HTML,
 * so it's hidden from assistive tech. Space above a capped canvas shows the sky color.
 * Pass a stable scene (module-level or memoized): a new function remounts the engine. The engine
 * runs only while the canvas is on or near the screen. Until a canvas paints, a slow load shows
 * André walking in place on the ground line, `ground` rows above the bottom (spec §2.4).
 */
export function PixelCanvas({ scene, ground = GROUND_DEPTH }: { scene: Scene; ground?: number }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    return whileNear(container, window, () => {
      // Mounting paints the first frame at once (the surface's first resize).
      const stop = mountPixelCanvas({ container, canvas, scene });
      markArtShown(document.documentElement);
      return stop;
    });
  }, [scene]);

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-sky-high [container-type:size]">
      <canvas ref={canvasRef} aria-hidden="true" className="pixelated absolute" />
      <CanvasLoader ground={ground} />
    </div>
  );
}
