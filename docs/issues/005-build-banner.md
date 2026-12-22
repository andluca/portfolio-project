# Build the banner

## Overview
The maximal banner as the opening camera position of the shared world, with placeholder art: name, role, the two buttons, scroll hint, and the header with language toggle, Quick view link, contact and the PT hint. Text is HTML over the canvas.

## Spec
docs/specs/spec-portfolio-v1.md — §3.1, §2.2 (toggle, PT hint), §3.5 (contact), §5 phase 5

## Depends on
002, 004

## Mode
autonomous

## Acceptance
The maximal banner structure renders in the shared world with placeholder art: name, role, both buttons, scroll hint, header. Buttons work. Visual snapshots in three browsers.
General gate: lint, typecheck, test, test:e2e and build pass, and CI is green.

## Context
- 004 is merged: `PixelCanvas` mounts a `Scene = (layout, time) => DrawOp[]`. The painter can apply one camera offset; `DrawOp` is rects only, in palette token names. The palette is the temporary 7-token one (ink, paper, skyHigh, skyLow, ground, amber, muted).
- `/` and `/pt` still render `PlaceholderPage`. The quick view has `LocaleToggle`, `EmailCopy` (copy button once JS runs) and `ActionLink` (placeholder-aware), all reusable.
- `ui.ts` already has EN + PT strings for the header, banner, PT hint, footer and Next actions.
- PRs now come in blocks: 005 and 006 ship together on `feat/005-006-world` (spec Decisions, Git workflow).
- Decided with André (2026-12-21): the header's Contact is a plain `#contact` link to a footer that 005 builds. It holds the email with a copy button, LinkedIn and the resume. 008 makes the Next stop release the pin into it.

## Plan
### Structure
- **One world, one camera.** `drawWorld(layout, time, view)` in `scene/world.ts` composes layers back to front: sky, far landscape (mountains, skyline) and near (hill, avatar, ground). Each layer moves by `round(camera × its parallax factor)`, so slow layers step separately (pixel-craft). `view.camera` is `{ x, y }` in art pixels. The banner is `BANNER_VIEW`: the camera raised a few dozen rows, so the ground line sits lower than in the walk view. 007 moves the camera from there to the walk.
- Everything is drawn relative to the bottom row, so any height from 270 to 337 works. The banner props (sun, hill with the sitting avatar, fireflies) sit relative to the art width, so a phone still sees them.
- Sprites are character grids turned into rect runs (`scene/sprite.ts`). `DrawOp` stays rect-only until a real sprite sheet needs more.
- Fireflies blink on a stepped clock (one frame per 400 ms), decided by a deterministic hash, so a given time always draws the same frame.
- **PT hint:** "prefers Portuguese" means that, in `navigator.languages`, the first entry that is Portuguese or English is Portuguese. The hint is a link to the PT page plus a dismiss button. Dismissing it, following it, or using the language toggle stores one localStorage flag. When storage throws, the hint just shows again next visit. It renders only on the client (server snapshot: hidden), so it can't cause a hydration mismatch.

### Tests first
- `src/scene/world.test.ts`: `drawWorld` with the banner view, over several layouts (270–337 rows, phone to 4K widths):
  - it fills every art pixel (the first op covers the grid);
  - it uses whole art pixels and palette colors only;
  - the ground reaches the bottom row across the full width;
  - the sun, hill and avatar stay within the grid on a phone;
  - moving the camera shifts the far layer by less than the near layer (parallax), in whole pixels;
  - the same time draws the same ops, and times one blink step apart can differ (fireflies).
- `src/scene/sprite.test.ts`: a character grid becomes rects at the right offsets, merging horizontal runs; `.` is transparent.
- `src/domain/pt-hint.test.ts`: `prefersPortuguese` returns true for pt-BR first, for pt ranked above en, and for pt after a non-English language. It returns false for en first, for no pt at all, and for an empty list.
- `src/components/PtHint.test.tsx`:
  - shown when the browser prefers pt and nothing is stored;
  - hidden when the flag is stored;
  - "No thanks" hides it and stores the flag;
  - the link points to the PT page and stores the flag;
  - storage that throws still shows the hint, and dismiss still hides it.
- `src/components/SiteHeader.test.tsx`: the Quick view link per locale, Contact → `#contact`, the language toggle, and the PT hint only on EN.
- `src/components/LocaleToggle.test.tsx`: the href and lang cases moved from `PlaceholderPage.test`, plus a click that stores the hint flag.
- `src/components/home/Banner.test.tsx`:
  - the name as h1, the role per locale, Walk → `#horizon`, Quick view → the locale's quick page, the scroll hint;
  - the canvas is aria-hidden.
- `src/components/ContactFooter.test.tsx`: `id="contact"`, the email as text, LinkedIn, and the resume for the locale.
- `tests/e2e/banner.spec.ts` (3 browsers):
  - EN and PT banners show every element;
  - Walk scrolls the horizon section into view; Quick view opens the quick page; Contact shows the footer email;
  - the PT hint shows for a pt-BR browser on `/`, stays hidden after dismiss and reload, and never shows for en-US or on `/pt`;
  - snapshots of the first screen at 1× and 2×, with the clock paused (`page.clock`) so the fireflies are deterministic.

### Steps
1. `scene/sprite.ts`: `spriteOps(grid, colors, x, y)`.
2. `scene/world.ts`, plus `scene/sky.ts`, `scene/landscape.ts` and `scene/banner-props.ts`: `drawWorld`, `BANNER_VIEW`, the parallax factors.
3. `domain/pt-hint.ts`: `prefersPortuguese`, `PT_HINT_STORAGE_KEY`.
4. `components/PtHint.tsx`; `LocaleToggle` becomes a client component that stores the flag on click.
5. `components/ContactFooter.tsx`, reusing `EmailCopy` and `ActionLink`, which move from `components/quick/` to `components/`.
6. `components/SiteHeader.tsx`: fixed at the top, with Quick view, Contact, the toggle and the PT hint (EN only). The PT hint also goes into the quick view's header.
7. `components/home/Banner.tsx` and `BannerCanvas.tsx` (client, with a module-level stable scene); `components/home/HomePage.tsx` (header, banner, an empty `#horizon` section that 006 fills, footer). `/` and `/pt` render it; `PlaceholderPage` and its test are removed.
8. e2e `banner.spec.ts`, snapshots in Docker, the full gate.

## Files
- Created:
  - `src/scene/{sprite,world,sky,landscape,banner-props}.ts` and their tests;
  - `src/domain/pt-hint.ts` and its test;
  - `src/components/{PtHint,SiteHeader,ContactFooter}.tsx` and their tests;
  - `src/components/LocaleToggle.test.tsx`;
  - `src/components/home/{HomePage,Banner,BannerCanvas}.tsx` and `Banner.test.tsx`;
  - `tests/e2e/banner.spec.ts` and its snapshots.
- Changed:
  - `src/app/(en)/page.tsx` and `src/app/pt/page.tsx`;
  - `src/components/LocaleToggle.tsx`;
  - `src/components/quick/{QuickView,QuickActions}.tsx`;
  - `EmailCopy`/`ActionLink` (moved).
- Removed: `src/components/PlaceholderPage.tsx` and its test.

## Done when
The acceptance gate above passes, plus:
- the PT hint e2e flows pass;
- the header Contact reaches the footer email with JS off.

## Refactor findings
- **Step 1, `spriteOps`:** a pure function in `scene/`. Runs of one color merge into one rect, so a sprite row costs a few fills, not one per pixel. An unknown character throws, so a typo in a grid can't silently drop pixels. `facing` came in now and not in 006, because the cost is one line and the walk needs it next. No structural change.
- **Step 2, `drawWorld`:**
  - layers are data (`{ name, factor, draw }`), so `drawWorld` is one `flatMap` and 006 adds buildings and the avatar without touching it;
  - `layerFrame` lives in `scene/layer.ts`, so `world.ts` and the layer files don't import each other. The test-only re-export from `world.ts` was dropped;
  - **removed:** the painter's camera (004). Each layer now snaps its own parallax offset, so the painter only scales whole art pixels, and its camera and rounding tests went with it. One camera in two places would have let them drift apart;
  - a deterministic `hash` (`scene/noise.ts`) scatters stars, windows and fireflies, so the same world position and time always draw the same pixels, which the snapshots need;
  - `drawGround` sits in `scene/ground.ts` (not in the plan's file list), so 006 has one place to add what stands on the ground line;
  - tests: the parallax test moves the camera by 45, because with 60 every layer offset came out whole and a missing snap went unnoticed. Mutation check: no snapping, the ridge in screen space instead of world space, unstepped fireflies, fireflies that never blink, the banner at walk height and layers out of order each fail at least one test.
- **Step 3, `prefersPortuguese`:** a pure function and the storage key, in `domain/`. No change: the only rule is which of pt and en ranks first, and an 8-case table covers it.
- **Step 4, `PtHint` and `LocaleToggle`:**
  - localStorage access sits in `components/pt-hint-memory.ts`. It's browser-only and both components need it, so it doesn't belong in `domain/`;
  - `LocaleToggle` became a client component only for its `onClick`. The `<a>` itself still works without JS.
- **Step 5, `ContactFooter`:** `EmailCopy` and `ActionLink` moved from `components/quick/` to `components/`, now that two pages use them. The footer takes `profile` as a prop, like `QuickActions`, so its test can pass real-looking links while the content still has placeholders (OQ10). The footer and the quick view both render LinkedIn and resume links, but each needs a different set (the quick view adds GitHub), so they stay separate.
- **Step 6, `SiteHeader`:** no structural change. The PT hint went into the quick view's header too, since spec §2.2 covers every EN page.
- **Step 7, `Banner` and `HomePage`:**
  - the canvas stubs from `PixelCanvas.test` moved to `src/test/canvas-env.ts`, because the banner test needs them too. `PixelCanvas.test` now counts fills with `fillsDuring()` instead of resetting a shared counter;
  - `pageMeta.heading` only served `PlaceholderPage`, so it went with it;
  - **checked in the browser:** at 1280×720 the sun was hidden behind the ridge, so `SUN_LIFT` went from 4 to 32.
- **Step 8, e2e:** the snapshots need a frozen clock. `page.clock.install` alone keeps time running and the fireflies kept blinking between screenshots, so `pauseAt` freezes it.
- **Review fixes (code-review-partner, no critical findings):**
  - skyline windows were seeded by screen row and stars were scaled to the visible rows, so both reshuffled when the camera moved vertically. Both are now anchored to the world, and a vertical-parallax test per layer catches it (the window bug fails it);
  - on a 120–130-column phone grid, fireflies fell off the right edge. The hill now keeps a margin from the edge, and a test checks that the props stay inside the grid;
  - the banner props are their own factor-1 layer, so 006 adds buildings and the avatar as layers, not as edits to `drawGround`;
  - **frame cost:** `worldScene` returns the same ops until the grid, camera or blink step changes, and the engine skips painting when it gets the same ops back. An idle banner now repaints only when a firefly blinks. A resize still always repaints;
  - **PT hint:** it now shows once, as spec §2.2 says. Showing it marks it done, where before it waited for an answer. It also takes `locale` and decides EN-only itself;
  - the banner uses `h-svh` (a `dvh` height that follows the mobile address bar would change the scale mid-scroll), and more top padding, so a wrapped header with the PT hint doesn't cover the name on a 360px screen;
  - the `EmailCopy` border uses `border-current`, so it's visible on the dark footer;
  - sprite centering derives from the grid's width.
  - **Left for later:**
    - 007: smooth scrolling is on page-wide (CSS) and may fight ScrollTrigger and the scrolling 007 drives from keys and dots; also `scroll-margin-top` for the fixed header over `#horizon`.
    - 009: fireflies blink under reduced motion.
    - Design pass: `ActionLink`'s hover does nothing on the dark footer; the sun's parallax factor for the walk's end.
  - **Snapshots:** the banner snapshots were regenerated after the review fixes (window seeds, stars, phone padding). They were new in this branch, with no merged baseline.
