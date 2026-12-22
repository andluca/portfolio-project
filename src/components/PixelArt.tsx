"use client";

import type { ReactNode } from "react";
import { snappedPixelSize } from "@/domain/pixel-scale";
import { useDevicePixelRatio } from "./useDevicePixelRatio";

/**
 * Pixel art drawn in HTML as an SVG of rects in art-pixel coordinates. Each art pixel is about
 * `pixelSize` CSS px, rounded to whole device pixels so it stays crisp under zoom. Decorative: the
 * text it pictures must be in the HTML next to it.
 */
export function PixelArt({
  width,
  height,
  pixelSize,
  children,
}: {
  width: number;
  height: number;
  pixelSize: number;
  children: ReactNode;
}) {
  const size = snappedPixelSize(pixelSize, useDevicePixelRatio());
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      style={{ width: width * size, height: height * size }}
    >
      {children}
    </svg>
  );
}
