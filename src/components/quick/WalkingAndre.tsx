import type { CSSProperties } from "react";
import { WALK_STEP_MS, walkStrip } from "@/scene/avatar";
import { Paths } from "../Paths";

const STRIP = walkStrip();

/**
 * André walking along the foot of the quick view (André, 2026-12-24), his line lime behind him, from
 * one side to the other and again. CSS alone (.walking-andre in globals.css), in whole art pixels;
 * with reduced motion he stands. Decorative.
 */
export function WalkingAndre() {
  const style = { "--cols": STRIP.frameWidth, "--rows": STRIP.height, "--frames": STRIP.frames, "--cycle": `${STRIP.frames * WALK_STEP_MS}ms` } as CSSProperties;
  return (
    <div aria-hidden="true" className="walking-andre" style={style}>
      <div className="walking-andre-him">
        <div className="walker-window">
          <svg viewBox={`0 0 ${STRIP.frameWidth * STRIP.frames} ${STRIP.height}`} shapeRendering="crispEdges">
            <Paths ops={STRIP.ops} />
          </svg>
        </div>
      </div>
    </div>
  );
}
