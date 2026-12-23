"use client";

import { useEffect, useRef, useState } from "react";
import type { StopView } from "@/domain/stop-view";

type KeyAction = "expand" | "collapse" | "hold";

const isControl = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || /^(A|BUTTON|INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/**
 * What a key does to the dialog (spec §3.2). ↑, E and Enter expand it (Enter only off a control,
 * which acts itself); Esc and ↓ collapse it. ↑ stays with an expanded dialog, so it doesn't scroll
 * the walk back; ↓ on a short one is left to scroll.
 */
function keyAction(event: KeyboardEvent, isExpanded: boolean): KeyAction | undefined {
  switch (event.key) {
    case "ArrowUp":
      return isExpanded ? "hold" : "expand";
    case "e":
    case "E":
      return isExpanded ? undefined : "expand";
    case "Enter":
      return isExpanded || isControl(event.target) ? undefined : "expand";
    case "Escape":
    case "ArrowDown":
      return isExpanded ? "collapse" : undefined;
  }
}

/** Focus fell out of the page (its element went away) or is still in the dialog: it's ours to move. */
function isFocusOurs(dialog: HTMLElement | null) {
  const active = document.activeElement;
  return active === null || active === document.body || (dialog?.contains(active) ?? false);
}

/**
 * A stop dialog's expanded state, keys and focus (spec §3.2). Expanding moves focus into the
 * details; collapsing gives it back to where it was, unless the visitor has moved it elsewhere
 * (a dot, say). Expanded belongs to one stop, so walking to another collapses it. The keys act only
 * while the walk is on screen. The Next stop has nothing to expand (spec §3.3), and a stop with a
 * page has its long read inside its building (André, 2026-12-23): there the keys that expand go in.
 */
export function useExpandable(view: StopView, isPinned: () => boolean, onGoInside?: (href: string) => void) {
  const canExpand = view.kind !== "next" && !view.inside;
  const [expandedId, setExpandedId] = useState<string>();
  const isExpanded = canExpand && expandedId === view.id;
  const dialogRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const detailsRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const wasExpandedRef = useRef(false);

  useEffect(() => {
    if (isExpanded) detailsRef.current?.focus();
    else if (wasExpandedRef.current && isFocusOurs(dialogRef.current)) (returnFocusRef.current ?? toggleRef.current)?.focus({ preventScroll: true });
    wasExpandedRef.current = isExpanded;
  }, [isExpanded]);

  function expand() {
    const active = document.activeElement;
    returnFocusRef.current = active instanceof HTMLElement && active !== document.body ? active : toggleRef.current;
    setExpandedId(view.id);
  }
  const collapse = () => setExpandedId(undefined);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || !isPinned()) return;
      const action = keyAction(event, isExpanded);
      if (action === "expand" && view.inside && onGoInside) {
        event.preventDefault();
        onGoInside(view.inside);
        return;
      }
      if (!canExpand || !action) return;
      event.preventDefault();
      if (action === "expand") expand();
      else if (action === "collapse") collapse();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return { canExpand, isExpanded, toggle: () => (isExpanded ? collapse() : expand()), dialogRef, toggleRef, detailsRef };
}
