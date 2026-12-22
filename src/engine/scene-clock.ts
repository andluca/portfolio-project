/**
 * The one clock the scene runs on: the wall clock. The walk store times how long the walker has been
 * still with it, and the scene animates the cities' life with it (issue 010), so both must agree.
 * Being the wall clock, every canvas on the page shows the same moment, and a test can pin it.
 */
export function sceneNow(): number {
  return Date.now();
}
