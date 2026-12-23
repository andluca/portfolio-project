import { expect, test, type Locator, type Page } from "@playwright/test";
import { profile } from "../../src/content/profile";
import { ui } from "../../src/content/ui";
import { stopView } from "../../src/domain/stop-view";
import { walkStops } from "../../src/domain/stops";
import { holdStill, installClock } from "./clock";

// Issue 009. Spec §3.5 (fallbacks) and the phase 8 gate: reduced motion, 390px and no JS, and
// every stop reachable by keyboard with visible focus.

const t = ui.en;
const views = walkStops.map((stop) => stopView(stop, "en"));
const stage = (page: Page) => page.getByRole("region", { name: t.hud.region });
/** The HUD's counter; at Next the email's copy button has a status region of its own. */
const counter = (page: Page) => stage(page).getByRole("status").filter({ hasText: /\d+ \/ \d+/ });
const pathStops = (page: Page) => page.locator("#horizon").getByRole("list", { name: t.stops.title }).locator(":scope > li");
/** The canvases on screen have been sized and painted; ones further down wake up as they near it. */
const canvasesPainted = (page: Page) =>
  page.waitForFunction(() =>
    [...document.querySelectorAll("canvas")]
      .filter((canvas) => {
        const box = canvas.parentElement!.getBoundingClientRect();
        return box.bottom > 0 && box.top < window.innerHeight;
      })
      .every((canvas) => canvas.style.width !== ""),
  );

/** Whether the focused element draws a focus indicator. */
const hasFocusRing = (locator: Locator) =>
  locator.evaluate((element) => {
    const style = getComputedStyle(element);
    return style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0;
  });

/** Each stop of the path holds its heading under its world. */
async function expectPathStops(page: Page) {
  await expect(pathStops(page)).toHaveCount(views.length);
  for (const [index, view] of views.entries()) {
    const item = pathStops(page).nth(index);
    await expect(item.getByRole("heading", { level: 3 })).toHaveText(view.name);
    await expect(item.locator("canvas")).toHaveAttribute("aria-hidden", "true");
  }
}

test.describe("with reduced motion, on desktop", () => {
  test.use({ viewport: { width: 1280, height: 720 }, reducedMotion: "reduce", locale: "en-US" });

  test("has no pinned walk: the banner, then the vertical path", async ({ page }) => {
    await page.goto("/");

    await expect(stage(page)).toHaveCount(0);
    await expectPathStops(page);
    await page.getByRole("link", { name: t.banner.walk }).click();
    await expect(pathStops(page).first().getByRole("heading", { level: 3 })).toBeInViewport();
  });

  test("holds the art still", async ({ page }) => {
    await page.goto("/");
    await canvasesPainted(page);
    const banner = page.locator("canvas").first();
    const before = await banner.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());

    // With motion, the scene moves on every 100 ms (clouds, birds, the cities).
    await page.waitForTimeout(1_200);

    expect(await banner.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())).toBe(before);
  });
});

test.describe("on a phone (390px)", () => {
  test.use({ viewport: { width: 390, height: 844 }, locale: "en-US" });

  test("walks the horizon as a vertical path: one screen-tall section per stop, its world above its text", async ({ page }) => {
    await page.goto("/");

    await expect(stage(page)).toHaveCount(0);
    await expectPathStops(page);
    for (let index = 0; index < views.length; index++) {
      const item = pathStops(page).nth(index);
      const section = await item.boundingBox();
      const world = await item.locator("canvas").locator("..").boundingBox();
      const heading = await item.getByRole("heading", { level: 3 }).boundingBox();
      expect(section!.height).toBeGreaterThanOrEqual(844 - 1);
      expect(world!.y + world!.height).toBeLessThanOrEqual(heading!.y);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  test("lets the banner scroll away, with nothing pinned", async ({ page }) => {
    await page.goto("/");

    await page.evaluate(() => window.scrollTo({ top: window.innerHeight * 1.5, behavior: "instant" }));

    await expect(page.getByRole("heading", { level: 1 })).not.toBeInViewport();
  });

  test.describe("snapshot", () => {
    test.use({ deviceScaleFactor: 2 });

    test("the path's first stop matches its snapshot", async ({ page }) => {
      // The same phone layout with the art held still: a canvas that starts off screen is paused until
      // its observer sees it, and Firefox and WebKit may report that late while the clock is frozen.
      await page.emulateMedia({ reducedMotion: "reduce" });
      await installClock(page);
      await page.goto("/");
      await pathStops(page).first().evaluate((item) => item.scrollIntoView({ behavior: "instant" }));
      await canvasesPainted(page);
      await page.evaluate(() => document.fonts.ready);
      await holdStill(page);

      await expect(page).toHaveScreenshot("path-first-stop-2x.png", { scale: "device" });
    });
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 1280, height: 720 }, locale: "en-US" });

  test("serves the banner, every stop and the contact as HTML", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1, name: profile.name })).toBeVisible();
    await expect(page.getByRole("link", { name: t.banner.walk })).toHaveAttribute("href", "#horizon");
    await expectPathStops(page);
    for (const [index, view] of views.entries()) {
      await expect(pathStops(page).nth(index).getByText(view.summary, { exact: true }).first()).toBeAttached();
    }
    await expect(page.locator("footer#contact").getByText(profile.email)).toBeAttached();
  });
});

test.describe("by keyboard", () => {
  test.describe("on desktop", () => {
    test.use({ viewport: { width: 1280, height: 720 }, locale: "en-US" });

    test("reaches every stop from the dots, each with a visible focus ring", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator('[data-walk="ready"]')).toBeAttached();
      await page.getByRole("link", { name: t.banner.walk }).click();
      await expect(counter(page)).toHaveText(`STOP 01 / ${String(views.length).padStart(2, "0")}`);
      const dots = page.getByRole("navigation", { name: t.hud.dots }).getByRole("button");

      // From the stage: the dialog's controls (its toggle, and the way inside a stop with a page), then the dots in walk order.
      const dialogControls = await page.locator(`section[aria-labelledby="stop-${views[0].id}"]`).locator("a, button").count();
      for (let press = 0; press <= dialogControls; press++) await page.keyboard.press("Tab");
      for (let stop = 0; stop < views.length; stop++) {
        await expect(dots.nth(stop)).toBeFocused();
        expect(await hasFocusRing(dots.nth(stop))).toBe(true);
        await page.keyboard.press("Enter");
        await expect(counter(page)).toHaveText(`STOP ${String(stop + 1).padStart(2, "0")} / ${String(views.length).padStart(2, "0")}`);
        await page.keyboard.press("Tab");
      }
    });
  });

  test.describe("on a phone (390px)", () => {
    test.use({ viewport: { width: 390, height: 844 }, locale: "en-US" });

    test("shows a focus ring on every Tab stop", async ({ page }) => {
      await page.goto("/");
      const seen: string[] = [];

      for (let press = 0; press < 20; press++) {
        await page.keyboard.press("Tab");
        const focused = page.locator(":focus");
        if ((await focused.count()) === 0) break;
        const name = await focused.evaluate((element) => element.outerHTML.slice(0, 80));
        if (seen.includes(name)) break;
        seen.push(name);
        expect(await hasFocusRing(focused), name).toBe(true);
      }
      expect(seen.length).toBeGreaterThan(2);
    });
  });
});
