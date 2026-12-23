import { expect, test, type Page } from "@playwright/test";
import { ui } from "../../src/content/ui";
import { walkStops } from "../../src/domain/stops";
import { stopScroll, walkLayout } from "../../src/domain/walk";
import { placeStops } from "../../src/domain/world";

// Issue 010, per stop (spec §3.6): the page inside ETEC, and getting in and out of it.

const VIEWPORT = { width: 1280, height: 800 };
const layout = walkLayout(VIEWPORT.height, placeStops(walkStops).map((placed) => placed.x));
const ETEC = walkStops.findIndex((stop) => stop.id === "etec");
const etec = walkStops[ETEC];
const currentDot = (page: Page) => page.getByRole("navigation", { name: ui.en.hud.dots }).locator('[aria-current="step"]');

for (const locale of ["en", "pt"] as const) {
  const path = locale === "en" ? "/stops/etec" : "/pt/stops/etec";

  test.describe(`the page inside ETEC, ${path}`, () => {
    test("tells the stop's story with its highlights, and leads back to the walk", async ({ page }) => {
      await page.goto(path);
      const article = page.getByRole("article", { name: "ETEC" });

      await expect(article.getByRole("heading", { level: 1, name: "ETEC" })).toBeVisible();
      await expect(article.getByRole("list", { name: ui[locale].inside.highlights }).getByRole("listitem")).toHaveCount(etec.inside!.highlights.length);
      for (const paragraph of etec.inside!.story) await expect(article.getByText(paragraph[locale])).toBeVisible();
      await expect(page.getByRole("link", { name: ui[locale].inside.back })).toHaveAttribute("href", locale === "en" ? "/#etec" : "/pt#etec");
    });
  });
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the page inside ETEC still shows everything", async ({ page }) => {
    await page.goto("/stops/etec");

    await expect(page.getByRole("heading", { level: 1, name: "ETEC" })).toBeVisible();
    await expect(page.getByText(etec.inside!.story[0].en)).toBeVisible();
  });
});

test.describe("from the desktop walk", () => {
  test.use({ viewport: VIEWPORT });

  test("going inside plays the transition, opens the page and walks André into the room", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('[data-walk="ready"]')).toBeAttached();
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), stopScroll(ETEC, layout));
    await expect(currentDot(page)).toHaveAttribute("aria-label", /ETEC/);

    await page.getByRole("link", { name: ui.en.dialog.goInside }).click();

    // The card steps aside while the stage plays the door and the blocks, then the page opens.
    await expect(page.getByRole("link", { name: ui.en.dialog.goInside })).toBeHidden();
    await expect(page).toHaveURL(/\/stops\/etec$/);
    await expect(page.getByRole("heading", { level: 1, name: "ETEC" })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-entering", "");
    await expect(page.locator("html")).not.toHaveAttribute("data-entering", { timeout: 5_000 });
  });

  test("the page's way back lands at ETEC on the walk", async ({ page }) => {
    await page.goto("/stops/etec");

    await page.getByRole("link", { name: ui.en.inside.back }).click();

    await expect(page).toHaveURL(/\/#etec$/);
    await expect(currentDot(page)).toHaveAttribute("aria-label", /ETEC/);
  });
});

test.describe("on the path (phones)", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("a stop's way in opens its page at once", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("link", { name: ui.en.dialog.goInside }).click();

    await expect(page).toHaveURL(/\/stops\/etec$/);
    await expect(page.locator("html")).not.toHaveAttribute("data-entering");
  });
});
