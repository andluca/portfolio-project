import type { CSSProperties } from "react";
import { standingOps, walkStrip } from "@/scene/avatar";
import { GOING_IN_FRAME_MS, COMING_IN_MS, walkIn } from "@/scene/going-in";
import { drawInterior, roomFrame, type Interior } from "@/scene/interior";
import { svgPaths, visibleRuns } from "@/scene/svg-paths";
import type { RectOp } from "@/scene/draw-op";
import { palette } from "@/styles/tokens";

const STRIP = walkStrip();

function Paths({ ops }: { ops: readonly RectOp[] }) {
  return svgPaths(ops).map(({ color, d }) => <path key={color} d={d} fill={palette[color]} />);
}

/** How long André takes to walk into a room, after the blocks clear. */
export function walkInMs(interior: Interior): number {
  return walkIn(interior.andreAt).steps * GOING_IN_FRAME_MS;
}

/**
 * The room inside a stop's building (spec §3.6), drawn on the server as SVG in whole art pixels
 * (.interior-art in globals.css), with André standing in it. Arriving through the walk's
 * transition, he walks in from the left first (CSS, while <html data-entering> is set).
 * Decorative: the page's text says what the room shows.
 */
export function InteriorArt({ interior }: { interior: Interior }) {
  const { room, andreAt } = interior;
  const { stand } = roomFrame(room);
  const { from, steps } = walkIn(andreAt);
  const walking = {
    "--walk-from": `${from - andreAt}px`,
    "--walk-steps": steps,
    "--walk-ms": `${steps * GOING_IN_FRAME_MS}ms`,
    "--walk-delay": `${COMING_IN_MS}ms`,
    "--strip-shift": `${-STRIP.frameWidth * STRIP.frames}px`,
    "--strip-frames": STRIP.frames,
    "--strip-ms": `${STRIP.frames * GOING_IN_FRAME_MS}ms`,
  } as CSSProperties;
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${room.width} ${room.height}`}
      shapeRendering="crispEdges"
      className="interior-art"
      style={{ "--cols": room.width, "--rows": room.height } as CSSProperties}
    >
      {/* Drawn in layers (the chalk over the board over the wall): flattened, so paths by color keep them. */}
      <Paths ops={visibleRuns(drawInterior(interior), { artWidth: room.width, artHeight: room.height })} />
      <g className="inside-andre" style={walking}>
        <g className="inside-andre-standing">
          <Paths ops={standingOps(andreAt, stand)} />
        </g>
        <svg className="inside-andre-walking" x={andreAt} y={stand - STRIP.height} width={STRIP.frameWidth} height={STRIP.height} viewBox={`0 0 ${STRIP.frameWidth} ${STRIP.height}`}>
          <g className="inside-andre-strip">
            <Paths ops={STRIP.ops} />
          </g>
        </svg>
      </g>
    </svg>
  );
}
