import { gzipSync } from "node:zlib";
import { expect, test } from "@playwright/test";
import { ui } from "../../src/content/ui";
import { sitePages } from "../../src/domain/site-pages";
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

// The launch gate (spec, phase 10): what the HTML asks for up front, for a browser that knows modules.
test("asks for no more than 170 KB of script up front", async ({ request }) => {
  const LIMIT_KB = 170;
  const html = await (await request.get("/")).text();
  const sources = [...html.matchAll(/<script[^>]*>/g)]
    .map(([tag]) => tag)
    .filter((tag) => !/nomodule/i.test(tag))
    .flatMap((tag) => tag.match(/src="([^"]+\.js)"/)?.[1] ?? []);
  const sizes = await Promise.all([...new Set(sources)].map(async (src) => gzipSync(await (await request.get(src)).body()).length));

  expect(sizes.length).toBeGreaterThan(0);
  expect(sizes.reduce((total, size) => total + size, 0) / 1024).toBeLessThanOrEqual(LIMIT_KB);
});

// Launch (011): what search engines and link previews read.
test("the sitemap lists every page, and each one opens with a picture to share", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  const listed = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
  expect(listed).toEqual(sitePages(walkStops).map(({ path }) => path));
  expect(await (await request.get("/robots.txt")).text()).toMatch(/Sitemap: \S+\/sitemap\.xml/);

  await Promise.all(
    listed.map(async (path) => {
      const html = await (await request.get(path)).text();
      const image = new URL(html.match(/property="og:image" content="([^"]+)"/)![1].replaceAll("&amp;", "&"));
      const picture = await request.get(image.pathname + image.search);
      expect(picture.headers()["content-type"], path).toBe("image/png");
      // A PNG says its size in its first bytes.
      const png = await picture.body();
      expect([png.readUInt32BE(16), png.readUInt32BE(20)], path).toEqual([1200, 630]);
    }),
  );
});

for (const { path, home, lang } of [
  { path: "/nope", home: "/", lang: "en" },
  { path: "/pt/stops/nope", home: "/pt", lang: "pt-BR" },
]) {
  test(`${path} says there's nothing there, and leads back`, async ({ page }) => {
    await page.goto(path);
    const t = ui[lang === "en" ? "en" : "pt"].notFound;

    // What keeps it out of search. The status is 404 only outside the routes: a stop's page starts
    // streaming, as a 200, before Next knows there's no such stop.
    await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
    await expect(page).toHaveTitle(t.title);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await expect(page.getByText(t.title)).toBeVisible();
    await expect(page.getByRole("link", { name: t.home })).toHaveAttribute("href", home);
  });
}
