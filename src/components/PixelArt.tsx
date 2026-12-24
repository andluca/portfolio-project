import type { CSSProperties, ReactNode } from "react";

/**
 * Pixel art drawn in HTML as an SVG of rects in art-pixel coordinates. Each art pixel is about
 * `pixelSize` CSS px, rounded to whole device pixels so it stays crisp under zoom. The rounding is
 * CSS (.pixel-art in globals.css, from the --dpr the first script in <body> sets), so the art has
 * its final size from the first frame. Decorative: the text it pictures must be in the HTML next
 * to it.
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
  const size = { "--cols": width, "--rows": height, "--px": `${pixelSize}px` } as CSSProperties;
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${width} ${height}`} shapeRendering="crispEdges" className="pixel-art" style={size}>
      {children}
    </svg>
  );
}
