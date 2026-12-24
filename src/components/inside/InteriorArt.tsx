import type { CSSProperties } from "react";
import { GOING_IN_FRAME_MS, walkIn } from "@/scene/going-in";
import { drawInterior, roomFrame, type Interior } from "@/scene/interior";
import { visibleRuns } from "@/scene/svg-paths";
import { Paths } from "../Paths";
import { RoomAndre } from "./RoomAndre";

/** How long André takes to walk into a room, after the blocks clear. */
export function walkInMs(interior: Interior): number {
  return walkIn(interior.andreAt).steps * GOING_IN_FRAME_MS;
}

/**
 * The room inside a stop's building (spec §3.6), drawn on the server as SVG in whole art pixels
 * (.interior-art in globals.css), with André in it (RoomAndre: he walks in, and the arrows walk
 * him around). Decorative: the page's text says what the room shows.
 */
export function InteriorArt({ interior }: { interior: Interior }) {
  const { room, andreAt } = interior;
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
      <RoomAndre andreAt={andreAt} stand={roomFrame(room).stand} roomWidth={room.width} />
    </svg>
  );
}
