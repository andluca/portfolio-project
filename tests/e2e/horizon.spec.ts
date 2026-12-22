import { expect, test, type Page } from "@playwright/test";
import { ui } from "../../src/content/ui";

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
    // The stage, not the fallback path that the server renders first (it has a canvas per stop).
    const canvas = page.getByRole("region", { name: ui.en.hud.region }).locator("canvas");
    await expect(canvas).toHaveAttribute("aria-hidden", "true");

    const size = await canvas.evaluate((element: HTMLCanvasElement) => ({
      backing: element.width,
      css: element.getBoundingClientRect().width * devicePixelRatio,
    }));
    expect(size.backing).toBeGreaterThan(0);
    expect(size.css).toBeCloseTo(size.backing, 0);
  });
});

// The walk at each stop is snapshotted in dialog.spec.ts (every stop, 1× and 2×).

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
