import { describe, expect, it } from "vitest";
import { ART_HEIGHT, MAX_ART_HEIGHT, pixelLayout } from "./pixel-scale";

// Issue 004, step 1 (pair mode).
// pixelLayout turns the viewport (CSS size + devicePixelRatio) into everything the canvas needs:
// - scale: device pixels per art pixel, a whole number, the largest that fits ART_HEIGHT rows;
// - artWidth / artHeight: the art grid. Wider screens get more columns; taller ones more sky,
//   up to MAX_ART_HEIGHT rows;
// - backingWidth / backingHeight: canvas.width / canvas.height = art × scale, in device pixels;
// - cssWidth / cssHeight: canvas style size = backing / dpr;
// - left / top: where the canvas sits in the viewport, in CSS pixels. Horizontal leftover is
//   centered; vertical leftover goes above the art so the ground stays on the bottom edge.

describe("pixelLayout", () => {
  describe("on common screens", () => {
    it.each([
      {
        screen: "1080p monitor, DPR 1",
        viewport: { cssWidth: 1920, cssHeight: 1080, dpr: 1 },
        expected: { scale: 4, artWidth: 480, artHeight: 270, backingWidth: 1920, backingHeight: 1080, cssWidth: 1920, cssHeight: 1080, left: 0, top: 0 },
      },
      {
        screen: "1080p laptop at 125%, DPR 1.25",
        viewport: { cssWidth: 1536, cssHeight: 864, dpr: 1.25 },
        expected: { scale: 4, artWidth: 480, artHeight: 270, backingWidth: 1920, backingHeight: 1080, cssWidth: 1536, cssHeight: 864, left: 0, top: 0 },
      },
      {
        screen: "MacBook, DPR 2: 1800 device rows fit scale 6 with 30 rows of extra sky",
        viewport: { cssWidth: 1440, cssHeight: 900, dpr: 2 },
        expected: { scale: 6, artWidth: 480, artHeight: 300, backingWidth: 2880, backingHeight: 1800, cssWidth: 1440, cssHeight: 900, left: 0, top: 0 },
      },
      {
        screen: "phone, DPR 3: 3 leftover device rows go above the art",
        viewport: { cssWidth: 390, cssHeight: 844, dpr: 3 },
        expected: { scale: 9, artWidth: 130, artHeight: 281, backingWidth: 1170, backingHeight: 2529, cssWidth: 390, cssHeight: 843, left: 0, top: 1 },
      },
    ])("$screen", ({ viewport, expected }) => {
      expect(pixelLayout(viewport)).toEqual(expected);
    });
  });

  it("maps a non-integer CSS size at DPR 1.25 back to whole device pixels", () => {
    // 1000×700 CSS → 1250×875 device → scale 3 → 416×291 art → 1248×873 backing.
    const layout = pixelLayout({ cssWidth: 1000, cssHeight: 700, dpr: 1.25 });

    expect(layout).toMatchObject({ scale: 3, artWidth: 416, artHeight: 291, backingWidth: 1248, backingHeight: 873 });
    expect(layout.cssWidth).toBeCloseTo(998.4);
    expect(layout.cssHeight).toBeCloseTo(698.4);
    expect(layout.left).toBeCloseTo(0.8); // 2 leftover device columns, 1 on each side
    expect(layout.top).toBeCloseTo(1.6); // 2 leftover device rows, all above
  });

  it("centers leftover device columns, rounding the left side down", () => {
    // 1923 device columns at scale 4 → 480 art columns → 3 left over: 1 left, 2 right.
    expect(pixelLayout({ cssWidth: 1923, cssHeight: 1080, dpr: 1 })).toMatchObject({ artWidth: 480, backingWidth: 1920, left: 1 });
  });

  it("floors fractional device pixels instead of rounding them up", () => {
    // 1537×865 at 1.25 → 1921.25×1081.25 device → 1921×1081.
    const layout = pixelLayout({ cssWidth: 1537, cssHeight: 865, dpr: 1.25 });

    expect(layout).toMatchObject({ scale: 4, artWidth: 480, artHeight: 270, backingWidth: 1920, backingHeight: 1080, left: 0 });
    expect(layout.top).toBeCloseTo(0.8); // 1 leftover device row
  });

  describe("under browser zoom on a 1080p screen", () => {
    // Browsers report zoom as a float32-ish DPR, so CSS × DPR lands a hair off a whole number.
    it("keeps scale 4 at 90%, when CSS × DPR comes out a hair under 1080", () => {
      // 1200 × 0.8999999761581421 = 1079.99997 → that's 1080 device rows, not 1079.
      const layout = pixelLayout({ cssWidth: 2133, cssHeight: 1200, dpr: 0.8999999761581421 });

      expect(layout).toMatchObject({ scale: 4, artHeight: 270, backingHeight: 1080, artWidth: 479, backingWidth: 1916 });
    });

    it("keeps scale 4 at 110%, still flooring a real fraction", () => {
      // 982 × 1.100000023841858 = 1080.2 → 1080 device rows.
      const layout = pixelLayout({ cssWidth: 1745, cssHeight: 982, dpr: 1.100000023841858 });

      expect(layout).toMatchObject({ scale: 4, artHeight: 270, backingHeight: 1080, artWidth: 479 });
    });
  });

  describe("vertical leftover", () => {
    it("extends the sky upward, but never past MAX_ART_HEIGHT rows", () => {
      // 500 device rows at scale 1 would be 500 rows of art; the cap keeps it at 337.
      const layout = pixelLayout({ cssWidth: 800, cssHeight: 500, dpr: 1 });

      expect(layout).toMatchObject({ scale: 1, artHeight: MAX_ART_HEIGHT, backingHeight: MAX_ART_HEIGHT });
      expect(layout.top).toBe(500 - MAX_ART_HEIGHT); // the space above shows the sky color
    });

    it("caps the sky at scale 3 too, where up to 359 rows would fit", () => {
      // A 1920×1200 monitor minus browser chrome: 1050 device rows → scale 3 → 350 rows fit.
      // The cap keeps 337 (1011 device rows); the other 39 rows show the sky color.
      const layout = pixelLayout({ cssWidth: 1920, cssHeight: 1050, dpr: 1 });

      expect(layout).toMatchObject({ scale: 3, artWidth: 640, artHeight: MAX_ART_HEIGHT, backingHeight: 1011, top: 39 });
    });

    it("keeps scale 1 and the full 270 rows on a viewport shorter than the art", () => {
      // The canvas overflows at the top, so the ground stays visible on the bottom edge.
      expect(pixelLayout({ cssWidth: 320, cssHeight: 200, dpr: 1 })).toMatchObject({ scale: 1, artWidth: 320, artHeight: ART_HEIGHT, top: -70 });
    });
  });

  describe("for any viewport", () => {
    const viewports = [360, 768, 1280, 1920, 2560, 3840].flatMap((cssWidth) =>
      [240, 640, 800, 1080, 1440, 2160].flatMap((cssHeight) =>
        [1, 1.25, 1.5, 2, 3].map((dpr) => ({ cssWidth, cssHeight, dpr })),
      ),
    );

    it.each(viewports)("$cssWidth×$cssHeight at DPR $dpr holds the pixel rules", (viewport) => {
      const layout = pixelLayout(viewport);
      const deviceHeight = Math.floor(viewport.cssHeight * viewport.dpr);

      // One whole-number scale for both axes, so art pixels stay square and crisp.
      expect(Number.isInteger(layout.scale)).toBe(true);
      expect(layout.scale).toBeGreaterThanOrEqual(1);
      expect(layout.artHeight).toBeGreaterThanOrEqual(ART_HEIGHT);
      expect(layout.artHeight).toBeLessThanOrEqual(MAX_ART_HEIGHT);

      // The backing store is the art grid at that scale.
      expect(layout.backingWidth).toBe(layout.artWidth * layout.scale);
      expect(layout.backingHeight).toBe(layout.artHeight * layout.scale);

      // The CSS size maps back to exactly the backing store in device pixels.
      expect(layout.cssWidth * viewport.dpr).toBeCloseTo(layout.backingWidth);
      expect(layout.cssHeight * viewport.dpr).toBeCloseTo(layout.backingHeight);

      // Less than one art pixel of horizontal leftover, centered.
      const leftoverColumns = Math.floor(viewport.cssWidth * viewport.dpr) - layout.backingWidth;
      expect(leftoverColumns).toBeGreaterThanOrEqual(0);
      expect(leftoverColumns).toBeLessThan(layout.scale);

      // The ground sits on the bottom edge of the viewport.
      expect(layout.top * viewport.dpr + layout.backingHeight).toBeCloseTo(deviceHeight);
    });
  });
});
