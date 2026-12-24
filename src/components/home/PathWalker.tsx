import type { CSSProperties } from "react";
import { walkStrip } from "@/scene/avatar";
import { Paths } from "../Paths";

const STRIP = walkStrip();

/**
 * Where the visitor is on the vertical path (spec §3.5, André 2026-12-24): a strip along the bottom
 * of the screen, a mark per stop, and André walking it as the page scrolls. All in CSS, driven by
 * the scroll itself (.path-walker in globals.css); a browser without scroll timelines shows none of
 * it. Decorative: each stop says its own name.
 */
export function PathWalker({ stops }: { stops: number }) {
  const style = { "--cols": STRIP.frameWidth, "--rows": STRIP.height, "--frames": STRIP.frames } as CSSProperties;
  return (
    <div aria-hidden="true" className="path-walker" style={style}>
      <div className="path-walker-line">
        {Array.from({ length: stops }, (_, i) => (
          <span key={i} style={{ left: `${(i / (stops - 1)) * 100}%` }} />
        ))}
        <div className="path-walker-him">
          <div className="walker-window">
            <svg viewBox={`0 0 ${STRIP.frameWidth * STRIP.frames} ${STRIP.height}`} shapeRendering="crispEdges">
              <Paths ops={STRIP.ops} />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
