import { expect, test } from "@playwright/test";

const routes = [
  { path: "/", lang: "en" },
  { path: "/quick", lang: "en" },
  { path: "/pt", lang: "pt-BR" },
  { path: "/pt/quick", lang: "pt-BR" },
];

for (const { path, lang } of routes) {
  test.describe(`route ${path}`, () => {
    test(`renders with lang="${lang}", a title and hreflang alternates`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
      await expect(page).toHaveTitle(/\S/);
      await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
      await expect(page.locator('link[rel="alternate"][hreflang="pt-BR"]')).toHaveCount(1);
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);
    });

    test("loads its fonts from this site, never from Google", async ({ page }) => {
      const fontUrls: string[] = [];
      page.on("request", (req) => {
        if (req.resourceType() === "font" || /fonts\.(googleapis|gstatic)\.com/.test(req.url())) {
          fontUrls.push(req.url());
        }
      });
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);

      const origin = new URL(page.url()).origin;
      expect(fontUrls.some((url) => url.endsWith(".woff2"))).toBe(true);
      for (const url of fontUrls) expect(new URL(url).origin).toBe(origin);
    });
  });
}
