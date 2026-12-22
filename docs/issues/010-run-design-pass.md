

### 2026-12-22 — performance pass and a leaner test suite

André: the site must be smooth, not heavy; the suite needs no more than 800 tests and they should be behavioral; and a refresh shows a blank blue sky before the art. A code review (code-review-partner) measured the causes; the fixes, measured on a production build at 1440×900:

- **Load:** desktop painted 13 throwaway canvases (the static path the server renders, before the switch to the walk). Canvases now start their engine only on or near the screen (`whileNear`) and give their bitmap back when far: 1 canvas on load instead of 14, first canvas paint 118 ms instead of 203 (268 instead of 680 at 4× CPU); the phone path paints 2 canvases instead of 13. Each canvas also painted three times on mount; now once (it starts at the scene clock's time, and an unchanged layout doesn't repaint).
- **Bundle:** the stop counter's import pulled the stops' content and Zod into the browser. It has its own module now, and an e2e test checks the home page's scripts carry no stop text and no Zod. (A `server-only` guard was tried; the e2e specs import the content in Node, so it can't sit on that chain.)
- **Frames:** the camera snaps to whole art pixels before any layer moves (pixel-craft, and a fraction of scroll no longer repaints); the painter skips what's off the canvas and sets a color only when it changes; the sky paints each band once; each city's still art is built once per width and ground line and only its on-screen part is handed over; the banner hill draws nothing once off screen; the walk takes the scroll from the scroll event, so the canvas no longer trails it by a frame. Scrolling through Campinas at 1920×1080: engine time per frame 2.0 ms median, 4.4 ms p95 (was 2.9 / 9.5); at 4× CPU 10 of 190 frames over 20 ms (was 40 of 180); about 4.2k fills a frame (was about 11k).
- **No shift:** the wordmark's pixel rounding moved to CSS, from a `--dpr` set by the first script in `<body>`, so at 125% or 150% screen scaling it has its final size from the first paint (an e2e test checks it before and after the app loads). It's one SVG path per color now instead of 778 rects.
- **Tests:** 840 → 451 unit tests with the same behavioral coverage: generated tables that check one property became one looping test (252 viewports → 1), duplicates of the kind×emphasis matrix, type-guaranteed palette checks and fixture-order checks went.

**Refactor findings:**
- `whileNear` lives in the engine beside the on-screen visibility it complements: visibility pauses a mounted engine, nearness decides whether one exists at all.
- The camera snap belongs in the world's `draw` and its cache, not in each layer: one place, and every layer agrees.
- The city cache is keyed on what the cities depend on (width, ground line), so the intro's camera drop rebuilds it while it moves and never after.
- Dead `scene/noise.ts` and the unused `snappedPixelSize` and DPR hook went.

**Left for 011 (launch):** first-load JS is about 191 KB gzipped, mostly React and the Next runtime (the phase-10 gate says 150); the offscreen-canvas cache for still layers (engine time is low now, so it may not be needed); and the gap left between the first content paint and the canvas (about 65 ms on desktop, more on slow phones), whose placeholder is an art call for André.
