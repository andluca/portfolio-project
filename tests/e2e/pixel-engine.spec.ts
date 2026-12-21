import { expect, test, type Page } from "@playwright/test";
import { FLOAT_NOISE } from "../../src/domain/pixel-scale";
import { palette } from "../../src/styles/tokens";

/**
 * A 960×540 screen at 1×, at 2×, and under browser zoom. Zoom changes the CSS viewport and
 * devicePixelRatio together while the device pixels stay 960×540, so the art must not change:
 * only whole art pixels, at a whole-number scale.
 */
const screens = [
  { name: "1x", viewport: { width: 960, height: 540 }, deviceScaleFactor: 1, backing: { width: 960, height: 540 } },
  { name: "2x", viewport: { width: 960, height: 540 }, deviceScaleFactor: 2, backing: { width: 1920, height: 1080 } },
  { name: "zoom-90", viewport: { width: 1067, height: 600 }, deviceScaleFactor: 0.9, backing: { width: 960, height: 540 } },
  { name: "zoom-110", viewport: { width: 873, height: 491 }, deviceScaleFactor: 1.1, backing: { width: 960, height: 540 } },
];

const paletteColors: string[] = Object.values(palette);

/** Opens the test scene and waits until the engine has sized the canvas and painted a frame. */
async function openTestScene(page: Page) {
  await page.goto("/engine-test");
  await page.waitForFunction(() => document.querySelector("canvas")?.style.width !== "");
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}

/**
 * Every distinct color in a screenshot, as #rrggbb, decoded by the browser itself. Only the
 * viewport's whole device pixels count: under fractional zoom, WebKit rounds the screenshot up
 * and fills the extra edge column and row with black, outside the page.
 */
async function screenshotColors(page: Page): Promise<string[]> {
  const png = await page.screenshot({ scale: "device" });
  return page.evaluate(async ({ base64, floatNoise }) => {
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = Math.min(image.naturalWidth, Math.floor(innerWidth * devicePixelRatio + floatNoise));
    canvas.height = Math.min(image.naturalHeight, Math.floor(innerHeight * devicePixelRatio + floatNoise));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("no 2d context");
    context.drawImage(image, 0, 0);
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    const colors = new Set<number>();
    for (let i = 0; i < data.length; i += 4) colors.add((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]);
    return [...colors].map((rgb) => `#${rgb.toString(16).padStart(6, "0")}`);
  }, { base64: png.toString("base64"), floatNoise: FLOAT_NOISE });
}

test("the engine test page is kept out of search engines", async ({ page }) => {
  await page.goto("/engine-test");

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
});

for (const screen of screens) {
  test.describe(`engine test scene, ${screen.name}`, () => {
    test.use({ viewport: screen.viewport, deviceScaleFactor: screen.deviceScaleFactor });

    test("sizes the canvas to whole device pixels with smoothing off", async ({ page }) => {
      await openTestScene(page);

      const canvas = await page.locator("canvas").evaluate((element: HTMLCanvasElement) => {
        const box = element.getBoundingClientRect();
        return {
          backing: { width: element.width, height: element.height },
          cssInDevicePixels: { width: box.width * devicePixelRatio, height: box.height * devicePixelRatio },
          isSmoothing: element.getContext("2d")?.imageSmoothingEnabled,
          isHiddenFromAssistiveTech: element.getAttribute("aria-hidden") === "true",
        };
      });

      expect(canvas.backing).toEqual(screen.backing);
      expect(canvas.cssInDevicePixels.width).toBeCloseTo(screen.backing.width, 0);
      expect(canvas.cssInDevicePixels.height).toBeCloseTo(screen.backing.height, 0);
      expect(canvas.isSmoothing).toBe(false);
      expect(canvas.isHiddenFromAssistiveTech).toBe(true);
    });

    test("shows only palette colors, so no pixel is blurred or blended", async ({ page }) => {
      await openTestScene(page);

      const offPalette = (await screenshotColors(page)).filter((color) => !paletteColors.includes(color));

      expect(offPalette).toEqual([]);
    });

    test("matches its snapshot", async ({ page }) => {
      await openTestScene(page);

      await expect(page).toHaveScreenshot(`engine-${screen.name}.png`, { scale: "device" });
    });
  });
}
