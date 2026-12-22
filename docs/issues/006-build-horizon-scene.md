# Build the horizon scene

## Overview
The world: layout along the ground line, building families per kind and emphasis, parallax layers, the avatar sprite and its state machine, lit/dark states. Driven entirely by content, so adding a stop needs no scene code.

## Spec
docs/specs/spec-portfolio-v1.md — §3.2 (world, parallax, avatar), §3.3 (kind, emphasis), §2.3, §2.5, §5 phase 6

## Depends on
002, 004

## Mode
autonomous

## Acceptance
Every stop in content is drawn from its kind and emphasis; adding a stop needs no scene code. Landmark, regular and minor are visibly distinct, with lit and dark states. Parallax works. Avatar walk cycle and state machine are tested. Scene `DrawOp[]` is unit-tested per stop.
General gate: lint, typecheck, test, test:e2e and build pass, and CI is green.

## Context
- From 005:
  - `drawWorld(grid, time, view)` draws the world as parallax layers: sky, mountains, skyline, ground and banner props;
  - `worldScene(getView)` caches ops until something visible changes, and the engine skips painting when it gets the same ops back;
  - the tests check every layer for whole pixels, the palette, and horizontal and vertical parallax;
  - `spriteOps` turns character grids into rects and mirrors them for `facing: "left"`.
- Content: `walkStops` (domain) holds 11 stops in date order. Each has a `kind` (education, work, project, research, next) and an `emphasis` (landmark, regular, minor).
- `#horizon` is an empty section on `/` and `/pt`.

## Plan
### Structure
- **Stop positions (domain):** `placeStops(stops)` returns each stop with its world x, evenly spaced from a first x right of the widest banner view. The walk is measured in world x.
- **Avatar state machine (domain):** `nextAvatar(avatar, event)` takes `{ mode: idle | walking | arrived, facing }` and the events `walk(direction)`, `arrive` and `rest`; events that don't apply leave it unchanged. `Facing` moves from `scene/sprite.ts` to `domain/avatar.ts`, so the domain doesn't import the scene.
- **The view gains a walker:** `WorldView = { camera, walker? }`, where `walker = { x, mode, facing }`. `walkView(grid, walker)` puts the camera so the walker stands at the left third of the screen. With a walker, the banner's sitting avatar is gone (he stood up). Without one, as in the banner, no building is lit.
- **New layers, all as data in `WORLD_LAYERS`:**
  - clouds (factor 0.2) between the sky and the mountains;
  - the walk line on the ground line: dim ahead, amber from the first stop up to the walker;
  - buildings (factor 1): one per stop, drawn by `drawStop`;
  - the walker.

  The buildings layer is built from the placed stops (`buildingsLayer(placed)`), so tests can pass synthetic stops.
- **Building families:** the kind picks the family (education: a school with a pitched roof and a flagpole; work: an office block; research: a domed observatory; project: a stall or shed). The emphasis picks the size: landmark is tall with a beacon (a stronger lit state), regular is standard, minor is small. A stop is lit once the walker has reached it, so the windows turn amber; ahead it's dark. `next` draws no building: the line just runs on into the horizon.
- **Walk cycle:** while walking, four frames step every 120 ms; idle and arrived have one frame each. All are placeholder grids.
- **Cache:** the scene cache key gains the walker and, while walking, the walk-cycle step.
- **The page:** `#horizon` gets the world at walk height, with the walker idle at the first stop. 007 makes it move.
- **Building catalog:** a noindex `/engine-test/buildings` page shows every kind × emphasis, lit and dark, side by side, so the snapshots prove the families are visibly distinct.

### Tests first
- `src/domain/world.test.ts`: every stop gets an x in walk order, evenly spaced; the first stop sits right of the widest banner view.
- `src/domain/avatar.test.ts`: the transition table for `nextAvatar`, including that walking keeps the walk's direction as facing, and that events which don't apply change nothing.
- `src/scene/avatar.test.ts`:
  - the walk cycle steps through 4 frames, one every 120 ms;
  - one step always draws the same frame;
  - idle and arrived hold still;
  - the walker stands on the ground line, mirrors when facing left, and is drawn in whole pixels and palette colors.
- `src/scene/buildings.test.ts`:
  - for every stop in content, and for every kind × emphasis: whole pixels, palette colors, standing on the ground line and within its footprint;
  - landmark is taller than regular, which is taller than minor;
  - lit shows amber windows and dark shows none;
  - a lit landmark shows more light than a lit regular;
  - `next` draws nothing;
  - a made-up stop draws with no scene change.
- `src/scene/world.test.ts`, extended:
  - with a walker: the stops behind it are lit and those ahead are dark, the amber line ends at the walker, and there's no sitting avatar;
  - `walkView` puts the walker at the left third;
  - the cache redraws when the walker moves or steps.
- `tests/e2e/horizon.spec.ts`:
  - the horizon section draws a canvas sized to whole device pixels;
  - snapshots of the horizon at the first stop at 1× and 2×, and of `/engine-test/buildings` at 1× and 2×.

### Steps
1. `domain/world.ts`: `placeStops`.
2. `domain/avatar.ts`: `nextAvatar`, `Facing`.
3. `scene/avatar.ts`: sprite frames, `walkerFrame`, `drawWalker`.
4. `scene/buildings.ts`: `drawStop`, `buildingsLayer`.
5. `scene/clouds.ts`, `scene/walk-line.ts`, and `world.ts`: the walker in the view, `walkView`, the new layers, the cache key.
6. `components/home/Horizon.tsx` and `HorizonCanvas.tsx` in `HomePage`; `/engine-test/buildings`.
7. e2e and snapshots in Docker, the full gate, review, docs.

## Files
- Created:
  - `src/domain/{world,avatar}.ts`;
  - `src/scene/{avatar,buildings,clouds,walk-line}.ts`;
  - their tests;
  - `src/components/home/{Horizon,HorizonCanvas}.tsx`;
  - `src/app/(en)/engine-test/buildings/{page,BuildingsCanvas}.tsx`;
  - `tests/e2e/horizon.spec.ts` and its snapshots.
- Changed:
  - `src/scene/{world,layer,sprite,banner-props}.ts`;
  - `src/scene/world.test.ts`;
  - `src/components/home/HomePage.tsx`.

## Done when
The acceptance gate above passes, plus:
- the building catalog snapshots in three browsers;
- spec §2.2 lists `/engine-test/buildings` as internal.

## Refactor findings
- **Step 1, `placeStops`:** a pure function in `domain/`. Even spacing is the whole rule, so there are no per-emphasis gaps until the design pass asks for them. `makeStop` moved from `domain/stops.test.ts` to `src/test/factories.ts`, now that scene tests build stops too.
- **Step 2, `nextAvatar`:** a pure transition function, not a class. `Facing` moved from `scene/sprite.ts` to `domain/avatar.ts`, so the domain never imports the scene. After review, an event that changes nothing returns the same object, including a repeated `walk` in the same direction, so 007's store can tell "no change" and skip React renders.
- **Step 3, walker sprite:** the frames share one upper body; only the legs (and the raised arm when arrived) differ, so the design pass redraws one grid, not six. Every layer now takes the whole view (`layerFrame(grid, time, view, factor)`), since the walker is part of what the world shows.
- **Step 4, buildings:**
  - a `Box` carries emphasis and lit state, so each family is a short function of one argument, and `windows` and `beacon` are shared;
  - `FAMILIES` is typed over every kind but `next`, so a new kind in the schema fails typecheck until it has a family;
  - **checked in the browser:** the stall had no back wall, so its dark windows vanished into the sky. It has one now.
- **Step 5, the world:**
  - **bundle:** `createWorld(buildings)` replaced the module-level `WORLD_LAYERS`. Building it from `walkStops` had pulled the stop content and Zod into the browser bundle, so the canvases now get plain `Building` data (x, kind, emphasis) computed on the server (`components/home/walk-buildings.ts`);
  - the walk line is a layer built from the same buildings (`walkLineLayer`), not from a constant;
  - **cache:** the cache key compares fields in place instead of building a string each frame. Each layer that changes over time owns its step: `fireflyStep` returns -1 while the hill is off screen, and `walkStep` returns -1 unless walking. So an idle horizon draws once and then nothing.
- **Step 6, page and catalog:**
  - `HorizonCanvas` builds its scene in a module-level function, because the React Compiler lint forbids reassigning captured variables during render. The view is rebuilt only when the grid width changes;
  - the catalog scene (`scene/catalog.ts`) is a review aid behind the noindex `/engine-test/buildings`.
- **Review fixes (code-review-partner, no critical findings):**
  - **pixel rules:** a fractional walker x (which 007's scroll will produce) gave fractional rects. `draw` now snaps the walker once per frame, and a mid-walk view at x + 10.4 runs through every whole-pixel check on all layouts;
  - **banner:** `FIRST_STOP_X` went from 640 to 760, so no building peeks into the banner on screens up to 688 columns (1280×720 and 1366×768 included). Tunable in the design pass;
  - **tests:** the walk-cycle test asserts exactly 4 distinct frames, and the catalog test checks every slot, lit and dark.
  - **Mutation check:** no walker snap (5 tests fail), a NaN sentinel in the cache (1), and the blink step always in the key (1).
- **Snapshots:** the banner snapshots were re-baselined on purpose, because the shared sky gained clouds. With the first stop at 760, nothing else in the banner changed.
