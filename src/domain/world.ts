import type { Place, Stop } from "@/content/schema";

/**
 * World x of the first stop: past the banner's opening view, so the banner shows only its own
 * scene, up to 688 columns (3440×1440), and a road away from the hometown (issue 010).
 */
export const FIRST_STOP_X = 1060;
/** Art pixels between neighboring stops: room for the widest building and some ground. */
export const STOP_SPACING = 150;
/** Extra ground where the walk moves to another place: the road between cities (issue 010). */
export const ROAD_GAP = 400;
/** The exceptions to the even spacing, two that stand apart (André, issue 010): extra ground after Unicamp, and before the projects' neighborhood. */
const UNICAMP_GROUND = 170;
const NEIGHBORHOOD_GROUND = 190;
/**
 * How far the walker goes from the banner hill to the first stop, in art pixels. The hill stands at
 * 80% of the opening view (scene/banner-props), 384 columns in on a 480-column screen; wider screens
 * walk a little less, at the same scroll.
 */
export const INTRO_WALK = FIRST_STOP_X - 384;

/** A stop and where it stands along the ground line. */
export type PlacedStop = { stop: Stop; x: number };

/** Places stops along the ground line in the order given (walk order): evenly spaced, with a road between places. */
export function placeStops(stops: readonly Stop[]): PlacedStop[] {
  let x = FIRST_STOP_X;
  return stops.map((stop, i) => {
    if (i > 0) {
      const before = stops[i - 1];
      const extra = before.id === "unicamp" ? UNICAMP_GROUND : stop.id === "projects" ? NEIGHBORHOOD_GROUND : 0;
      x += STOP_SPACING + (stop.place !== before.place ? ROAD_GAP : extra);
    }
    return { stop, x };
  });
}

/** The stretch of the walk a place covers: from its first stop's x to its last's. */
export type PlaceSpan = { place: Place; from: number; to: number };

/** Each run of points (stops or their buildings) in one place, in walk order. */
export function placeSpans(points: readonly { place: Place; x: number }[]): PlaceSpan[] {
  const spans: PlaceSpan[] = [];
  for (const { place, x } of points) {
    const last = spans.at(-1);
    if (last?.place === place) last.to = x;
    else spans.push({ place, from: x, to: x });
  }
  return spans;
}
