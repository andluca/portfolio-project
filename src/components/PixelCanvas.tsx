"use client";

import { useEffect, useRef } from "react";
import { mountPixelCanvas } from "@/engine/mount";
import type { Scene } from "@/scene/draw-op";

/**
 * A pixel-art canvas that fills its parent. Decorative: everything it shows also exists as HTML,
 * so it's hidden from assistive tech. Space above a capped canvas shows the sky color.
 * Pass a stable scene (module-level or memoized): a new function remounts the engine.
 */
export function PixelCanvas({ scene }: { scene: Scene }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    return mountPixelCanvas({ container, canvas, scene });
  }, [scene]);

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden bg-sky-high">
      <canvas ref={canvasRef} aria-hidden="true" className="pixelated absolute" />
    </div>
  );
}
