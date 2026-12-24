import { expect, test } from "@playwright/test";
import type { Locale } from "../../src/content/locales";
import { profile } from "../../src/content/profile";
import { quick } from "../../src/content/quick";
import { ui } from "../../src/content/ui";

// Spec §3.4: read in seconds, so the first screen has to do it.

const pages: { locale: Locale; path: string }[] = [
  { locale: "en", path: "/quick" },
  { locale: "pt", path: "/pt/quick" },
];

for (const { locale, path } of pages) {
  const t = ui[locale];

  test.describe(`quick view ${path}`, () => {
    test("says who he is, how to reach him and what he built on the first screen, zoomed in too", async ({ page }) => {
      await page.setViewportSize({ width: 1256, height: 583 });
      await page.goto(path);

      await expect(page.getByText(quick.headline[0][locale])).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole("link", { name: t.next.resume }).first()).toBeInViewport({ ratio: 1 });
      for (const { value } of quick.wins) await expect(page.getByText(value[locale], { exact: true })).toBeInViewport({ ratio: 1 });
    });

    test("fits a phone, with nothing running off its side", async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(path);

      await expect(page.getByRole("link", { name: t.next.resume }).first()).toBeInViewport({ ratio: 1 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    });

    test("the resume is there to download", async ({ page, request }) => {
      await page.goto(path);
      const href = await page.getByRole("link", { name: t.next.resume }).first().getAttribute("href");
      const resume = await request.get(href!);

      expect(resume.status()).toBe(200);
      expect(resume.headers()["content-type"]).toContain("application/pdf");
    });

    test.describe("without JavaScript", () => {
      test.use({ javaScriptEnabled: false });

      test("still says everything, minus the copy button", async ({ page }) => {
        await page.goto(path);

        for (const { text } of quick.wins) await expect(page.getByText(text[locale])).toBeVisible();
        await expect(page.getByText(profile.email).first()).toBeVisible();
        await expect(page.getByRole("button")).toHaveCount(0);
      });
    });
  });
}

test("the copy button puts the email on the clipboard", async ({ page }) => {
  await page.addInitScript(() => {
    const copied: string[] = [];
    Object.defineProperty(window, "__copied", { value: copied });
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (text: string) => void copied.push(text) },
      configurable: true,
    });
  });
  await page.goto("/quick");
  await page.getByRole("button", { name: ui.en.next.copyEmail }).first().click();
  await expect(page.getByRole("status").first()).toHaveText(ui.en.next.copied);
  expect(await page.evaluate(() => (window as unknown as { __copied: string[] }).__copied)).toEqual([profile.email]);
});
