"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useLayoutEffect, useRef, type ReactNode } from "react";
import { playBlocks } from "@/engine/play-blocks";
import { LEAVING_MS, leavingAt } from "@/scene/going-in";
import { SCROLL_WALK_QUERY } from "../home/useWalkMode";
import { markDoorway } from "./doorway-flag";

const WayBackContext = createContext<() => void>(() => {});

/**
 * The way back to the walk at the same stop (spec §3.6), for everything on a building's page that
 * leads out: its button, and André walking out of the room. Where the walk is the scroll walk, it
 * plays the transition the other way (André, 2026-12-23): the page fills with pixel blocks, then the
 * walk opens at the stop and he comes out of the door. Elsewhere it just goes to the stop.
 */
export function WayBack({ href, children }: { href: string; children: ReactNode }) {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isLeavingRef = useRef(false);
  const stopRef = useRef<() => void>(undefined);

  // The router keeps a page it left and shows it again later (going in a second time, Forward):
  // shown, it's clear of the blocks it left under, and can be left again.
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) canvas.hidden = true;
    isLeavingRef.current = false;
    return () => stopRef.current?.();
  }, []);

  const leave = useCallback(() => {
    if (isLeavingRef.current) return;
    isLeavingRef.current = true;
    const canvas = canvasRef.current;
    if (!canvas || !window.matchMedia(SCROLL_WALK_QUERY).matches) {
      router.push(href);
      return;
    }
    router.prefetch(href);
    canvas.hidden = false;
    stopRef.current = playBlocks({
      canvas,
      win: window,
      levelAt: leavingAt,
      duration: LEAVING_MS,
      onDone() {
        markDoorway("out");
        router.push(href, { scroll: false });
      },
    });
  }, [href, router]);

  return (
    <WayBackContext value={leave}>
      {children}
      {/* Over the page's sheet, under the fixed header, like the arrival's blocks. */}
      <canvas ref={canvasRef} hidden aria-hidden="true" className="pixelated pointer-events-none fixed left-0 top-0 z-[15]" />
    </WayBackContext>
  );
}

/** Leaves the building the way WayBack does. */
export const useWayBack = () => useContext(WayBackContext);
