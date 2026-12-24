import { expect, test, type Page } from "@playwright/test";
import { pixelLayout } from "../../src/domain/pixel-scale";
import { stopScroll, walkLayout } from "../../src/domain/walk";
import { stopLabel, walkStops } from "../../src/domain/stops";
import { placeStops } from "../../src/domain/world";

// Issue 007. Spec §3.1 (the camera drop) and §3.2 (desktop walk, other controls).

const VIEWPORT = { width: 1280, height: 800 };
const layout = walkLayout(VIEWPORT.height, placeStops(walkStops).map((placed) => placed.x));
const at = (stop: number) => stopScroll(stop, layout);
const lastStop = walkStops.length - 1;
const dot = (page: Page, stop: number) => page.getByRole("navigation", { name: "Stops" }).getByRole("button").nth(stop);
const currentDot = (page: Page) => page.getByRole("navigation", { name: "Stops" }).locator('[aria-current="step"]');
const stage = (page: Page) => page.locator("[data-state]");

async function openWalk(page: Page) {
  await page.goto("/");
  await expect(page.locator('[data-walk="ready"]')).toBeAttached();
}

/** Scrolls instantly and settles; the snap has nothing to do on a stop. */
async function scrollToStop(page: Page, stop: number) {
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), at(stop));
  await expect(currentDot(page)).toHaveAccessibleName(dotName(stop));
}

const dotName = (stop: number) => stopLabel(walkStops[stop], "en");

test.describe("the desktop walk", () => {
  test.use({ viewport: VIEWPORT });

  test("pins the stage through the walk and releases it into the footer without a jump", async ({ page }) => {
    await openWalk(page);
    const lastY = at(lastStop);

    const tops = await page.evaluate(
      (positions) =>
        positions.map((y) => {
          window.scrollTo({ top: y, behavior: "instant" });
          return Math.round(document.querySelector("[data-state]")!.getBoundingClientRect().top);
        }),
      [0, 400, lastY - 10, lastY, lastY + 10, lastY + 100],
    );

    expect(tops).toEqual([0, 0, 0, 0, -10, -100]);
  });

  test("keeps scroll and the timeline dots in step", async ({ page }) => {
    await openWalk(page);

    for (const stop of [0, 3, 7]) await scrollToStop(page, stop);
  });

  test("snaps a scroll released between stops onto one", async ({ page }) => {
    await openWalk(page);
    await page.mouse.move(640, 400);

    // ScrollTrigger doesn't snap for its first half second after loading, so retry the release.
    await expect(async () => {
      await scrollToStop(page, 2);
      await page.mouse.wheel(0, (stopScroll(3, layout) - stopScroll(2, layout)) * 0.7);
      await expect.poll(() => page.evaluate(() => Math.round(scrollY)), { timeout: 3000 }).toBe(at(3));
    }).toPass({ timeout: 10_000 });
    await expect(currentDot(page)).toHaveAccessibleName(dotName(3));
  });

  test("moves one stop with → and ←, and with D and A", async ({ page }) => {
    await openWalk(page);
    await scrollToStop(page, 1);

    await page.keyboard.press("ArrowRight");
    await expect(currentDot(page)).toHaveAccessibleName(dotName(2));
    await expect(stage(page)).toHaveAttribute("data-state", "arrived");
    await page.keyboard.press("d");
    await expect(currentDot(page)).toHaveAccessibleName(dotName(3));
    await page.keyboard.press("a");
    await expect(currentDot(page)).toHaveAccessibleName(dotName(2));
    await page.keyboard.press("ArrowLeft");
    await expect(currentDot(page)).toHaveAccessibleName(dotName(1));
    await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBe(at(1));
  });

  test("jumps to a dot's stop quickly, however far, scrolling the page there too", async ({ page }) => {
    await openWalk(page);
    await scrollToStop(page, 0);

    await dot(page, 9).click();

    await expect(currentDot(page)).toHaveAccessibleName(dotName(9), { timeout: 1500 });
    await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBe(at(9));
  });

  test("keeps every key press: three quick → walk three stops", async ({ page }) => {
    await openWalk(page);
    await scrollToStop(page, 1);

    for (let press = 0; press < 3; press++) await page.keyboard.press("ArrowRight");

    await expect(currentDot(page)).toHaveAccessibleName(dotName(4), { timeout: 6000 });
    await expect(stage(page)).toHaveAttribute("data-state", "arrived");
  });

  test("ignores ← on the banner", async ({ page }) => {
    await openWalk(page);

    await page.keyboard.press("ArrowLeft");
    await page.waitForTimeout(400);

    expect(await page.evaluate(() => scrollY)).toBe(0);
  });

  test("keeps its stop through a resize", async ({ page }) => {
    await openWalk(page);
    await scrollToStop(page, 3);

    await page.setViewportSize({ width: VIEWPORT.width, height: 700 });

    const resized = walkLayout(700, placeStops(walkStops).map((placed) => placed.x));
    await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBe(stopScroll(3, resized));
    await expect(currentDot(page)).toHaveAccessibleName(dotName(3));
  });

  test("walks to a clicked building at walking speed, through the stops in between", async ({ page }) => {
    // Three stops in Campinas, so the clicked building is on screen (no road between them).
    const from = walkStops.findIndex((stop) => stop.id === "symtropy");
    const [start, , target] = placeStops(walkStops).slice(from, from + 3);
    await openWalk(page);
    await scrollToStop(page, from);
    // Record every stop the dots pass through.
    await page.evaluate(() => {
      const seen: string[] = [];
      (window as unknown as { seen: string[] }).seen = seen;
      new MutationObserver(() => {
        const current = document.querySelector('[aria-current="step"]')?.getAttribute("aria-label");
        if (current && seen.at(-1) !== current) seen.push(current);
      }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
    });

    // The walker stands at the left third; the target building is its distance in art pixels to the right.
    // The art grid depends on the device pixel ratio (WebKit's profile is 2×), as in the engine.
    const dpr = await page.evaluate(() => devicePixelRatio);
    const { artWidth } = pixelLayout({ cssWidth: VIEWPORT.width, cssHeight: VIEWPORT.height, dpr });
    const box = (await page.locator("[data-state] canvas").boundingBox())!;
    const column = Math.floor(artWidth / 3) + (target.x - start.x);
    await page.mouse.click(box.x + ((column + 0.5) * box.width) / artWidth, box.y + box.height - 100);

    await expect(currentDot(page)).toHaveAccessibleName(dotName(from + 2), { timeout: 6000 });
    expect(await page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toEqual([dotName(from + 1), dotName(from + 2)]);
  });

  test("starts the walk from the banner's button, and scrolling back up returns the banner", async ({ page }) => {
    await openWalk(page);

    await expect(currentDot(page)).toHaveCount(0);
    await page.getByRole("link", { name: "Walk my horizon" }).click();
    await expect(currentDot(page)).toHaveAccessibleName(dotName(0));
    await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBe(at(0));
    // Focus moves with the visitor, onto the walk: the next Tab reaches the stop's dialog (at ETEC,
    // the way into its building, which takes the place of "more").
    await expect(page.getByRole("region", { name: "The walk" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Go inside" })).toBeFocused();

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
    await expect(currentDot(page)).toHaveCount(0);
  });
});

test.describe("a window crossing 1024px", () => {
  test.use({ viewport: VIEWPORT });

  test("changes from the walk to the path and back, each working", async ({ page }) => {
    await openWalk(page);
    await scrollToStop(page, 3);

    await page.setViewportSize({ width: 900, height: VIEWPORT.height });
    await expect(page.locator("#horizon canvas")).toHaveCount(walkStops.length);
    await expect(page.getByRole("region", { name: "The walk" })).toHaveCount(0);

    await page.setViewportSize(VIEWPORT);
    await expect(page.locator('[data-walk="ready"]')).toBeAttached();
    await expect(page.locator("canvas")).toHaveCount(1);
    await scrollToStop(page, 5);
    await page.keyboard.press("ArrowRight");
    await expect(currentDot(page)).toHaveAccessibleName(dotName(6));
  });
});
