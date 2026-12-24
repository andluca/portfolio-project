import { expect, test, type Page } from "@playwright/test";
import { profile } from "../../src/content/profile";
import { ui } from "../../src/content/ui";
import { stopView } from "../../src/domain/stop-view";
import { walkStops } from "../../src/domain/stops";
import { stopScroll, walkLayout } from "../../src/domain/walk";
import { holdStill, installClock } from "./clock";
import { placeStops } from "../../src/domain/world";

// Issue 008. Spec §3.2 (dialog, HUD, HTML parity) and §3.3 (the Next stop).

const VIEWPORT = { width: 1280, height: 720 };
const layout = walkLayout(VIEWPORT.height, placeStops(walkStops).map((placed) => placed.x));
const last = walkStops.length - 1;
/** A stop whose dialog still expands: one without a page inside its building yet. */
const EXPANDS = walkStops.findIndex((stop) => !stop.inside && stop.tags.length > 0);
const counterText = (stop: number) => `STOP ${String(stop + 1).padStart(2, "0")} / ${String(walkStops.length).padStart(2, "0")}`;
const t = ui.en;
const stage = (page: Page) => page.getByRole("region", { name: t.hud.region });

async function goTo(page: Page, stop: number) {
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), stopScroll(stop, layout));
  await expect(stage(page).getByRole("heading", { level: 2 })).toHaveText(stopView(walkStops[stop], "en").name);
}

test.use({ viewport: VIEWPORT, locale: "en-US" });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('[data-walk="ready"]')).toBeAttached();
});

test("expands with 'more' and collapses with 'less', moving focus in and back", async ({ page }) => {
  await goTo(page, EXPANDS);
  const more = stage(page).getByRole("button", { name: t.dialog.more });

  await more.click();
  const details = stage(page).locator(`#stop-${walkStops[EXPANDS].id}-details`);
  await expect(details).toBeFocused();
  await expect(stage(page).getByRole("list", { name: t.dialog.tags })).toBeVisible();

  await stage(page).getByRole("button", { name: t.dialog.less }).click();
  await expect(details).toHaveCount(0);
  await expect(stage(page).getByRole("button", { name: t.dialog.more })).toBeFocused();
});

test("expands with E, ↑ or Enter, and collapses with Esc or ↓", async ({ page }) => {
  await goTo(page, EXPANDS);
  const details = stage(page).locator(`#stop-${walkStops[EXPANDS].id}-details`);

  for (const [open, close] of [["e", "Escape"], ["ArrowUp", "ArrowDown"]]) {
    await page.keyboard.press(open);
    await expect(details).toBeFocused();
    await page.keyboard.press(close);
    await expect(details).toHaveCount(0);
  }
  await stage(page).focus();
  await page.keyboard.press("Enter");
  await expect(details).toBeVisible();
});

test("leaves focus on the dot the visitor jumps with, even from an expanded dialog", async ({ page }) => {
  await goTo(page, EXPANDS);
  await page.keyboard.press("e");
  const dot = page.getByRole("navigation", { name: t.hud.dots }).getByRole("button").nth(8);

  await dot.focus();
  await page.keyboard.press("Enter");

  await expect(stage(page).getByRole("heading", { level: 2 })).toHaveText(stopView(walkStops[8], "en").name);
  await expect(dot).toBeFocused();
});

test("collapses when the walk moves on", async ({ page }) => {
  await goTo(page, EXPANDS);
  await page.keyboard.press("e");

  await page.keyboard.press("ArrowRight");

  await expect(stage(page).getByRole("heading", { level: 2 })).toHaveText(stopView(walkStops[EXPANDS + 1], "en").name);
  await expect(stage(page).getByRole("button", { name: t.dialog.more })).toHaveAttribute("aria-expanded", "false");
});

test("shows the control hint until the walker first moves", async ({ page }) => {
  await page.getByRole("link", { name: t.banner.walk }).click();
  await expect(stage(page).getByText(t.hud.controlHint)).toBeVisible();
  await expect(stage(page).getByRole("status")).toHaveText(counterText(0));

  await page.keyboard.press("ArrowRight");
  await expect(stage(page).getByRole("status")).toHaveText(counterText(1));
  await page.keyboard.press("ArrowLeft");

  await expect(stage(page).getByRole("status")).toHaveText(counterText(0));
  await expect(stage(page).getByText(t.hud.controlHint)).toHaveCount(0);
});

test("shows the same text in the dialog and in the HTML list", async ({ page }) => {
  const list = page.getByRole("list", { name: t.stops.title });
  for (const stop of [0, 5, 9]) {
    await goTo(page, stop);
    const view = stopView(walkStops[stop], "en");
    // A stop with a page doesn't expand (its long read is inside, and E goes in): both show the short read.
    if (!view.inside) await page.keyboard.press("e");
    const item = list.locator(":scope > li").nth(stop);
    const long = view.inside ? [] : [view.details, ...view.tags];
    for (const text of [view.name, view.when, view.role, view.summary, ...long]) {
      await expect(stage(page).getByText(text, { exact: true }).first()).toBeVisible();
      await expect(item.getByText(text, { exact: true }).first()).toBeAttached();
    }
    const stats = stage(page).getByRole("list", { name: t.dialog.stats });
    if (view.stats.length > 0) await expect(item.getByRole("list", { name: t.dialog.stats })).toHaveText((await stats.textContent()) ?? "");
    else await expect(stats).toHaveCount(0);
    if (!view.inside) await page.keyboard.press("Escape");
  }
});

test("ends at the Next stop with the contact actions, then releases into the footer", async ({ page }) => {
  await goTo(page, last);
  await expect(stage(page).getByText(profile.email)).toBeVisible();
  await expect(stage(page).getByRole("button", { name: t.next.copyEmail })).toBeVisible();

  await page.evaluate((y) => window.scrollTo({ top: y + 400, behavior: "instant" }), stopScroll(last, layout));

  await expect(page.getByRole("heading", { name: t.footer.contact })).toBeInViewport();
  expect(await stage(page).evaluate((element) => element.getBoundingClientRect().top)).toBeLessThan(0);
});

// Spec §2.6: one stop stands for all, and it's the one without a building, so no building's art is
// tested: that's checked by eye, with André.
for (const deviceScaleFactor of [1, 2]) {
  test.describe(`the walk at ${deviceScaleFactor}×`, () => {
    test.use({ deviceScaleFactor });

    test("matches its snapshot at the last stop", async ({ page }) => {
      await installClock(page);
      await goTo(page, last);
      // The stage starts idle too, so first see the walk arrive, then settle.
      await expect(stage(page)).toHaveAttribute("data-state", "arrived");
      await expect(stage(page)).toHaveAttribute("data-state", "idle", { timeout: 10_000 });
      await page.evaluate(() => document.fonts.ready);
      await holdStill(page);

      await expect(page).toHaveScreenshot(`stop-next-${deviceScaleFactor}x.png`, { scale: "device" });
    });
  });
}
