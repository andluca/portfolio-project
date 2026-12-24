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

/** At a stop on the desktop walk (ETEC unless told), through its door, until André stands in the room. */
async function goInsideFromTheWalk(page: Page, id = "etec") {
  const stop = walkStops.findIndex((each) => each.id === id);
  await page.goto("/");
  await expect(page.locator('[data-walk="ready"]')).toBeAttached();
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), stopScroll(stop, layout));
  await page.getByRole("link", { name: ui.en.dialog.goInside }).click();
  await expect(page.locator("[data-andre]")).toHaveAttribute("data-x", String(STOP_INTERIORS[id].andreAt), { timeout: 5_000 });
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

// Unicamp's text is twice ETEC's, and its card grew down over the building. On a short window, like André's:
test.describe("on a short window", () => {
  test.use({ viewport: { width: 1507, height: 700 } });

  test("keeps every stop's card above its building, in both locales", async ({ page }) => {
    const short = walkLayout(700, placeStops(walkStops).map((placed) => placed.x));
    for (const path of ["/", "/pt"]) {
      await page.goto(path);
      await expect(page.locator('[data-walk="ready"]')).toBeAttached();
      for (const { id, org } of withPage) {
        const stop = walkStops.findIndex((each) => each.id === id);
        await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), stopScroll(stop, short));
        const card = page.locator(`section[aria-labelledby="stop-${id}"]`);
        await expect(card.getByRole("heading", { name: org })).toBeVisible();
        const box = (await card.boundingBox())!;

        // Buildings stand on a ground line 54 of the 270+ art rows up, and rise about 60 rows from it.
        const artPixel = Math.floor(700 / 270);
        expect(box.y + box.height, `${id} at ${path}`).toBeLessThanOrEqual(700 - (54 + 60) * artPixel);
      }
    }
  });
});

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

  // Every stop with a page follows one pattern in and out (André, 2026-12-23).
  for (const { id, org } of walkStops.filter((stop) => stop.inside)) {
    const stop = walkStops.findIndex((each) => each.id === id);
    const dotAt = new RegExp(`^${org}`);

    test(`going inside ${id} plays the transition, opens the page and walks André into the room`, async ({ page }) => {
      await page.goto("/");
      await expect(page.locator('[data-walk="ready"]')).toBeAttached();
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), stopScroll(stop, layout));
      await expect(currentDot(page)).toHaveAttribute("aria-label", dotAt);

      await page.getByRole("link", { name: ui.en.dialog.goInside }).click();

      // The card steps aside while the stage plays the door and the blocks, then the page opens.
      await expect(page.getByRole("link", { name: ui.en.dialog.goInside })).toBeHidden();
      await expect(page).toHaveURL(new RegExp(`/stops/${id}$`));
      await expect(page.getByRole("heading", { level: 1, name: org })).toBeVisible();
      // He walks in from the door and stands at his place.
      await expect(page.locator("[data-andre]")).toHaveAttribute("data-x", String(STOP_INTERIORS[id].andreAt), { timeout: 5_000 });
      await expect(page.locator("[data-andre]")).toHaveAttribute("data-andre", "standing");
    });

    test(`${id}'s way back plays the transition the other way and lands at ${id}, not at the banner`, async ({ page }) => {
      await goInsideFromTheWalk(page, id);
      // The way back stays in the app, one document: note when the stage plays him coming out.
      await page.evaluate(() => {
        new MutationObserver((records) => {
          if (records.some((record) => (record.target as Element).hasAttribute("data-doorway"))) Object.assign(window, { cameOut: true });
        }).observe(document.body, { attributes: true, attributeFilter: ["data-doorway"], subtree: true });
      });

      await page.getByRole("link", { name: ui.en.inside.back }).click();

      await expect(page).toHaveURL(new RegExp(`/#${id}$`));
      await expect(currentDot(page)).toHaveAttribute("aria-label", dotAt);
      // He comes out of the door before the card is back.
      await expect.poll(() => page.evaluate(() => "cameOut" in window)).toBe(true);
      await expect(page.locator("[data-doorway]")).not.toBeAttached({ timeout: 5_000 });
      await expect(page.getByRole("link", { name: ui.en.dialog.goInside })).toBeVisible();
      await expect(currentDot(page)).toHaveAttribute("aria-label", dotAt);
    });

    // André, 2026-12-23: the second time into the TCC, the page stayed under the blocks.
    test(`going into ${id} a second time shows its page clear, and it can be left again`, async ({ page }) => {
      await goInsideFromTheWalk(page, id);
      await page.getByRole("link", { name: ui.en.inside.back }).click();
      await expect(page.locator("[data-doorway]")).not.toBeAttached({ timeout: 5_000 });

      await page.getByRole("link", { name: ui.en.dialog.goInside }).click();
      await expect(page).toHaveURL(new RegExp(`/stops/${id}$`));
      await expect(page.locator("[data-andre]")).toHaveAttribute("data-andre", "standing", { timeout: 5_000 });
      await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== "running"));

      // No blocks left over the page: its only canvases are the transitions' (the room is SVG).
      await expect(page.locator("canvas:visible")).toHaveCount(0);
      await page.getByRole("link", { name: ui.en.inside.back }).click();
      await expect(page).toHaveURL(new RegExp(`/#${id}$`));
    });

    test(`the browser's Back from ${id}'s page returns to ${id} on the walk too`, async ({ page }) => {
      await goInsideFromTheWalk(page, id);

      await page.goBack();

      await expect(page).toHaveURL(new RegExp(`/#${id}$`));
      await expect(currentDot(page)).toHaveAttribute("aria-label", dotAt);
      await expect(page.getByRole("link", { name: ui.en.dialog.goInside })).toBeVisible({ timeout: 5_000 });
    });
  }

  // André, 2026-12-23: walking out of the TCC with ← held landed him at the start of the walk. The
  // keyboard repeats a held key, and the walk took every repeat for a step back. At every stop:
  for (const { id, org } of walkStops.filter((stop) => stop.inside)) {
    test(`the arrows walk André around ${id}'s room, and out the way he came in, back to ${id} on the walk`, async ({ page }) => {
      await goInsideFromTheWalk(page, id);
      const andre = page.locator("[data-andre]");

      await page.keyboard.down("ArrowRight");
      await expect(andre).toHaveAttribute("data-andre", "walking");
      await page.keyboard.up("ArrowRight");
      await expect(andre).toHaveAttribute("data-andre", "standing");
      await page.keyboard.down("ArrowLeft");

      await expect(page).toHaveURL(new RegExp(`/#${id}$`), { timeout: 10_000 });
      // Still held, the key keeps repeating on the walk: it doesn't walk him away.
      for (let repeat = 0; repeat < 6; repeat++) {
        await page.evaluate(() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", repeat: true, bubbles: true })));
      }
      await page.keyboard.up("ArrowLeft");
      await page.waitForTimeout(500);
      await expect(currentDot(page)).toHaveAttribute("aria-label", new RegExp(`^${org}`));
    });
  }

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
