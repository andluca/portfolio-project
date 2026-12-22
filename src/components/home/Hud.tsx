"use client";

import { useSyncExternalStore } from "react";
import type { Locale } from "@/content/locales";
import { ui } from "@/content/ui";
import { stopCounter } from "@/domain/stop-counter";
import type { WalkStore } from "@/engine/walk-store";

/**
 * The walk's HUD (spec §3.2): the stop counter, announced politely when the stop changes, and the
 * control hint until the walker first moves. Quick view, the language toggle and contact live in
 * the fixed site header, which stays over the walk. Nothing reads until the walk has begun.
 */
export function Hud({ store, total, locale }: { store: WalkStore; total: number; locale: Locale }) {
  const stop = useSyncExternalStore(store.subscribe, store.getStop, () => -1);
  const hasWalked = useSyncExternalStore(store.subscribe, store.hasWalked, () => false);
  const isWalking = stop >= 0;
  // The live region is there from the start, empty on the banner: one created with its first text
  // often goes unannounced. Each line sits on a dark plate, so it reads over the fossils in the soil.
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-16 flex flex-col items-center gap-1 font-pixel text-xs text-paper *:bg-ink/85 *:px-2 *:py-1 *:empty:bg-transparent *:empty:p-0">
      <p role="status">{isWalking && stopCounter(stop + 1, total, locale)}</p>
      {isWalking && !hasWalked && <p className="text-muted">{ui[locale].hud.controlHint}</p>}
    </div>
  );
}
