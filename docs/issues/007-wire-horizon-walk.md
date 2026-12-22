# Wire the horizon walk

## Overview
Make the walk move: the banner → horizon camera transition, ScrollTrigger pin and snap at ≥1024px, keys, timeline dots and click-to-walk, all driving one store and kept in sync with scroll. First half of spec phase 7, split so each half is reviewable in one sitting.

## Spec
docs/specs/spec-portfolio-v1.md — §3.1 (transition), §3.2 (desktop scroll, other controls), §5 phase 7

## Depends on
005, 006

## Mode
autonomous

## Notes
- The React↔engine external store (spec §2.3, `useSyncExternalStore`) is built here, with the walk state as its first content. 004 had no state to share, so it didn't build one.
- From the 005/006 reviews:
  - expose the avatar state as `data-state` on the horizon element (spec §3.2); no issue had picked this up yet;
  - the banner and the horizon each run their own canvas and loop. The single camera drop (spec §3.1) likely wants one stage instead;
  - CSS `scroll-behavior: smooth` is on page-wide (005) and may fight ScrollTrigger, and the scrolling 007 drives from keys and dots;
  - the fixed header covers the top of `#horizon`, so it needs `scroll-margin-top`;
  - `nextAvatar` returns the same object when nothing changes, and the world scene cache skips identical frames. The store should keep both cheap.

## Acceptance
From the phase 7 gate:
- The banner → horizon camera transition runs both ways without a jump.
- Clicking a building walks there.
- Scroll, keys, dots and clicks stay in sync.
- Snapping works.
- Pin entry and exit don't jump (e2e).

General gate: lint, typecheck, test, test:e2e and build pass, and CI is green.
