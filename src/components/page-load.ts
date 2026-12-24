/** How long the art may take before the page shows its slow-load walker (André, issue 010). */
export const SLOW_LOAD_MS = 1000;

/**
 * The page's load state, on <html data-load> (spec §2.4): unset while the art is on its way,
 * "slow" once it has taken longer than SLOW_LOAD_MS (CSS then shows each canvas's walker, see
 * CanvasLoader), "art" for good once a canvas has painted. This script runs first in <body>, before
 * the app's scripts: it counts from when navigation began, and leaves a page whose art came first.
 */
export const SLOW_LOAD_SCRIPT = `(function(){var d=document.documentElement;setTimeout(function(){if(!d.dataset.load)d.dataset.load="slow";},Math.max(0,${SLOW_LOAD_MS}-performance.now()));})();`;

/** A canvas has painted: the slow-load walker steps aside for the world. */
export function markArtShown(root: HTMLElement): void {
  root.dataset.load = "art";
}
