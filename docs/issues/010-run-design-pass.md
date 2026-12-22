# Run the design pass

## Overview
With the whole site working on placeholders, André refines it point by point: colors, art, sprites, avatar likeness, motion feel, EN/PT copy and personal traces. Claude proposes options; André decides. Not run by /build.

## Spec
docs/specs/spec-portfolio-v1.md — §1 (build order), §3 (all features), pixel-craft and portfolio-domain skills, §5 phase 9

## Depends on
003, 005, 009. Settles OQ5 (personal traces) and the "refined hands-on" list in §7: avatar likeness, placeholder dates, stop wording, resume claims.

## Mode
hands-on

## Acceptance
André signs off on colors, art, sprites, motion and EN/PT copy. Visual snapshots are re-baselined on purpose, each with a note in the log.
General gate: lint, typecheck, test, test:e2e and build pass, and CI is green.

## Log

### 2026-12-22 — wordmark, day palette, hometown banner, the career horizon, TCC stop

Decided with André, round by round on preview sketches:
- **Wordmark:** after his 3D block-letter drawing. ANDRÉ over LUCAS, lime letters (#4dff1a) with red-orange depth (#ff4f00) toward the bottom left, ink outline, at 3 CSS px per art pixel. An SVG of rects in the `h1`, `aria-hidden`, with the name as text beside it; each pixel snaps to whole device pixels (`snappedPixelSize`).
- **Day palette "clear noon":** blue sky in stepped bands, a big vivid-yellow sun low on the horizon, small far clouds, green hills with orange groves, plantation fields, grass over red soil. Dark text straight on the sky.
- **Banner:** the hometown (inspired by Severínia, unnamed on the site), small and far on the horizon: houses with terracotta roofs, the church, the water tower, the soccer field; the avatar on a grassy hill on the left.
- **The horizon follows the career:** São José do Rio Preto behind ETEC and the TCC (100%), Campinas behind every experience from Unicamp on (70%), then fields with a highway and São Paulo far away at Next. Stops a road apart where the place changes. Landmarks researched from public sources and approved by André.
- **TCC stop:** minor, at ETEC, in Rio Preto, right after ETEC. Topic and dates are placeholders (OQ11).
- **Next:** life on the horizon (people, cars, the train, the fountain) as pre-scripted loops, after this lands.

Spec amended: §3.1, §3.2 (career horizon), §3.3 (place, TCC), §3.6, §3.7, decisions, OQ11.

**Refactor findings:**
- The art is pure: places draw rects in their layer's world coordinates from a ground line, through a small `Pen` so pieces read like the sketches; the backdrop shifts them by the camera. Nothing reshuffles as the camera moves: the parallax tests caught two pieces anchored to the screen (grove rows, field dashes) and they now sit on world grids.
- `scaleOps` is a pure function on finished ops, scaling around an anchor that moves with the layer. That fixed the sliding André saw in the sketch, where scaling around the screen center made Campinas and the highway move at different speeds.
- Cities come from data: stops carry `place`, `placeStops` adds the road gaps, `placeSpans` groups runs, and the backdrop draws each place's city over its span. No hand-placed coordinates.
- The sketches' noise (`jitter`) is kept for art placement so the approved layouts come out the same; `noise.hash` stays the engine's noise.
- `drawStop` takes only what it reads (x, kind, emphasis), so callers don't invent a place they don't need.
- Fireflies were a dusk effect; they're gone with the day sky, and the scene cache no longer keys on a blink step. Night and the animation step bring their own timing.
- The dialog shows a cloud through its 95% background; not a bug.
- A dev-server gotcha: Turbopack's persistent cache (`.next/dev`) kept serving the old stylesheet after new `@theme` colors; clearing it fixed it.

**Snapshots re-baselined on purpose (2026-12-22):** every banner, stop, path, building-catalog and engine-test snapshot, in all three browsers, because the palette and the art changed (day sky, hometown, career horizon). New baselines for the TCC stop at 1× and 2×. The e2e tests that hardcoded 11 stops, EvidenceOne's position or even stop spacing now derive them from the content and `placeStops`, so adding a stop doesn't break them. Tests: 789 unit, 288 e2e.

### 2026-12-22 — life on the horizon (first batch)

André asked for the city to be alive, pre-scripted like a GIF. First batch, to be aligned with him: kids and a ball on the hometown pitch; the fountain's wave, walkers on the Represa track, grazing capybaras and overpass cars in Rio Preto; the Maria Fumaça shuttling with smoke and the caravel bobbing in Campinas, a plane crossing; cars both ways on the highway; drifting clouds.

**Refactor findings:**
- Life is pure: each place has `…Life(…, step)` beside its still art, built from `pingpong` and `along` (whole-pixel phases), so every loop divides the minute (`LIFE_LOOP_STEPS`) and the tests check it repeats, stays in its stretch and never draws an empty rect. That last check caught a fountain jet reaching zero height.
- The scene keys its cache on the life step (`LIFE_STEP_MS` = 100 ms), so it repaints ten times a second while a canvas is on screen, and never between steps.
- Pausing reuses the loop's `Visibility` seam: `eitherHidden(documentVisibility, onScreenVisibility)` stops a canvas in a background tab or out of view, which matters for the phone path's one canvas per stop. Tests drive a fake IntersectionObserver; the canvas test environment counts canvases as on screen.
- Clouds drift by sliding their origin, so they stay world-anchored and the parallax tests still hold at time 0.
- Snapshots: a moving city can't be photographed at a random moment, so the snapshot specs install Playwright's clock at noon and `holdStill` pauses it 50 ms past a whole step and runs 200 ms of frames before the screenshot. The first try used the frame timestamp as the scene's time, which counts from page load and still varied between runs; the scene now runs on one scene clock, the wall clock (`engine/scene-clock`), which also keeps every canvas on the page at the same moment. The walk store and the scroll walk time the walker's stillness with the same clock; when only the frame loop switched, "arrived" was skipped because the two sides measured time differently, and the e2e walk tests caught it. Re-baselined on purpose for the life and the pinned moment, then re-run twice to check they hold. The phone-path snapshot is taken with reduced motion (same layout, still art): its canvas starts off screen and paused, and Firefox and WebKit can report it back on screen late while the clock is frozen. Repeated 4× per browser: stable.
- Not done yet: caching the still art in an offscreen canvas. Every step repaints the whole scene; to measure in the launch performance pass before optimizing.

### 2026-12-22 — the start of the walk, the avatar on the right

André: the avatar goes on the right of the banner; at the start he should stand up and start walking, not dash to the first stop; and the character should look like him (bigger, brown, curly shoulder-length hair, beard, black tee, baggy pants). The avatar is on a preview sheet for his review; the walk is done.

**Refactor findings:**
- The walk track is laid out by distance, not by stop count: `walkLayout(viewportHeight, stopXs)` gives each step scroll in proportion to the ground it covers, at one pace (`ART_PX_PER_VIEWPORT`, 150 art px per 0.6 viewport as before). The intro walk was six times faster than a step and the road between cities nearly four; both now walk at the pace. `scrollAt` is the inverse of `walkAt`, so the store no longer assumes even steps, and the tween times walks by `stepPx`.
- The intro has three parts with shares derived from the same pace (`INTRO`): the camera drops while he sits, he stands up (rising first), he walks down the hill and on. `stageView` reads them; the camera has no jumps (checked every 0.1% of the intro).
- The walker's feet follow the hill (`hillHeightAt`), the one function the hill is also drawn from, so he walks down it instead of floating.
- `INTRO_WALK` (domain/world) is the nominal hill-to-first-stop distance; wider screens walk slightly less ground in the same scroll.

### 2026-12-22 — André's avatar and his laptop

Three preview rounds with André: brown skin, shoulder-length dark curly hair (right from the first round), no beard (a light beard was tried; he has only a little, so none), a dark green tee, khaki baggy pants, white sneakers; 16×31 art pixels, three times the placeholder. On the banner hill he sits behind his laptop (its own prop, twice the size of the first draft, screen lit with code), types, and every few seconds tilts his whole head up to the horizon and back down. Standing up, he rises on one knee and leaves the laptop on the hill. The intro snap now sends him back to the banner only while he still sits; past that he walks on to the first stop (the intro is three screens long now).

**Refactor findings:**
- The hill's geometry moved to `scene/hill.ts`: the avatar (feet on the slope) and the banner props (drawing it) both need it, and importing each other would be a cycle.
- Sprites are built from parts at load (`arm(swing)`, `legs(back, front)`, the head and its tilted-up version), so the walk cycle, the arrived pose and the sitting loop share one head and torso.
- The sitting loop keys on the life step like the cities, so the scene cache already repaints it; the laptop is drawn after him so it covers his hands on the keys.

### 2026-12-22 — the avatar, simple again

André turned down the 16×31 avatar (too big-headed, too big to be simple and too small to be detailed). Seven more preview rounds settled it: back to the first walker's size and simplicity, now him. 10×12 art pixels, no face; brown skin, dark hair falling to the shoulder, a dark green tee, hyper-baggy khaki cargo pants (3 px legs, the far one a shade darker, a pocket on the near thigh), grey sneakers. The head animation went (looking up, then down to the screen, read badly at this size); the laptop is now seen from the side (V1): the lid tipped back with its inner edge lit, a light deck over a dark underside, on his lap. Its glow pulses up to white and back every 1.2 s (S1), and one hand taps the deck in bursts. Standing up, he leaves the laptop on the grass, still glowing.

**Refactor findings:**
- `legs(back, front)` builds the stand, the four walk frames and the arrived pose from one rule; the old `arm(swing)` went with the arm swing (the arms stay at his sides at this size).
- The laptop is no longer drawn over him: it goes first and he after, so the tapping hand lands on its deck; nothing else of his overlaps it.
- Where the laptop sits (`LAPTOP_ON_LAP`) and its width live with the sprite in `avatar.ts`; the banner props only place it, so the grass position is derived from the sprite's width instead of a magic column.
- Seven avatar and laptop tokens the old sprite needed (hairLight, skinShade, teeShade, laptopBase, laptopKey, screenDim, code) were unused and went; `screenGlow` is new, between `screen` and `white`.
- The world test that found him by his eye (ink) finds him by his skin now: he has no eyes.

Snapshots re-baselined on purpose (the banner, the first-stop path and every stop, at 1× and 2× in three browsers): the avatar and the laptop changed. A second run matched all 288.
