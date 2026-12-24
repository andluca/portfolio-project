import type { Page } from "@playwright/test";

/**
 * The horizon is alive (issue 010): kids, walkers, the train and the cars move every life step. A
 * snapshot pins time so the city is photographed at the same moment every run, at noon, so the
 * sky is day once it follows the clock (spec §3.7).
 */
const NOON = new Date("2026-12-22T12:00:00").getTime();
/**
 * The scene runs on the wall clock. Pausing 50 ms past a whole step and running 200 ms of frames
 * leaves the last frame mid-step whatever the frame timing, so every run paints the same step.
 */
const PHOTO_AT = NOON + 60_050;
const SETTLE_MS = 200;

/** Install before loading the page; time runs as usual until `holdStill`. */
export async function installClock(page: Page): Promise<void> {
  await page.clock.install({ time: NOON });
}

/** Freezes time at a fixed moment and lets the canvases paint it. */
export async function holdStill(page: Page): Promise<void> {
  await page.clock.pauseAt(PHOTO_AT);
  await page.clock.runFor(SETTLE_MS);
}
