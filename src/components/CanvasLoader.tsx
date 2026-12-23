import type { CSSProperties } from "react";
import { ART_HEIGHT } from "@/domain/pixel-scale";
import { WALK_STEP_MS, walkStrip } from "@/scene/avatar";
import { svgPaths } from "@/scene/svg-paths";
import { palette } from "@/styles/tokens";

const STRIP = walkStrip();
const PATHS = svgPaths(STRIP.ops);

/**
 * The slow-load walker (spec §2.4): André walking in place where the world will appear, standing
 * on the line the grass will be on, at the size the engine will draw him. CSS alone shows, sizes
 * and animates him (.canvas-loader in globals.css), so he runs before the app's scripts arrive.
 * Decorative.
 */
export function CanvasLoader({ ground }: { ground: number }) {
  const strip = {
    "--art-rows": ART_HEIGHT,
    "--ground": ground,
    "--cols": STRIP.frameWidth,
    "--rows": STRIP.height,
    "--frames": STRIP.frames,
    "--cycle": `${STRIP.frames * WALK_STEP_MS}ms`,
  } as CSSProperties;
  return (
    <div aria-hidden="true" className="canvas-loader" style={strip}>
      <svg viewBox={`0 0 ${STRIP.frameWidth * STRIP.frames} ${STRIP.height}`} shapeRendering="crispEdges">
        {PATHS.map(({ color, d }) => (
          <path key={color} d={d} fill={palette[color]} />
        ))}
      </svg>
    </div>
  );
}
