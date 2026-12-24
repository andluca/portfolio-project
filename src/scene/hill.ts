/**
 * The banner's grassy hill, where André sits with his laptop (spec §3.1). It stands at 80% of the
 * opening view (issue 010: on the right); the walker's feet follow its surface down to the ground.
 */
const HILL_AT = 0.8;
export const HILL_ROWS = 16;
export const HILL_HALF_WIDTH = 40;
/** The hill stays this far inside either edge, so it never falls off a phone screen. */
const HILL_EDGE_MARGIN = HILL_HALF_WIDTH + 2;

/** The hill's world x, set by the width of the opening (banner) view. */
export function hillX(artWidth: number): number {
  return Math.max(HILL_EDGE_MARGIN, Math.min(Math.round(artWidth * HILL_AT), artWidth - HILL_EDGE_MARGIN));
}

/** The hill's height at a world x (it moves with the ground): 0 off the hill. */
export function hillHeightAt(worldX: number, artWidth: number): number {
  const dx = worldX - hillX(artWidth);
  if (dx < -HILL_HALF_WIDTH || dx >= HILL_HALF_WIDTH) return 0;
  return Math.max(0, Math.round(HILL_ROWS * Math.sin(((dx + HILL_HALF_WIDTH) / (2 * HILL_HALF_WIDTH)) * Math.PI)));
}
