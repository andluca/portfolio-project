---
name: pixel-craft
description: Pixel-perfect rendering and pixel-art rules for this site's canvas scenes and sprites. Use when working in src/engine, src/scene, sprites, the banner or the horizon.
---

The look depends on every art pixel landing on a whole number of device pixels. One blurred or uneven pixel reads as broken, so these rules hold everywhere art is drawn.

# Resolution and scaling
- Internal height is 270 art pixels. Scale = the largest whole number such that 270 × scale fits the viewport height in **device** pixels (CSS px × devicePixelRatio). 270 is 4× on 1080p and 8× on 4K. The viewport is the canvas container, so a scrollbar isn't counted.
- Leftover height becomes more sky: the art grows upward to at most 337 rows, and the ground stays on the bottom edge. Past the cap, the space above the canvas shows the sky color. Draw every scene for any height from 270 to 337 rows, anchored to the bottom row.
- Width isn't fixed: render as many art pixels wide as the viewport allows (`floor(deviceWidth / scale)`), so wide or odd screens show more horizon instead of black bars. Center any leftover device pixels.
- Backing store = art size × scale; CSS size = backing size / devicePixelRatio. Recompute on resize and when devicePixelRatio changes (browser zoom).
- Never scale art with non-integer CSS transforms.

# Drawing
- `imageSmoothingEnabled = false` on every context, after every resize (resizing resets it).
- CSS: `image-rendering: pixelated`, with `crisp-edges` as the Firefox fallback.
- Scene code works in integer art-pixel coordinates. The camera snaps to whole art pixels before drawing; parallax layers snap separately, so a slow layer moves in visible steps — that's intended.
- Motion is stepped (walk cycle frames, `steps()` timing), not eased sub-pixel sliding.

# Art
- Colors come from the palette tokens in src/styles/tokens.ts, shared by CSS and canvas. No ad-hoc hex in scene code. The palette isn't final; it is tuned hands-on with André.
- Everything stands on the shared ground line, so buildings, the avatar and props share a baseline.
- Sprites: start procedural (character grids in code), move to Aseprite PNG + JSON sheets once a sprite is settled.
- No text on canvas. Labels, names and dialog are HTML positioned over the scene. One exception (spec §3.6): a building's real sign, carrying only the stop's name, which its card and page say in HTML.

# Checking it
- Playwright visual snapshots at 1× and 2× device scale factor, in chromium, firefox and webkit.
- A quick manual check: zoom the browser to 110% and 90% — art must stay crisp, only the visible width changes.
