"use client";

import { useSyncExternalStore } from "react";
import { watchResolution } from "@/engine/viewport";

const subscribe = (onChange: () => void) => watchResolution(window, onChange);

/** window.devicePixelRatio, kept current across browser zoom and screen changes. 1 on the server. */
export function useDevicePixelRatio(): number {
  return useSyncExternalStore(
    subscribe,
    () => window.devicePixelRatio,
    () => 1,
  );
}
