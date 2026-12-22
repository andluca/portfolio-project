import { walkStops } from "@/domain/stops";
import { placeStops } from "@/domain/world";
import { buildingsFrom } from "@/scene/buildings";

/**
 * Every stop's building, worked out on the server. Only server components import this, so the
 * canvases get plain building data and the stop content stays out of the browser bundle.
 */
export const walkBuildings = buildingsFrom(placeStops(walkStops));
