"use client";

import { useRef, type PointerEvent } from "react";

/** A drag shorter than this is a tap. */
const TAP_PX = 4;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/**
 * The lime handle on top of a building page's sheet (André, 2026-12-23). The sheet slides over the
 * room as the page scrolls, so scrolling (or a finger) pulls it; this is the pull by hand: dragged,
 * it moves the sheet as far as the pointer goes, up or down; tapped (or Enter), it opens the sheet
 * with the handle just under the header, or closes it back over the room, whichever is farther from where it is.
 */
export function SheetHandle({ label }: { label: string }) {
  const dragRef = useRef<{ y: number; scroll: number; moved: boolean } | null>(null);
  const draggedRef = useRef(false);

  function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
    event.currentTarget.setPointerCapture?.(event.pointerId);
    dragRef.current = { y: event.clientY, scroll: window.scrollY, moved: false };
    draggedRef.current = false;
  }
  function onPointerMove(event: PointerEvent<HTMLButtonElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    const pulled = drag.y - event.clientY;
    if (Math.abs(pulled) > TAP_PX) drag.moved = draggedRef.current = true;
    if (drag.moved) window.scrollTo({ top: Math.max(0, drag.scroll + pulled), behavior: "instant" });
  }
  function onPointerUp() {
    dragRef.current = null;
  }
  function onClick(event: React.MouseEvent<HTMLButtonElement>) {
    if (draggedRef.current) {
      draggedRef.current = false;
      return;
    }
    // Open, the handle sits just under the fixed header, so it can still be grabbed to pull it down.
    const header = document.querySelector("header")?.getBoundingClientRect().height ?? 0;
    const open = Math.max(0, event.currentTarget.getBoundingClientRect().top + window.scrollY - header);
    const behavior = window.matchMedia(REDUCED_MOTION).matches ? "instant" : "smooth";
    // To the other end from the one it's nearer: a tap mid-pull reverses it.
    window.scrollTo({ top: window.scrollY < open / 2 ? open : 0, behavior });
  }

  return (
    <button
      type="button"
      aria-label={label}
      className="arrive-handle"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onClick={onClick}
    />
  );
}
