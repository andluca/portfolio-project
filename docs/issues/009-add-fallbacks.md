# Add the fallbacks

## Overview
Make the site work for everyone: reduced motion (static sections, no pin or walk), the vertical path below 1024px, no-JS rendering, and a full keyboard and focus pass.

## Spec
docs/specs/spec-portfolio-v1.md — §3.5, §3.1 (reduced motion), §3.2 (HTML parity), §5 phase 8

## Depends on
008

## Mode
autonomous

## Acceptance
Reduced-motion, 390px and no-JS e2e flows pass. Every stop is reachable by keyboard with visible focus.
General gate: lint, typecheck, test, test:e2e and build pass, and CI is green.

## Context
- 007 and 008 (PR #8): `useWalkMode` picks the scroll walk only at ≥1024px with motion allowed. Everything else, and the server render, gets `StaticSections`. Today that is the banner, one `#horizon` section with the world at the first stop, and the stop list as visible HTML.
- The stop list (`StopList`) holds no control, and it shares `StopSummary`/`StopDetails` with the dialog.
- The pixel engine (`mountPixelCanvas`) runs a frame loop per canvas and skips frames whose ops haven't changed. Only the fireflies and the walk cycle change over time.
- Deferred here: still fireflies under reduced motion (005), and `data-state` and focus in the static sections (007).

## Plan
### Structure
- **One static layout** for small screens, reduced motion and no JS: the banner, then the horizon as a vertical path, then the footer.
  - **The path:** each stop is a screen-height section with the world drawn above its text. The world is framed at that stop, with the walker idle beside its building, so it is the same world as the walk (spec §3.1). At Next it shows the open line.
  - **The canvas:** `HorizonCanvas` takes the stop to frame (`at`).
  - **The layout:** `StopList` takes an optional `art` slot per stop and becomes the path. Without it, it stays the hidden list beside the desktop walk.
  - **Anchor and state:** `#horizon` is the path itself, with `data-state="idle"` (spec §3.2) and a top scroll margin so the fixed header doesn't cover the first stop.
  - **Desktop with reduced motion:** it gets the same path. That keeps one fallback layout, and it meets §3.5 ("a static scene; stops are the HTML list"). André to confirm.
- **Still frames:** with `prefers-reduced-motion: reduce`, `mountPixelCanvas` runs no frame loop. It paints one still frame (time 0) on mount and on each resize. That covers the banner's fireflies and every canvas on the path.
- **Focus:** one global `:focus-visible` outline in the current text color, 2px with an offset, so it shows on light and dark alike. The color stays neutral until 010.
- **No JS:** all of the above is server-rendered HTML. Without JS the canvases stay blank; they're decorative.

### Tests first
- `src/components/PixelCanvas.test.tsx`: with reduced motion, it paints once on mount, nothing on later frames, and again on resize.
- `src/components/home/StopList.test.tsx`: with art, each stop's art comes before its heading; without, there is none.
- `src/components/home/Walk.test.tsx`: the static layout has one canvas per stop plus the banner's. The list sits inside `#horizon`, which carries `data-state="idle"`.
- `tests/e2e/fallbacks.spec.ts`:
  - **reduced motion (1280):** no sticky stage; the Walk link lands on the path; every stop's section is there with its canvas; the banner canvas doesn't change over time;
  - **390px:** no pin; each stop's section is at least a screen tall, with its canvas above its heading; no sideways scroll; a snapshot of the path's start at 2×;
  - **no JS:** the banner text, every stop's text and the footer email are there; the Walk link targets `#horizon`;
  - **keyboard:** in both layouts, every Tab stop shows a visible outline. On desktop each dot is a Tab stop and Enter reaches its stop, and → reaches the last stop.

### Steps
1. Still frames in `mountPixelCanvas`.
2. `HorizonCanvas` framed `at` a stop; the `art` slot in `StopList`.
3. `StaticSections` becomes the banner plus the path.
4. The `:focus-visible` outline.
5. e2e, the snapshot, the full gate, review, docs.

## Files
- Changed:
  - `src/engine/mount.ts`;
  - `src/components/home/{HorizonCanvas,StopList,Walk}.tsx`;
  - `src/app/globals.css`;
  - their tests.
- Created: `tests/e2e/fallbacks.spec.ts` and its snapshots.

## Done when
The acceptance gate above passes in three browsers.

## Refactor findings
- **Step 1, still frames:** the engine reads `prefers-reduced-motion` once when a canvas mounts. With reduced motion it starts no frame loop: the surface's first sizing paints frame 0, and each resize paints it again. A preference changed mid-visit applies on the next mount.
- **Step 2, the path:** `HorizonCanvas` frames the world at any stop (`at`) with the walker resting. `StopList` takes an `art` slot, so the hidden list and the visible path are one component with one text source. Without art it renders as before.
- **Step 3, `StaticSections`:** the banner, then `#horizon` as the path, with `data-state="idle"` and a top scroll margin for the fixed header. The single horizon section from 006 is gone.
- **Step 4, focus:** one `:focus-visible` rule in `@layer base`. It must sit in a layer: unlayered CSS would beat Tailwind's `outline-none` on the programmatic focus targets.
- **e2e:**
  - the horizon spec found the stage canvas through `[data-state]`, which before hydration also matched the path. It now finds it through the stage region;
  - in the static layout the stops have no Tab stops of their own (008), so "every stop reachable" is checked on desktop through the dots. Each dot shows a ring, and Enter reaches its stop. On a phone, every Tab stop shows a ring.
- **Snapshots:** the path's first stop at 390px and 2×, in three browsers (3 new). The banner and stop snapshots are unchanged.
- **Noted for André:**
  - ETEC's draft summary and details are the same sentence, so the path shows it twice. That's copy, for 010;
  - the fixed header has no background, so on the path the stop text scrolls under the header links. That's design, for 010.
- **Deferred to 011:** pausing the path's canvases while they're off screen. Idle frames repaint nothing (a cache comparison each), so it's only a small cost.
