import type { Locale } from "@/content/locales";
import { stopView } from "@/domain/stop-view";
import { stopLabel, walkStops } from "@/domain/stops";
import { placeStops } from "@/domain/world";
import { buildingsFrom } from "@/scene/buildings";
import type { WalkStop } from "./Walk";

/**
 * Every stop's building, worked out on the server. Only server components import this, so the
 * canvases get plain data and the stop content stays out of the browser bundle.
 */
export const walkBuildings = buildingsFrom(placeStops(walkStops));

/** The walk's stops for a locale: each building with its dot's name and its dialog's text. */
export function walkStopsFor(locale: Locale): WalkStop[] {
  return walkBuildings.map((building, i) => ({ ...building, label: stopLabel(walkStops[i], locale), view: stopView(walkStops[i], locale) }));
}
