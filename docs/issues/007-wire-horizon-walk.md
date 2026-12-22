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

## Context
- **005/006 (PR #7):**
  - one world, drawn by `createWorld(buildings)`, with `BANNER_VIEW`, `walkView(grid, walker)` and a frame cache;
  - the walker sprite and `nextAvatar` (it returns the same object on no change);
  - building data comes from the server (`walkBuildings`);
  - the banner and the horizon are separate sections, each with its own canvas, and the walker idles at the first stop.
- The engine has `createLoop` (injected clock, visibility) and `mountPixelCanvas`. GSAP isn't installed yet.

## Plan
### Structure
- **Modes:** the walk is scroll-driven only with JS, at ≥1024px, without reduced motion (spec §3.2). `useWalkMode()` reads that through `matchMedia`, with the server snapshot `static`. In `static` mode (server render, no JS, <1024px, reduced motion) the page stays as 006 left it: two sections and nothing moves. 009 refines those fallbacks.
- **One stage on desktop:**
  - a tall `#walk` track holds a sticky full-viewport stage, which carries the only canvas plus the walk's HTML layer (timeline dots now, dialog and HUD in 008);
  - the banner text scrolls away over the stage, and an empty `#horizon` block gives the walk its scroll distance;
  - the track ends exactly when the walker reaches Next, so the stage releases into the footer by itself (spec §3.3).
- **Pin:** CSS sticky instead of ScrollTrigger's `pin`, so pin entry and exit can't jump: the browser never switches the stage to `position: fixed`. ScrollTrigger tracks progress and snaps. This changes the wording of the spec's Scroll pinning decision, not its intent; flagged in the PR.
- **Scroll maps to two numbers:**
  - `intro` (0–1) over the first viewport height: the camera drops from `BANNER_VIEW` to the walk at the first stop. The sky lags by parallax. At `intro` ≥ 0.6 the avatar stands up (the hill empties) and walks from the hill to the first stop.
  - `progress` (0 to n−1) over n−1 steps, one per stop (0.6 viewport heights each). The walker's x interpolates between stop xs, and the camera keeps him at the left third.
  - Releasing scroll snaps to the nearest stop, or to the banner or walk start while in the intro.
- **The avatar from motion:**
  - walking (facing the direction of travel) while progress changes;
  - arrived once it rests on a stop, then idle after a while;
  - idle when it rests between stops (it can't during snapping).

  A pure `avatarAt(motion, time)` in `domain/walk.ts` decides this. The engine sets `data-state` on the stage every frame it changes; React isn't involved.
- **Store (spec §2.3):** `createWalkStore` holds the scroll position, the last move and the walk layout. React reads only the current stop index through `useSyncExternalStore`, so it re-renders when the stop changes and never per frame.
- **Keys, dots, clicks:**
  - ←/→ and A/D (while the walk is on screen), timeline dots, and a click on a building all scroll the window to the target stop at walking speed (700 ms per stop, via GSAP's ScrollToPlugin);
  - scroll then drives the walk, so every control stays in sync by construction;
  - a building click maps the click's x through the camera to the nearest building footprint;
  - the banner's Walk button scrolls to the walk start in this mode, and stays a plain `#horizon` link without JS.
- **CSS:** the page-wide `scroll-behavior: smooth` from 005 goes. It would turn every programmatic scroll into a second animation.

### Tests first
- `src/domain/walk.test.ts`:
  - `walkLayout(viewportHeight, stopCount)`: intro and per-stop distances, the track height, each stop's scroll;
  - `walkAt(localScroll, layout)`: intro and progress, both clamped;
  - `positionAt(progress, xs)`: interpolates and clamps;
  - `nearestStop`;
  - `snapScroll`: the nearest stop in the walk, and 0 or the walk start within the intro;
  - `avatarAt`: walking while moving, facing the motion; arrived on a stop; idle after resting or between stops.
- `src/scene/walk-view.test.ts`, `stageView({ intro, progress, avatar }, grid, buildings)`:
  - at intro 0 it's exactly `BANNER_VIEW` with no walker;
  - at intro 1 and progress 0 it's exactly `walkView` at the first stop;
  - the camera moves continuously through the intro (no step bigger than a scroll step would cause);
  - the walker appears only after standing up;
  - mid-walk the walker is between the two stops.
- `src/engine/walk-store.test.ts`:
  - a scroll updates the stop index and notifies only when it changes;
  - `stopScroll` targets;
  - the avatar mode updates `data-state` on change.
- `src/components/home/StopNav.test.tsx`: one dot per stop, named after its stop, `aria-current` on the current one, and a click asks to walk there.
- `tests/e2e/walk.spec.ts` (1280×800, motion on):
  - **scrolling:** through the intro the stage's top stays 0, and past the end it moves exactly with the scroll (no jump at either pin edge); scroll position and the current dot agree;
  - **snapping:** releasing between stops settles on one;
  - **keys:** → and ← (and D/A) move one stop, and the dot follows;
  - **dots and clicks:** a dot walks there; a building click walks there through the stops in between (`data-state` is `walking`, then `arrived`);
  - **reverse:** scrolling back up through the intro returns the banner;
  - **below 1024px:** nothing is pinned.

### Steps
1. `domain/walk.ts`: layout, progress, position, snapping, `avatarAt`.
2. `scene/walk-view.ts`: `stageView` (the intro's camera drop and stand-up, and the walk).
3. `engine/walk-store.ts` and `engine/scroll-walk.ts`: the store, plus the ScrollTrigger (progress, snap), scroll tween, keys and click adapters. Add `gsap` with `mise exec -- npm install gsap`.
4. `components/home/useWalkMode.ts`, `Walk.tsx` (static vs stage), `StageCanvas.tsx` and `StopNav.tsx`; `HomePage` uses `Walk`.
5. e2e `walk.spec.ts`, the full gate, review, docs.

## Files
- Created:
  - `src/domain/walk.ts`;
  - `src/scene/walk-view.ts`;
  - `src/engine/{walk-store,scroll-walk}.ts`;
  - `src/components/home/{useWalkMode,Walk,StageCanvas,StopNav}.ts(x)`;
  - their tests;
  - `tests/e2e/walk.spec.ts`.
- Changed:
  - `HomePage`, `Banner` (text only; the canvas moves into `Walk`) and `Horizon`;
  - `globals.css`;
  - `package.json` and the lockfile (gsap);
  - the spec's Scroll pinning decision.

## Done when
The acceptance gate above passes, plus:
- `data-state` reflects the avatar in e2e;
- below 1024px the page is unchanged from 006.
