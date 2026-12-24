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

test("leaves focus on the dot the visitor jumps with", async ({ page }) => {
  const dot = page.getByRole("navigation", { name: t.hud.dots }).getByRole("button").nth(2);
  await goTo(page, 0);

  await dot.focus();
  await page.keyboard.press("Enter");

  await expect(stage(page).getByRole("heading", { level: 2 })).toHaveText(stopView(walkStops[2], "en").name);
  await expect(dot).toBeFocused();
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
  for (const stop of [0, 5, last]) {
    await goTo(page, stop);
    const view = stopView(walkStops[stop], "en");
    const item = list.locator(":scope > li").nth(stop);
    for (const text of [view.name, view.when, view.role, view.summary]) {
      await expect(stage(page).getByText(text, { exact: true }).first()).toBeVisible();
      await expect(item.getByText(text, { exact: true }).first()).toBeAttached();
    }
    const stats = stage(page).getByRole("list", { name: t.dialog.stats });
    if (view.stats.length > 0) await expect(item.getByRole("list", { name: t.dialog.stats })).toHaveText((await stats.textContent()) ?? "");
    else await expect(stats).toHaveCount(0);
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
