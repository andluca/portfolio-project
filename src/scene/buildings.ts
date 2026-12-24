import type { Stop } from "@/content/schema";
import type { PlacedStop } from "@/domain/world";
import type { DrawOp } from "./draw-op";
import type { Layer, LayerFrame } from "./layer";
import { STOP_ART } from "./stops";

/**
 * What the scene needs to draw a stop: which stop, where it stands and in which city. Plain data,
 * so server components can hand it to the canvas without shipping the stop content to the browser.
 */
export type Building = { id: string; x: number; place: Stop["place"] };

/** The buildings for placed stops. */
export function buildingsFrom(placed: readonly PlacedStop[]): Building[] {
  return placed.map(({ stop, x }) => ({ id: stop.id, x, place: stop.place }));
}

/** One stop's building (spec §3.3): lit once the walker has reached it, its door opening while he goes in. */
export function drawStop({ id, x }: Pick<Building, "id" | "x">, { left, horizon }: Pick<LayerFrame, "left" | "horizon">, { isLit, door = 0 }: { isLit: boolean; door?: number }): DrawOp[] {
  return STOP_ART[id].ops({ isLit, door }).map((op) => ({ ...op, x: op.x + x - left, y: op.y + horizon }));
}

/** The layer of every stop's building, lit behind the walker and dark ahead of it. */
export function buildingsLayer(buildings: readonly Building[]): Layer {
  return {
    name: "buildings",
    factor: 1,
    draw(frame) {
      return buildings.flatMap((building) => {
        const screenX = building.x - frame.left;
        // Off either edge, none of it shows: skipped.
        const { left, right } = STOP_ART[building.id].reach;
        if (screenX + right < 0 || screenX - left >= frame.artWidth) return [];
        const door = frame.doorway?.x === building.x ? frame.doorway.frame.door : 0;
        return drawStop(building, frame, { isLit: frame.walker !== undefined && frame.walker.x >= building.x, door });
      });
    },
  };
}
