import type { Stop } from "@/content/schema";

/**
 * World x of the first stop: past the banner's opening view, so the banner shows only its own
 * scene, up to 688 columns (3440×1440). Tunable in the design pass.
 */
export const FIRST_STOP_X = 760;
/** Art pixels between neighboring stops: room for the widest building and some ground. */
export const STOP_SPACING = 150;

/** A stop and where it stands along the ground line. */
export type PlacedStop = { stop: Stop; x: number };

/** Places stops along the ground line in the order given (walk order), evenly spaced. */
export function placeStops(stops: readonly Stop[]): PlacedStop[] {
  return stops.map((stop, i) => ({ stop, x: FIRST_STOP_X + i * STOP_SPACING }));
}
