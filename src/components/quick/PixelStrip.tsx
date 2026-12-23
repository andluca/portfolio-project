import { standingOps } from "@/scene/avatar";
import { svgPaths } from "@/scene/svg-paths";
import { palette } from "@/styles/tokens";

/**
 * André on his line, lime up to where he stands: the walk in one glance. Decorative only. Drawn at
 * whole-number scales only (3× on phones, 4× from `sm`), per pixel-craft.
 */
const ART_W = 96;
const ART_H = 14;
const FEET = 12;
const AT = 36;
const ANDRE = svgPaths(standingOps(AT, FEET));

export function PixelStrip() {
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${ART_W} ${ART_H}`}
      shapeRendering="crispEdges"
      className="h-[42px] w-[288px] [image-rendering:pixelated] sm:h-[56px] sm:w-[384px]"
    >
      <rect x="0" y={FEET} width={ART_W} height="1" fill={palette.muted} />
      <rect x="0" y={FEET} width={AT + 5} height="1" fill={palette.lime} />
      {ANDRE.map(({ color, d }) => (
        <path key={color} d={d} fill={palette[color]} />
      ))}
    </svg>
  );
}
