"use client";

import { useLayoutEffect, useRef } from "react";
import { playComingIn } from "@/engine/coming-in";
import { COMING_IN_MS } from "@/scene/going-in";
import { takeGoingIn } from "./going-in-flag";

/**
 * Arriving through the walk's transition (spec §3.6): the page starts all ink and the pixel blocks
 * clear off it, then André walks into the room (CSS, while <html data-entering> is set). A layout
 * effect, so the ink is up before the browser first paints the page. It sits under the fixed
 * header, which stays on screen through the walk's blocks too. Any other arrival shows the page at once.
 */
export function BlockReveal({ walkInMs }: { walkInMs: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !takeGoingIn()) return;
    const root = document.documentElement;
    root.dataset.entering = "";
    canvas.hidden = false;
    const stop = playComingIn({ canvas, win: window, onDone: () => (canvas.hidden = true) });
    const walkedIn = window.setTimeout(() => delete root.dataset.entering, COMING_IN_MS + walkInMs);
    return () => {
      stop();
      window.clearTimeout(walkedIn);
      delete root.dataset.entering;
    };
  }, [walkInMs]);

  return <canvas ref={canvasRef} hidden aria-hidden="true" className="pixelated pointer-events-none fixed left-0 top-0 z-10" />;
}
