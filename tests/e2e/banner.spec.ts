import { expect, test, type Page } from "@playwright/test";
import { profile } from "../../src/content/profile";
import { ui } from "../../src/content/ui";
import { holdStill, installClock } from "./clock";

// Issue 005. Spec §3.1 (banner), §2.2 (PT hint), §3.5 (contact).

const banners = [
  { locale: "en", path: "/", quickPath: "/quick", toggle: ui.en.localeSwitch.pt },
  { locale: "pt", path: "/pt", quickPath: "/pt/quick", toggle: ui.pt.localeSwitch.en },
] as const;

/**
 * Opens the page and freezes the clock (an installed clock keeps running until paused), so the
 * life on the horizon holds one step for the snapshot.
 */
async function openBanner(page: Page, path: string) {
  await page.clock.install({ time: 0 });
  await page.goto(path);
  await page.waitForFunction(() => document.querySelector("canvas")?.style.width !== "");
  await page.evaluate(() => document.fonts.ready);
  await page.clock.pauseAt(60_000);
}

for (const { locale, path, quickPath, toggle } of banners) {
  const t = ui[locale];

  test.describe(`banner ${path}`, () => {
    test("shows the name, role, both buttons, the scroll hint and the header", async ({ page }) => {
      await page.goto(path);

      await expect(page.getByRole("heading", { level: 1, name: profile.name })).toBeVisible();
      await expect(page.getByText(profile.role[locale])).toBeVisible();
      await expect(page.getByRole("link", { name: t.banner.walk })).toBeVisible();
      await expect(page.getByRole("main").getByRole("link", { name: t.banner.quickView })).toBeVisible();
      await expect(page.getByText(t.banner.scrollHint)).toBeVisible();
      const header = page.getByRole("banner");
      await expect(header.getByRole("link", { name: t.header.quickView })).toBeVisible();
      await expect(header.getByRole("link", { name: t.header.contact })).toBeVisible();
      await expect(header.getByRole("link", { name: toggle })).toBeVisible();
    });

    test("Walk my horizon scrolls down to the walk", async ({ page }) => {
      await page.goto(path);

      await page.getByRole("link", { name: t.banner.walk }).click();

      await expect(page.locator("#horizon")).toBeInViewport();
    });

    test("Quick view opens the quick view", async ({ page }) => {
      await page.goto(path);

      await page.getByRole("main").getByRole("link", { name: t.banner.quickView }).click();

      await expect(page).toHaveURL(quickPath);
    });

    test("the header's Contact reaches the email in the footer", async ({ page }) => {
      await page.goto(path);

      await page.getByRole("banner").getByRole("link", { name: t.header.contact }).click();

      await expect(page.locator("footer#contact").getByText(profile.email)).toBeInViewport();
    });
  });
}

test.describe("without JS", () => {
  test.use({ javaScriptEnabled: false });

  test("the banner text is there and Contact still reaches the email", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1, name: profile.name })).toBeVisible();
    await page.getByRole("banner").getByRole("link", { name: ui.en.header.contact }).click();
    await expect(page.locator("footer#contact").getByText(profile.email)).toBeInViewport();
  });
});

// Issue 010, performance: at 125% screen scaling each 3 px art pixel of the wordmark rounds to 4
// device pixels (3.2 CSS px), and it has that size from the first paint, before the app loads: the
// banner text doesn't shift down when it does.
test.describe("at 125% screen scaling", () => {
  test.use({ deviceScaleFactor: 1.25 });
  const WORDMARK_PX = 3;
  const artPixel = async (page: Page) => {
    const svg = page.getByRole("heading", { level: 1 }).locator("svg");
    const [box, viewBox] = await Promise.all([svg.boundingBox(), svg.getAttribute("viewBox")]);
    return box!.width / Number(viewBox!.split(" ")[2]);
  };

  test("draws the wordmark on whole device pixels, at its final size before the app loads", async ({ page }) => {
    // The app's scripts blocked, its styles not: what paints first.
    await page.route("**/_next/static/chunks/**/*.js", (route) => route.abort());
    await page.goto("/");
    const beforeApp = await artPixel(page);

    await page.unroute("**/_next/static/chunks/**/*.js");
    await page.goto("/");
    await page.waitForFunction(() => document.querySelector("canvas")?.style.width !== "");
    const afterApp = await artPixel(page);

    expect(beforeApp * 1.25).toBeCloseTo(Math.round(WORDMARK_PX * 1.25), 2);
    expect(afterApp).toBeCloseTo(beforeApp, 3);
  });
});

test.describe("PT hint, for a browser that prefers Portuguese", () => {
  test.use({ locale: "pt-BR" });
  const hint = (page: Page) => page.getByRole("link", { name: ui.en.ptHint.prompt });

  test("invites to the PT page once, and stays away after 'No thanks'", async ({ page }) => {
    await page.goto("/");
    await expect(hint(page)).toHaveAttribute("href", "/pt");

    await page.getByRole("button", { name: ui.en.ptHint.dismiss }).click();
    await expect(hint(page)).toHaveCount(0);

    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(hint(page)).toHaveCount(0);
  });

  test("never shows on Portuguese pages", async ({ page }) => {
    await page.goto("/pt");

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(hint(page)).toHaveCount(0);
  });
});

test.describe("PT hint, for a browser that prefers English", () => {
  test.use({ locale: "en-US" });

  test("doesn't show", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: ui.en.ptHint.prompt })).toHaveCount(0);
  });
});

const screens = [
  { name: "1x", viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 },
  { name: "2x", viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 },
  { name: "phone", viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 },
];

for (const screen of screens) {
  test.describe(`banner snapshot, ${screen.name}`, () => {
    test.use({ viewport: screen.viewport, deviceScaleFactor: screen.deviceScaleFactor, locale: "en-US" });

    test("matches its snapshot", async ({ page }) => {
      await installClock(page);
      await openBanner(page, "/");
      await holdStill(page);

      await expect(page).toHaveScreenshot(`banner-${screen.name}.png`, { scale: "device" });
    });
  });
}
