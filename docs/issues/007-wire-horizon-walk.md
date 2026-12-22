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

## Acceptance
From the phase 7 gate:
- The banner → horizon camera transition runs both ways without a jump.
- Clicking a building walks there.
- Scroll, keys, dots and clicks stay in sync.
- Snapping works.
- Pin entry and exit don't jump (e2e).

General gate: lint, typecheck, test, test:e2e and build pass, and CI is green.
