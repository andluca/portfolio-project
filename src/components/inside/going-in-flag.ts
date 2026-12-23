/**
 * Set by the walk just before it goes to a stop's page (spec §3.6), and taken by that page once:
 * so only a page reached through the transition plays its arrival, and a reload or a shared link
 * shows the page at once. Storage may be unavailable (private modes): then there's no arrival.
 */
const KEY = "going-in";

export function markGoingIn(): void {
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {}
}

export function takeGoingIn(): boolean {
  try {
    const isGoingIn = sessionStorage.getItem(KEY) !== null;
    sessionStorage.removeItem(KEY);
    return isGoingIn;
  } catch {
    return false;
  }
}
