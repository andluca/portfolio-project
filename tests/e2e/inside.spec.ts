import { expect, test, type Page } from "@playwright/test";
import { ui } from "../../src/content/ui";
import { walkStops } from "../../src/domain/stops";
import { stopScroll, walkLayout } from "../../src/domain/walk";
import { placeStops } from "../../src/domain/world";
import { drawWith } from "../../src/scene/places/kit";
import { STOP_ART } from "../../src/scene/stops";

// Spec §3.6: what every building shares, getting in, the page inside, getting out. One building
// stands for all of them (André, 2026-12-24): a new one brings art and copy, not tests. It isn't the
// walk's first stop, where landing back at the start of the walk would look right.
const STOP = walkStops.find((stop) => stop.id === "tcc")!;
const NAME = STOP.org!;
const VIEWPORT = { width: 1280, height: 800 };

const currentDot = (page: Page) => page.getByRole("navigation", { name: ui.en.hud.dots }).locator('[aria-current="step"]');
const goInside = (page: Page) => page.getByRole("link", { name: ui.en.dialog.goInside });
const andre = (page: Page) => page.locator("[data-andre]");

/** The desktop walk, opened at a stop. */
async function openWalkAt(page: Page, id: string, height = VIEWPORT.height) {
  const walk = walkLayout(height, placeStops(walkStops).map((placed) => placed.x));
  await page.goto("/");
  await expect(page.locator('[data-walk="ready"]')).toBeAttached();
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), stopScroll(walkStops.findIndex((stop) => stop.id === id), walk));
}

/** Through the door from the walk: the page opens, clear of the blocks, and André walks in. */
async function enter(page: Page) {
  await goInside(page).click();
  await expect(page).toHaveURL(new RegExp(`/stops/${STOP.id}$`));
  await expect(andre(page)).toHaveAttribute("data-andre", "standing", { timeout: 10_000 });
  // The page's only canvases are the transitions' (the room is SVG): none is left over it.
  await expect(page.locator("canvas:visible")).toHaveCount(0);
}

/** Back on the walk at the same stop, out of the door, the card back. */
async function expectOutAtTheStop(page: Page) {
  await expect(page).toHaveURL(new RegExp(`/#${STOP.id}$`), { timeout: 10_000 });
  await expect(goInside(page)).toBeVisible({ timeout: 10_000 });
  await expect(currentDot(page)).toHaveAccessibleName(new RegExp(`^${NAME}`));
}

test.describe("from the desktop walk", () => {
  test.use({ viewport: VIEWPORT });

  test("goes in and out of a building, again and again, always back at its stop", async ({ page }) => {
    await openWalkAt(page, STOP.id);
    await enter(page);
    await page.getByRole("link", { name: ui.en.inside.back }).click();
    await expectOutAtTheStop(page);
    // The router keeps the page and shows it again: it must be as new.
    await enter(page);
    await page.goBack();
    await expectOutAtTheStop(page);
  });

  test("the arrows walk André around the room, and out the way he came in", async ({ page }) => {
    await openWalkAt(page, STOP.id);
    await enter(page);

    await page.keyboard.down("ArrowRight");
    await expect(andre(page)).toHaveAttribute("data-andre", "walking");
    await page.keyboard.up("ArrowRight");
    await expect(andre(page)).toHaveAttribute("data-andre", "standing");
    await page.keyboard.down("ArrowLeft");
    await expect(page).toHaveURL(new RegExp(`/#${STOP.id}$`), { timeout: 10_000 });
    // Still held, the key keeps repeating on the walk: it doesn't walk him away.
    for (let repeat = 0; repeat < 6; repeat++) {
      await page.evaluate(() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", repeat: true, bubbles: true })));
    }
    await page.keyboard.up("ArrowLeft");

    await expectOutAtTheStop(page);
  });

  test("the sheet's handle pulls the text up over the room, and back down", async ({ page }) => {
    await page.goto(`/stops/${STOP.id}`);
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

for (const locale of ["en", "pt"] as const) {
  test(`the page inside tells the stop's story and leads back to it, in ${locale}`, async ({ page }) => {
    await page.goto(`${locale === "en" ? "" : "/pt"}/stops/${STOP.id}`);
    const article = page.getByRole("article", { name: NAME });

    await expect(article.getByRole("heading", { level: 1, name: NAME })).toBeVisible();
    await expect(article.getByRole("list", { name: ui[locale].inside.highlights }).getByRole("listitem")).toHaveCount(STOP.inside!.highlights.length);
    for (const paragraph of STOP.inside!.story) await expect(article.getByText(paragraph[locale])).toBeAttached();
    await expect(page.getByRole("link", { name: ui[locale].inside.back })).toHaveAttribute("href", `${locale === "en" ? "/" : "/pt"}#${STOP.id}`);
  });
}

test("a long highlight stays inside its tile, on desktop and on a phone", async ({ page }) => {
  await page.goto(`/stops/${STOP.id}`);
  for (const viewport of [VIEWPORT, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    const tiles = page.getByRole("list", { name: ui.en.inside.highlights }).getByRole("listitem");

    expect(await tiles.evaluateAll((all) => all.every((tile) => tile.scrollWidth <= tile.clientWidth))).toBe(true);
  }
});

test("the longest name fits a phone, and the way back stays in the corner however far it's read", async ({ page }) => {
  const word = (name = "") => Math.max(...name.split(" ").map((each) => each.length));
  const longest = walkStops.filter((stop) => stop.inside).toSorted((a, b) => word(b.org) - word(a.org))[0];
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/stops/${longest.id}`);
  const back = page.getByRole("link", { name: ui.en.inside.back });

  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await expect(back).toBeInViewport();
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await expect(back).toBeInViewport();
});

test.describe("in a short, zoomed window (André's)", () => {
  test.use({ viewport: { width: 1240, height: 583 }, deviceScaleFactor: 1.5 });

  test("a long card stays above its building", async ({ page }) => {
    const GROUND_ROWS = 54;
    const rows = Math.max(...drawWith((pen) => STOP_ART.unicamp.draw(pen, 0, 0, { isLit: true, door: 0 })).map((op) => -op.y));
    const artPixel = Math.floor((583 * 1.5) / 270) / 1.5;
    await openWalkAt(page, "unicamp", 583);

    const card = (await page.locator('section[aria-labelledby="stop-unicamp"]').boundingBox())!;

    expect(card.y + card.height).toBeLessThanOrEqual(583 - (GROUND_ROWS + rows) * artPixel);
  });
});

test.describe("on the narrowest walk, for a browser that prefers Portuguese", () => {
  test.use({ viewport: { width: 1024, height: 700 }, locale: "pt-BR" });

  test("the card stays clear of the header beside it, the hint included", async ({ page }) => {
    await openWalkAt(page, STOP.id, 700);
    const card = (await page.locator(`section[aria-labelledby="stop-${STOP.id}"]`).boundingBox())!;
    const header = page.getByRole("banner");
    await expect(header.getByText(ui.en.ptHint.prompt)).toBeVisible();

    for (const item of await header.locator(":scope > *").all()) expect((await item.boundingBox())!.x).toBeGreaterThanOrEqual(card.x + card.width);
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the page inside still shows everything", async ({ page }) => {
    await page.goto(`/stops/${STOP.id}`);

    await expect(page.getByRole("heading", { level: 1, name: NAME })).toBeVisible();
    await expect(page.getByText(STOP.inside!.story[0].en)).toBeVisible();
  });
});

test.describe("on the path (phones)", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("a stop's way in opens its page at once", async ({ page }) => {
    await page.goto("/");

    await page.locator(`#${STOP.id}`).getByRole("link", { name: ui.en.dialog.goInside }).click();

    await expect(page).toHaveURL(new RegExp(`/stops/${STOP.id}$`));
    await expect(page.locator("html")).not.toHaveAttribute("data-arriving");
  });
});
