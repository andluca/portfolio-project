/** Rows of art the scene is designed for. 4× on 1080p, 8× on 4K. */
export const ART_HEIGHT = 270;

/** Tall viewports show extra sky above the scene, up to this many rows (+25%). */
export const MAX_ART_HEIGHT = 337;

export type Viewport = {
  /** The canvas container's width, in CSS pixels. */
  cssWidth: number;
  /** The canvas container's height, in CSS pixels. */
  cssHeight: number;
  /** window.devicePixelRatio; changes with browser zoom and between screens. */
  dpr: number;
};

export type PixelLayout = {
  /** Device pixels per art pixel, the same on both axes. */
  scale: number;
  /** The art grid, in art pixels. */
  artWidth: number;
  artHeight: number;
  /** canvas.width / canvas.height, in device pixels. */
  backingWidth: number;
  backingHeight: number;
  /** canvas style width / height, in CSS pixels. */
  cssWidth: number;
  cssHeight: number;
  /** Canvas position in its container, in CSS pixels. */
  left: number;
  top: number;
};

/**
 * Browsers report zoomed DPRs as float32 (90% → 0.8999999761581421), so CSS × DPR can land a hair
 * under a whole device pixel. Anything within this margin counts as the whole pixel; real
 * fractions (1080.2, 1919.7) are far larger and still floor.
 */
export const FLOAT_NOISE = 1e-3;

function toDevicePixels(cssPixels: number, dpr: number): number {
  return Math.floor(cssPixels * dpr + FLOAT_NOISE);
}

export function pixelLayout({ cssWidth, cssHeight, dpr }: Viewport): PixelLayout {
  const deviceWidth = toDevicePixels(cssWidth, dpr);
  const deviceHeight = toDevicePixels(cssHeight, dpr);

  const scale = Math.max(1, Math.floor(deviceHeight / ART_HEIGHT));
  const artWidth = Math.floor(deviceWidth / scale);
  const artHeight = Math.min(MAX_ART_HEIGHT, Math.max(ART_HEIGHT, Math.floor(deviceHeight / scale)));

  const backingWidth = artWidth * scale;
  const backingHeight = artHeight * scale;

  return {
    scale,
    artWidth,
    artHeight,
    backingWidth,
    backingHeight,
    cssWidth: backingWidth / dpr,
    cssHeight: backingHeight / dpr,
    left: Math.floor((deviceWidth - backingWidth) / 2) / dpr,
    top: (deviceHeight - backingHeight) / dpr,
  };
}

/**
 * The CSS size of one art pixel for pixel art drawn in HTML at about `cssSize` px, rounded so it
 * covers a whole number of device pixels (at least one) and stays crisp under any zoom.
 */
export function snappedPixelSize(cssSize: number, dpr: number): number {
  return Math.max(1, Math.round(cssSize * dpr)) / dpr;
}
