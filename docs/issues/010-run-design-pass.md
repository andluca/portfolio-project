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
