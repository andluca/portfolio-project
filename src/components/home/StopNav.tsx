"use client";

import { useSyncExternalStore } from "react";
import type { WalkStore } from "@/engine/walk-store";

type Props = { store: WalkStore; labels: readonly string[]; label: string; onJumpTo: (stop: number) => void };

/** Each dot has a dark ring, so it stays clear over the fossils in the soil. */
function dotClass(stop: number, current: number): string {
  if (stop === current) return "size-4 bg-amber ring-2 ring-ink";
  return stop < current ? "size-2.5 bg-amber ring-2 ring-ink" : "size-2.5 bg-muted ring-2 ring-ink";
}

/**
 * The timeline dots (spec §3.2): one button per stop, the current one marked, and a click jumps
 * there. They read the walk store, so they follow scroll, keys and clicks alike, and re-render only
 * when the stop changes. They appear once the walk has begun, so the banner stays clear.
 */
export function StopNav({ store, labels, label, onJumpTo }: Props) {
  const current = useSyncExternalStore(store.subscribe, store.getStop, () => -1);
  if (current < 0) return null;
  return (
    <nav aria-label={label} className="absolute inset-x-0 bottom-4 px-5 sm:px-16">
      <ol className="flex items-center justify-between">
        {labels.map((name, stop) => (
          <li key={stop}>
            <button
              type="button"
              aria-label={name}
              aria-current={stop === current ? "step" : undefined}
              onClick={() => onJumpTo(stop)}
              className="flex size-11 items-center justify-center"
            >
              <span aria-hidden="true" className={dotClass(stop, current)} />
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
