import { expect, test } from "@playwright/test";

// Issue 010, slow load (spec §2.4): when the art takes more than a second, André walks in place
// where the world will appear; once a canvas paints, he steps aside for the world.

const APP_SCRIPTS = "**/_next/static/chunks/**/*.js";

test("shows André walking in place while the art is slow, and the world once it arrives", async ({ page }) => {
  let release = () => {};
  const scriptsMayLoad = new Promise<void>((resolve) => (release = resolve));
  await page.route(APP_SCRIPTS, async (route) => {
    await scriptsMayLoad;
    await route.continue();
  });
  // The app's scripts are held, so the load event waits: the HTML is enough.
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const walker = page.locator(".canvas-loader").first();

  await expect(walker).toBeVisible();
  release();

  await expect(page.locator("html")).toHaveAttribute("data-load", "art");
  await expect(page.locator(".canvas-loader:visible")).toHaveCount(0);
});

test("shows no walker when the art comes within a second", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-load", "art");

  await page.waitForTimeout(1_100);

  await expect(page.locator(".canvas-loader:visible")).toHaveCount(0);
});
