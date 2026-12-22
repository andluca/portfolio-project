import { describe, expect, it } from "vitest";
import { ART_HEIGHT, FLOAT_NOISE, MAX_ART_HEIGHT, pixelLayout, snappedPixelSize } from "./pixel-scale";

// Issue 004, step 1.
// pixelLayout turns the viewport (CSS size + devicePixelRatio) into everything the canvas needs:
// - scale: device pixels per art pixel, a whole number, the largest that fits ART_HEIGHT rows;
// - artWidth / artHeight: the art grid. Wider screens get more columns; taller ones more sky,
//   up to MAX_ART_HEIGHT rows;
// - backingWidth / backingHeight: canvas.width / canvas.height = art × scale, in device pixels;
// - cssWidth / cssHeight: canvas style size = backing / dpr;
// - left / top: where the canvas sits in the viewport, in CSS pixels. Horizontal leftover is
//   centered; vertical leftover goes above the art so the ground stays on the bottom edge.
//
// The examples pin what a visitor gets on a given screen: the size of an art pixel and the
// grid. Where the canvas goes is checked as rules over many viewports, not as exact numbers.

describe("pixelLayout", () => {
  describe("on common screens", () => {
    it.each([
      {
        screen: "1080p monitor, DPR 1: 4×4 device pixels per art pixel",
        viewport: { cssWidth: 1920, cssHeight: 1080, dpr: 1 },
        expected: { scale: 4, artWidth: 480, artHeight: 270 },
      },
      {
        screen: "1080p laptop at 125%, DPR 1.25: the same art as the 1080p monitor",
        viewport: { cssWidth: 1536, cssHeight: 864, dpr: 1.25 },
        expected: { scale: 4, artWidth: 480, artHeight: 270 },
      },
      {
        screen: "MacBook, DPR 2: scale 6 with 30 rows of extra sky",
        viewport: { cssWidth: 1440, cssHeight: 900, dpr: 2 },
        expected: { scale: 6, artWidth: 480, artHeight: 300 },
      },
      {
        screen: "phone, DPR 3: scale 9 with 11 rows of extra sky",
        viewport: { cssWidth: 390, cssHeight: 844, dpr: 3 },
        expected: { scale: 9, artWidth: 130, artHeight: 281 },
      },
    ])("$screen", ({ viewport, expected }) => {
      expect(pixelLayout(viewport)).toMatchObject(expected);
    });
  });

  describe("under browser zoom on a 1080p screen", () => {
    // Browsers report zoom as a float32 DPR, so CSS × DPR lands a hair off a whole number:
    // at 90%, 1200 × DPR = 1079.99997; at 110%, 982 × DPR = 1080.2. Both are 1080 device rows.
    it.each([
      { zoom: "90%", viewport: { cssWidth: 2133, cssHeight: 1200, dpr: 0.8999999761581421 } },
      { zoom: "110%", viewport: { cssWidth: 1745, cssHeight: 982, dpr: 1.100000023841858 } },
    ])("keeps the 100% art at $zoom", ({ viewport }) => {
      expect(pixelLayout(viewport)).toMatchObject({ scale: 4, artHeight: ART_HEIGHT });
    });
  });

  describe("vertical leftover", () => {
    it("extends the sky upward, but never past MAX_ART_HEIGHT rows", () => {
      // 500 device rows at scale 1 would fit 500 rows of art; the cap keeps 337.
      expect(pixelLayout({ cssWidth: 800, cssHeight: 500, dpr: 1 })).toMatchObject({ scale: 1, artHeight: MAX_ART_HEIGHT });
    });

    it("caps the sky at scale 3 too, where up to 359 rows would fit", () => {
      // A 1920×1200 monitor minus browser chrome: 1050 device rows → scale 3 → 350 rows fit.
      expect(pixelLayout({ cssWidth: 1920, cssHeight: 1050, dpr: 1 })).toMatchObject({ scale: 3, artHeight: MAX_ART_HEIGHT });
    });

    it("keeps scale 1 and the full 270 rows on a viewport shorter than the art, overflowing at the top", () => {
      const layout = pixelLayout({ cssWidth: 320, cssHeight: 200, dpr: 1 });

      expect(layout).toMatchObject({ scale: 1, artHeight: ART_HEIGHT });
      expect(layout.top).toBeLessThan(0);
    });
  });

  describe("for any viewport", () => {
    // Whole and fractional device sizes, including the float32 DPRs browsers report under zoom.
    const viewports = [360, 1001, 1280, 1537, 1920, 3840].flatMap((cssWidth) =>
      [240, 641, 865, 1080, 1440, 2160].flatMap((cssHeight) =>
        [0.8999999761581421, 1, 1.100000023841858, 1.25, 1.5, 2, 3].map((dpr) => ({ cssWidth, cssHeight, dpr })),
      ),
    );

    it.each(viewports)("$cssWidth×$cssHeight at DPR $dpr holds the pixel rules", (viewport) => {
      const layout = pixelLayout(viewport);
      const { dpr } = viewport;
      // The viewport in device pixels. Under zoom it can be a hair off a whole number,
      // so the comparisons below allow FLOAT_NOISE.
      const deviceWidth = viewport.cssWidth * dpr;
      const deviceHeight = viewport.cssHeight * dpr;

      // One whole-number scale for both axes, so art pixels stay square and crisp: the largest
      // at which all 270 rows fit, or 1 when even that doesn't.
      const fits = (scale: number) => ART_HEIGHT * scale <= deviceHeight + FLOAT_NOISE;
      expect(Number.isInteger(layout.scale)).toBe(true);
      expect(layout.scale === 1 || fits(layout.scale)).toBe(true);
      expect(fits(layout.scale + 1)).toBe(false);
      expect(layout.artHeight).toBeGreaterThanOrEqual(ART_HEIGHT);
      expect(layout.artHeight).toBeLessThanOrEqual(MAX_ART_HEIGHT);

      // The backing store is the art grid at that scale, shown 1:1 on device pixels.
      expect(layout.backingWidth).toBe(layout.artWidth * layout.scale);
      expect(layout.backingHeight).toBe(layout.artHeight * layout.scale);
      expect(layout.cssWidth * dpr).toBeCloseTo(layout.backingWidth);
      expect(layout.cssHeight * dpr).toBeCloseTo(layout.backingHeight);

      // The canvas starts on a whole device pixel, so no art pixel straddles two.
      expect(layout.left * dpr).toBeCloseTo(Math.round(layout.left * dpr));
      expect(layout.top * dpr).toBeCloseTo(Math.round(layout.top * dpr));

      // Horizontally: less than one art pixel left over, centered to within a device pixel,
      // and nothing past either edge.
      const leftover = deviceWidth - layout.backingWidth;
      const leftMargin = layout.left * dpr;
      expect(leftover).toBeGreaterThanOrEqual(-FLOAT_NOISE);
      expect(leftover).toBeLessThan(layout.scale);
      expect(leftMargin).toBeGreaterThanOrEqual(0);
      expect(leftMargin).toBeLessThanOrEqual(leftover + FLOAT_NOISE);
      expect(Math.abs(leftMargin - leftover / 2)).toBeLessThan(1);

      // Vertically: the ground sits on the bottom edge, never past it and less than a device
      // pixel above it.
      const bottomMargin = deviceHeight - (layout.top * dpr + layout.backingHeight);
      expect(bottomMargin).toBeGreaterThanOrEqual(-FLOAT_NOISE);
      expect(bottomMargin).toBeLessThan(1);
    });
  });
});

describe("snappedPixelSize", () => {
  // Issue 010: HTML pixel art (the wordmark) has its own size, but each of its pixels must still
  // cover a whole number of device pixels.
  it.each([
    { dpr: 1, devicePixels: 3 },
    { dpr: 2, devicePixels: 6 },
    { dpr: 1.25, devicePixels: 4 },
    { dpr: 1.5, devicePixels: 5 },
    { dpr: 0.8999999761581421, devicePixels: 3 },
  ])("rounds a 3 px art pixel to $devicePixels device pixels at DPR $dpr", ({ dpr, devicePixels }) => {
    expect(snappedPixelSize(3, dpr) * dpr).toBeCloseTo(devicePixels, 6);
  });

  it("never goes below one device pixel", () => {
    expect(snappedPixelSize(3, 0.25) * 0.25).toBeCloseTo(1, 6);
  });
});
