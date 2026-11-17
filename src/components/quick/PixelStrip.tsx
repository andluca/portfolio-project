/**
 * Placeholder strip: the avatar on the line, as flat shapes.
 * The engine (issue 004) and the design pass (010) replace it. Decorative only.
 * Drawn at whole-number scales only (3× on phones, 4× from `sm`), per pixel-craft.
 */
const ART_W = 96;
const ART_H = 12;

export function PixelStrip() {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${ART_W} ${ART_H}`}
      shapeRendering="crispEdges"
      className="h-[36px] w-[288px] text-ink [image-rendering:pixelated] sm:h-[48px] sm:w-[384px]"
    >
      <rect x="0" y="10" width={ART_W} height="1" fill="currentColor" />
      <rect x="0" y="10" width="40" height="1" className="fill-amber" />
      <rect x="38" y="4" width="3" height="6" fill="currentColor" />
      <rect x="38" y="2" width="3" height="2" className="fill-amber" />
    </svg>
  );
}
