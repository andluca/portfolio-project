import { expect, test } from "@playwright/test";
import { walkStops } from "../../src/domain/stops";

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

// Issue 010, performance: the stops reach the browser as HTML (and each building as data), never
// as the content module: its text and its schema library would weigh down every visit.
test("ships none of the stops' text, nor the schema library, in the home page's scripts", async ({ page }) => {
  const scripts: Promise<string>[] = [];
  page.on("response", (response) => {
    if (/\/_next\/static\/chunks\/.+\.js$/.test(response.url())) scripts.push(response.text());
  });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const code = (await Promise.all(scripts)).join("\n");

  expect(code.length).toBeGreaterThan(0);
  for (const stop of walkStops) expect(code, stop.id).not.toContain(stop.summary.en);
  expect(code).not.toContain("ZodError");
});
