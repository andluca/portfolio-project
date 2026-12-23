import { expect, test, type Page } from "@playwright/test";
import { ui } from "../../src/content/ui";
import { walkStops } from "../../src/domain/stops";
import { stopScroll, walkLayout } from "../../src/domain/walk";
import { placeStops } from "../../src/domain/world";
import { STOP_INTERIORS } from "../../src/scene/stops";

// Issue 010, per stop (spec §3.6): the page inside ETEC, and getting in and out of it.

const VIEWPORT = { width: 1280, height: 800 };
const layout = walkLayout(VIEWPORT.height, placeStops(walkStops).map((placed) => placed.x));
const ETEC = walkStops.findIndex((stop) => stop.id === "etec");
const etec = walkStops[ETEC];
const currentDot = (page: Page) => page.getByRole("navigation", { name: ui.en.hud.dots }).locator('[aria-current="step"]');
const etecRoom = STOP_INTERIORS.etec;

/** At ETEC on the desktop walk, through its door, until André stands in the room. */
async function goInsideFromTheWalk(page: Page) {
  await page.goto("/");
  await expect(page.locator('[data-walk="ready"]')).toBeAttached();
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), stopScroll(ETEC, layout));
  await page.getByRole("link", { name: ui.en.dialog.goInside }).click();
  await expect(page.locator("[data-andre]")).toHaveAttribute("data-x", String(etecRoom.andreAt), { timeout: 5_000 });
  await expect(page.locator("[data-andre]")).toHaveAttribute("data-andre", "standing");
}

const withPage = walkStops.filter((stop) => stop.inside);

for (const stop of withPage) {
  for (const locale of ["en", "pt"] as const) {
    const path = locale === "en" ? `/stops/${stop.id}` : `/pt/stops/${stop.id}`;
    const name = stop.org!;

    test(`the page inside ${stop.id}, ${path}, tells its story with its highlights and leads back to the walk`, async ({ page }) => {
      await page.goto(path);
      const article = page.getByRole("article", { name });

      await expect(article.getByRole("heading", { level: 1, name })).toBeVisible();
      await expect(article.getByRole("list", { name: ui[locale].inside.highlights }).getByRole("listitem")).toHaveCount(stop.inside!.highlights.length);
      for (const paragraph of stop.inside!.story) await expect(article.getByText(paragraph[locale])).toBeAttached();
      await expect(page.getByRole("link", { name: ui[locale].inside.back })).toHaveAttribute("href", `${locale === "en" ? "/" : "/pt"}#${stop.id}`);
    });
  }
}

// André, 2026-12-23: a long highlight ("Calculators") ran out of its tile into the next.
for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
  test.describe(`at ${viewport.width}px`, () => {
    test.use({ viewport });

    test("fits every highlight inside its tile, on every page, in both locales", async ({ page }) => {
      for (const stop of withPage) {
        for (const path of [`/stops/${stop.id}`, `/pt/stops/${stop.id}`]) {
          await page.goto(path);
          await page.evaluate(() => document.fonts.ready);
          const overflowing = await page.getByRole("listitem").evaluateAll((tiles) =>
            tiles.filter((tile) => tile.closest("ul[aria-label]") && tile.scrollWidth > tile.clientWidth).map((tile) => tile.textContent),
          );

          expect(overflowing, path).toEqual([]);
        }
      }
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
    // He walks in from the door and stands at his place.
    await expect(page.locator("[data-andre]")).toHaveAttribute("data-x", String(etecRoom.andreAt), { timeout: 5_000 });
    await expect(page.locator("[data-andre]")).toHaveAttribute("data-andre", "standing");
  });

  test("the arrows walk André around the room, and out the way he came in, back to ETEC on the walk", async ({ page }) => {
    await goInsideFromTheWalk(page);
    const andre = page.locator("[data-andre]");

    await page.keyboard.down("ArrowRight");
    await expect(andre).toHaveAttribute("data-andre", "walking");
    await page.keyboard.up("ArrowRight");
    await expect(andre).toHaveAttribute("data-andre", "standing");
    await page.keyboard.down("ArrowLeft");

    await expect(page).toHaveURL(/\/#etec$/, { timeout: 10_000 });
    await page.keyboard.up("ArrowLeft");
    await expect(currentDot(page)).toHaveAttribute("aria-label", /ETEC/);
  });

  test("the sheet's handle pulls the text up over the room, and back down", async ({ page }) => {
    await page.goto("/stops/etec");
    const handle = page.getByRole("button", { name: ui.en.inside.pull });
    // Where the page rests once a smooth scroll is over.
    const settled = async () => {
      const before = await page.evaluate(() => window.scrollY);
      await page.waitForTimeout(150);
      const after = await page.evaluate(() => window.scrollY);
      return before === after ? after : NaN;
    };

    // Once the sheet has been pulled up on arrival and its handle has stopped bobbing.
    await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== "running"));
    // Open, the handle sits just under the fixed header.
    const open = await page.evaluate(() => {
      const handleTop = document.querySelector(".arrive-handle")!.getBoundingClientRect().top + window.scrollY;
      return Math.round(handleTop - document.querySelector("header")!.getBoundingClientRect().height);
    });

    await handle.click();
    await expect.poll(settled).toBeCloseTo(open, -1);
    await handle.click();
    await expect.poll(settled).toBe(0);
  });

  test("the page's way back plays the transition the other way and lands at ETEC, not at the banner", async ({ page }) => {
    await goInsideFromTheWalk(page);

    // The way back stays in the app, one document: note when the stage plays him coming out.
    await page.evaluate(() => {
      new MutationObserver((records) => {
        if (records.some((record) => (record.target as Element).hasAttribute("data-doorway"))) Object.assign(window, { cameOut: true });
      }).observe(document.body, { attributes: true, attributeFilter: ["data-doorway"], subtree: true });
    });

    await page.getByRole("link", { name: ui.en.inside.back }).click();

    await expect(page).toHaveURL(/\/#etec$/);
    await expect(currentDot(page)).toHaveAttribute("aria-label", /ETEC/);
    // He comes out of the door before the card is back.
    await expect.poll(() => page.evaluate(() => "cameOut" in window)).toBe(true);
    await expect(page.locator("[data-doorway]")).not.toBeAttached({ timeout: 5_000 });
    await expect(page.getByRole("link", { name: ui.en.dialog.goInside })).toBeVisible();
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  });

  test("the browser's Back from the page returns to ETEC on the walk too", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('[data-walk="ready"]')).toBeAttached();
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), stopScroll(ETEC, layout));
    await page.getByRole("link", { name: ui.en.dialog.goInside }).click();
    await expect(page).toHaveURL(/\/stops\/etec$/);

    await page.goBack();

    await expect(page).toHaveURL(/\/#etec$/);
    await expect(currentDot(page)).toHaveAttribute("aria-label", /ETEC/);
    await expect(page.getByRole("link", { name: ui.en.dialog.goInside })).toBeVisible({ timeout: 5_000 });
  });
});

test.describe("on the path (phones)", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("a stop's way in opens its page at once", async ({ page }) => {
    await page.goto("/");

    // The path's first stop with a page is ETEC.
    await page.getByRole("link", { name: ui.en.dialog.goInside }).first().click();

    await expect(page).toHaveURL(/\/stops\/etec$/);
    await expect(page.locator("html")).not.toHaveAttribute("data-entering");
  });
});
