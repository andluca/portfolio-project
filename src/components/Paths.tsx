import type { RectOp } from "@/scene/draw-op";
import { svgPaths } from "@/scene/svg-paths";
import { palette } from "@/styles/tokens";

/** Pixel art as SVG paths, one per color; `ops` mustn't overlap (see visibleRuns). */
export function Paths({ ops }: { ops: readonly RectOp[] }) {
  return svgPaths(ops).map(({ color, d }) => <path key={color} d={d} fill={palette[color]} />);
}
