/**
 * Set just before crossing a building's door through its transition (spec §3.6), and read by the
 * page on the other side: the page inside plays its arrival ("in"), the walk plays him coming out
 * ("out"). It's a moment, not a switch: it counts only for a few seconds, so a reload or a shared
 * link later shows the page at once, and reading it twice (React's strict mode runs effects twice)
 * still finds it. Storage may be unavailable (private modes): then there's no transition on arrival.
 */
export type Way = "in" | "out";

/** Long enough for the next page to load and read it. */
const FRESH_MS = 3_000;
const key = (way: Way) => `doorway-${way}`;

export function markDoorway(way: Way): void {
  try {
    sessionStorage.setItem(key(way), String(Date.now()));
  } catch {}
}

/** Whether he has just crossed the door this way. */
export function crossedDoorway(way: Way): boolean {
  try {
    const at = Number(sessionStorage.getItem(key(way)));
    return at > 0 && Date.now() - at < FRESH_MS;
  } catch {
    return false;
  }
}
