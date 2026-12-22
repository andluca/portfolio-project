# Build the pixel engine

## Overview
The custom Canvas 2D engine: domain scaling math, surface + frame loop + painter, the `DrawOp` type, an injected clock, and a test scene. The React↔engine store moved to 007 (see step 6). Everything later draws through it.

## Spec
docs/specs/spec-portfolio-v1.md — §2.3, §2.4, §2.5, pixel-craft skill, §5 phase 4

## Depends on
001

## Mode
autonomous

## Acceptance
Scale math unit-tested, including DPR 1, 1.25, 2 and 3. A test scene stays crisp at 90/100/110% zoom in three browsers (visual snapshots). The loop stops when unmounted or the tab is hidden.
General gate: lint, typecheck, test, test:e2e and build pass, and CI is green.

## Context
- Planned in pair mode; since 2026-12-21 Claude implements it test-first and André reviews the PR (spec §2.5).
- The art is 270 rows tall at a whole-number scale in device pixels (pixel-craft). Tall screens extend the world upward, so there's more sky and the ground stays at the bottom. That extension is capped at `MAX_ART_HEIGHT` (337 rows, +25%). The cap only matters below 1080 device rows, where scale is 1–3; from scale 4 up, the extra sky stays within 337 rows on its own. Past the cap, the leftover space above the canvas shows the sky color. Below 270 device rows, the canvas overflows at the top and stays bottom-aligned. (Decided with André, 2026-11-18.)
- Widths aren't fixed: the art is `floor(deviceWidth / scale)` columns wide, and any leftover of less than one scale step is centered.
- Layers: domain (pure math) → scene (`DrawOp`, test scene) → engine (surface, loop, painter, store) → components (`PixelCanvas`).

## Plan
### Tests first
- `src/domain/pixel-scale.test.ts`: `pixelLayout({ cssWidth, cssHeight, dpr })`.
  - Common screens at DPR 1, 1.25, 2 and 3, and 90/110% zoom: the scale and art grid a visitor gets.
  - Extra height gets extra sky, up to the cap.
  - Tiny viewports keep scale 1 and 270 rows, overflowing at the top.
  - Rules over a grid of viewports, with fractional device sizes and zoom DPRs:
    - the scale is the largest whole number at which 270 rows fit;
    - backing = art × scale, shown 1:1 on device pixels;
    - the canvas starts on a whole device pixel and is centered to within one;
    - the ground stays on the bottom edge, and nothing goes past the right or bottom edge.
- `src/scene/test-scene.test.ts`: the test scene returns `DrawOp[]` in whole art-pixel coordinates, using palette colors only. The ground line sits at the bottom row of any layout.
- `src/engine/loop.test.ts` (fake clock and fake document visibility): ticks while running; stops on `stop()`; pauses when the tab is hidden and resumes when it's visible again.
- `src/engine/surface.test.ts` (fake canvas and window): resize applies the layout (backing size, CSS size, position) and turns smoothing off again after every resize; a change in `devicePixelRatio` triggers a resize.
- `src/engine/painter.test.ts` (fake 2D context): rects are drawn at art coordinates × scale, and the camera offset is rounded to whole art pixels before drawing.
- `src/components/PixelCanvas.test.tsx`: renders a canvas hidden from assistive tech, and unmounting stops the loop.
- `tests/e2e/pixel-engine.spec.ts`: visual snapshots of the test-scene route at device scale factors 1 and 2, and at 90/100/110% zoom, in 3 browsers (generated with `test:e2e:docker`).

### Steps
1. Domain `pixel-scale.ts`: `pixelLayout`, `ART_HEIGHT`, `MAX_ART_HEIGHT`.
2. Scene: the `DrawOp` type plus `testScene(layout)`.
3. Engine loop, with an injected clock and visibility.
4. Engine surface, with an injected canvas and window.
5. Engine painter.
6. Engine store (React↔engine external store), if the component needs one. If it turns out to be ceremony, it gets dropped at refactor.
7. `PixelCanvas` component, plus a test-scene route that's out of the sitemap and noindex.
8. e2e snapshots, the full gate, review, and changelog.

## Files
- Created:
  - `src/domain/pixel-scale.ts`;
  - `src/scene/{draw-op,test-scene}.ts`;
  - `src/engine/{loop,surface,viewport,painter}.ts`;
  - `src/components/PixelCanvas.tsx`;
  - the test-scene route;
  - `tests/e2e/pixel-engine.spec.ts`;
  - a test next to each file.
- Changed: `CHANGELOG.md`, `docs/issues/status.md`.

## Done when
The acceptance criteria above pass, and so does the general gate.

## Refactor findings
- **Step 1, `pixelLayout`:** an exported pure function in `domain/`, no class. No structural change:
  - the zoom tolerance is a named constant (`FLOAT_NOISE`) with its reason. Setting it to 0 fails exactly the 90% zoom test, so that test pins it;
  - the clamp to 270–337 rows is an inline `min`/`max`: one use doesn't pay for a helper;
  - `toDevicePixels` stays private, because callers consume the layout, not device pixels;
  - `Viewport.cssWidth` (the window) and `PixelLayout.cssWidth` (the canvas) share a name; their doc comments keep them apart, and a rename would leak into every caller for little gain;
  - tests: a scale 3 cap case was added, because the scale 1 case alone didn't show the cap applies at every scale.
  - tests, after André's review of PR #6: three example tests pinned derived numbers (998.4 CSS px, a left of 0.8, which side gets the odd leftover column), so they failed on changes nobody would see and said little about the rules. They're gone. The examples now check only the scale and art grid, and their intent moved into the rules over many viewports: on whole device pixels, centered, never past the right or bottom edge. The viewport grid gained fractional device sizes and zoom DPRs, since before it produced only whole device pixels. Mutation check: rounding device pixels instead of flooring them failed 2 old tests and fails 28 new ones; rounding the left margin up instead of down failed 2 old tests and now passes, as it should.
- **Step 2, `DrawOp` and `testScene`:**
  - `DrawOp.color` is a palette token name, not a hex string, so "palette colors only" is enforced by the type and the painter is the only code that turns a name into hex;
  - `DrawOp` is a union of one (`RectOp`) with a `kind` tag. Sprite frames join it in 006 without breaking callers, so the tag isn't ceremony;
  - `rect()` moved from the test scene to `draw-op.ts`, next to the type: the banner and horizon scenes need the same constructor;
  - the test scene's art coordinates stay literal. They are the drawing itself; only the numbers the tests rely on (ground rows, board size, edge markers) are named.
- **Step 3, `createLoop`:** a factory over an injected `FrameClock` and `Visibility`, no class and no `this`.
  - the visibility handler was a ternary used for its side effects; it's now a named `followVisibility`, for clarity;
  - the next frame is requested before `onFrame` runs, so `onFrame` can call `stop()` safely;
  - the loop hands out the frame time only. Deltas are left to the scenes that animate (006), since nothing needs one yet;
  - the browser adapters (`requestAnimationFrame`, `document.visibilityState`) wait for step 7, where the component first uses them.
- **Step 4, `createSurface` and `elementViewport`:** the plan's one "surface with an injected window" became two parts, so each has one reason to change:
  - `createSurface` only applies a layout: backing size, CSS size, position, smoothing off, then `onResize`. It reads its size from an injected `ViewportSource`;
  - `elementViewport` is the browser adapter: the container's bounding box, a `ResizeObserver`, and a `(resolution)` query re-armed at each new ratio. Its tests use a fake window whose queries fire when their match flips, like a browser's;
  - **change from the plan:** the size is the canvas container's, not `window.innerWidth`/`innerHeight`. On a scrolling page, a classic scrollbar makes `innerWidth` about 15px wider than the visible area, which would hide the canvas's right edge under the scrollbar. The `Viewport` doc comments in `pixel-scale.ts` now say so;
  - the fake canvas resets smoothing whenever its size is set, as a real one does, so "smoothing off after every resize" is tested against the real failure.
- **Step 5, `paint`:** a plain function. It keeps no state between frames, so a painter class would be ceremony. No change:
  - the camera rounds once per call, before scaling, so every fill lands on whole device pixels;
  - it doesn't clear the canvas: scenes fill the whole grid first, and the test scene's tests hold it to that;
  - nothing is allocated per frame (the default camera is a module constant);
  - parallax (006) can call `paint` once per layer with that layer's camera. Whether `DrawOp` should carry a layer instead is left to 006, where it's first needed.
- **Step 6, the store: dropped, as the plan allowed.** `PixelCanvas` has no state for React: the test scene has no stops and nothing reaches React per frame. A store with no reader would be speculative code, so it moves to 007, where the walk state first needs one (noted in 007).
- **Step 7, `PixelCanvas` and `/engine-test`:**
  - `mountPixelCanvas` (in `engine/`) wires surface, loop and painter to the browser. It's the only code that calls `getContext` or reads `window`/`document`, so the component never touches the canvas API (spec §2.3);
  - `PixelCanvas` is 28 lines: two refs and one effect that mounts and returns the stop function. The tests pin the behavior; dropping that cleanup fails "stops the loop when unmounted";
  - the `scene` prop must be stable (an effect dependency), so its doc comment says to pass a module-level or memoized function;
  - `EngineTestCanvas` is a client wrapper, because a server page can't pass a function to a client component;
  - CSS: a `pixelated` utility (`crisp-edges`, then `pixelated`), since two arbitrary Tailwind classes for one property don't keep their order, plus a `sky-high` color for the space above a capped canvas;
  - the test scene builds about 75 ops per frame. That's fine for a test page; caching the static world per layout is 006's call;
  - checked in Chromium at 1280×720 (1×, capped sky, 46px of sky color above) and 1440×900 (2×, scale 6): smoothing off, `noindex, nofollow`.
- **Step 8, e2e and review:**
  - **crispness check:** besides the snapshots, every pixel of each device-resolution screenshot must be a palette color. Under fractional zoom, WebKit rounds its screenshot up and fills the extra edge with black, outside the page, so the check counts only the viewport's whole device pixels;
  - **mutation checks:** stretching the canvas by 1% alone still passes the color check, because `pixelated` keeps colors pure and only makes pixels uneven; the sizing test catches that case. Stretching it and also removing `pixelated` fails the sizing, color and snapshot tests on every screen;
  - **snapshots:** all 12 are pixel-identical to Chromium 1× inside the device area, across three browsers and 90/100/110% zoom. The 2× snapshot is the 1× image doubled;
  - **review fixes:**
    - a resize no longer blanks the canvas for a frame: the surface sets the canvas size only when the backing size changes (setting it clears the bitmap), and the mount repaints from `onResize`;
    - the painter gets the layout as its view, so no object is built per frame;
    - `watchResolution` is now a module-level function, which takes the closures from 3 levels to 2;
    - a `PixelCanvas` test covers a hidden tab through the real `document`;
    - spec §2.2 and §2.4, pixel-craft and the phase table now record the 270–337 row rule, the container measurement, `/engine-test`, and the store's move to 007;
    - `EngineTestCanvas` lives next to its route;
    - the e2e spec reuses `FLOAT_NOISE`;
  - **left for later:**
    - `getBoundingClientRect` includes CSS transforms and `ResizeObserver` doesn't. If 007 ever scales the container with a transform, the viewport should measure with the observer's sizes instead;
    - whether to repaint a static scene every frame or cache ops per layout is decided in 006.
