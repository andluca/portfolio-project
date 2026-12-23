"use client";

import { useLayoutEffect, useRef } from "react";
import { playBlocks } from "@/engine/play-blocks";
import { COMING_IN_MS, comingInAt } from "@/scene/going-in";
import { crossedDoorway } from "./doorway-flag";

/** Long enough for the sheet's pull to have played. */
const CUE_MS = 3_000;

/**
 * Arriving through the walk's transition (spec §3.6): the page starts all ink and the pixel blocks
 * clear off it; André walks into the room (RoomAndre), then the sheet is pulled up (<html
 * data-arriving> holds its start back until he has, .arrive-sheet in globals.css). A layout
 * effect, so the ink is up before the browser first paints the page. It sits under the fixed
 * header, which stays on screen through the walk's blocks too. Any other arrival shows the page at once.
 */
export function BlockReveal({ walkInMs }: { walkInMs: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Shown again by the router without a crossing, the page is just the page.
    canvas.hidden = true;
    if (!crossedDoorway("in")) return;
    const root = document.documentElement;
    root.dataset.arriving = "";
    canvas.hidden = false;
    const stop = playBlocks({ canvas, win: window, levelAt: comingInAt, duration: COMING_IN_MS, onDone: () => (canvas.hidden = true) });
    // The sheet's pull keeps its later start until well after it has played (.arrive-sheet).
    const cued = window.setTimeout(() => delete root.dataset.arriving, COMING_IN_MS + walkInMs + CUE_MS);
    return () => {
      stop();
      window.clearTimeout(cued);
      delete root.dataset.arriving;
      canvas.hidden = true;
    };
  }, [walkInMs]);

  return <canvas ref={canvasRef} hidden aria-hidden="true" className="pixelated pointer-events-none fixed left-0 top-0 z-[15]" />;
}
