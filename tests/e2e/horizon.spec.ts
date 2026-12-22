import { expect, test, type Page } from "@playwright/test";

// Issue 006. Spec §3.2 (world, parallax, avatar), §3.3 (building families).

/** Freezes the clock once the canvas has painted, so snapshots hold one frame. */
async function freeze(page: Page) {
  await page.waitForFunction(() => [...document.querySelectorAll("canvas")].every((canvas) => canvas.style.width !== ""));
  await page.evaluate(() => document.fonts.ready);
  await page.clock.pauseAt(60_000);
}

test.describe("the walk's stage (desktop)", () => {
  test.use({ viewport: { width: 1280, height: 720 } });

  test("draws the world on one canvas sized to whole device pixels, hidden from assistive tech", async ({ page }) => {
    await page.goto("/");
    const canvas = page.locator("[data-state] canvas");
    await expect(canvas).toHaveAttribute("aria-hidden", "true");

    const size = await canvas.evaluate((element: HTMLCanvasElement) => ({
      backing: element.width,
      css: element.getBoundingClientRect().width * devicePixelRatio,
    }));
    expect(size.backing).toBeGreaterThan(0);
    expect(size.css).toBeCloseTo(size.backing, 0);
  });
});

for (const screen of [
  { name: "1x", deviceScaleFactor: 1 },
  { name: "2x", deviceScaleFactor: 2 },
]) {
  test.describe(`horizon snapshot, ${screen.name}`, () => {
    test.use({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: screen.deviceScaleFactor, locale: "en-US" });

    test("matches its snapshot at the first stop", async ({ page }) => {
      await page.goto("/");
      await page.locator("[data-state]").waitFor();
      // The walk starts one viewport down (the camera has dropped): a snap point, so nothing moves.
      await page.evaluate(() => window.scrollTo({ top: innerHeight, behavior: "instant" }));
      // Once the walker is idle nothing here changes over time (the fireflies are off screen), so
      // no frozen clock is needed; freezing one makes ScrollTrigger catch up on its timers.
      // The stage starts idle too, so first see the walk arrive, then settle.
      await expect(page.locator("[data-state]")).toHaveAttribute("data-state", "arrived");
      await expect(page.locator("[data-state]")).toHaveAttribute("data-state", "idle", { timeout: 10_000 });
      await page.evaluate(() => document.fonts.ready);

      await expect(page).toHaveScreenshot(`horizon-${screen.name}.png`, { scale: "device" });
    });
  });
}

// 1920×540 at 1× and 960×270 at 2× are both 1920×540 device pixels: scale 2, a 960-column grid.
for (const screen of [
  { name: "1x", viewport: { width: 1920, height: 540 }, deviceScaleFactor: 1 },
  { name: "2x", viewport: { width: 960, height: 270 }, deviceScaleFactor: 2 },
]) {
  test.describe(`building catalog, ${screen.name}`, () => {
    test.use({ viewport: screen.viewport, deviceScaleFactor: screen.deviceScaleFactor });

    test("is kept out of search engines and matches its snapshot", async ({ page }) => {
      await page.clock.install({ time: 0 });
      await page.goto("/engine-test/buildings");
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
      await freeze(page);

      await expect(page).toHaveScreenshot(`buildings-${screen.name}.png`, { scale: "device" });
    });
  });
}
