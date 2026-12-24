import { expect, test, type Page } from "@playwright/test";
import { walkStops } from "../../src/domain/stops";

const pages = [
  { path: "/quick", title: "The 30-second version", walk: "Walk the horizon", home: "/", timelineName: "Timeline" },
  {
    path: "/pt/quick",
    title: "A versão de 30 segundos",
    walk: "Percorrer o horizonte",
    home: "/pt",
    timelineName: "Linha do tempo",
  },
];
/** Every stop except the Next invitation (11 − 1). */
const STOPS_BEFORE_NEXT = walkStops.filter((stop) => stop.kind !== "next").length;
const EMAIL = "contact.andreloubet@gmail.com";

async function expectEveryElement(page: Page, { title, walk, home, timelineName }: (typeof pages)[number]) {
  await expect(page.getByText(title, { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "André Lucas" })).toBeVisible();
  await expect(page.getByText(/^1[.,]000$/)).toBeVisible();
  await expect(page.getByText("22→0")).toBeVisible();
  await expect(page.getByText(/^1[.,]1M$/)).toBeVisible();
  await expect(page.getByText(EMAIL)).toBeVisible();
  await expect(page.getByRole("navigation").getByText(/LinkedIn/)).toBeVisible();
  await expect(page.getByRole("navigation").getByText(/GitHub/)).toBeVisible();
  const timeline = page.getByRole("list", { name: timelineName }).getByRole("listitem");
  await expect(timeline.first()).toBeVisible();
  expect(await timeline.count()).toBe(STOPS_BEFORE_NEXT);
  await expect(page.getByRole("link", { name: walk }).first()).toHaveAttribute("href", home);
}

for (const quick of pages) {
  test.describe(`quick view ${quick.path}`, () => {
    for (const width of [1440, 390]) {
      test(`shows every element at ${width}px without horizontal scroll`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(quick.path);
        await expectEveryElement(page, quick);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
        expect(overflow).toBe(false);
      });
    }

    test.describe("without JavaScript", () => {
      test.use({ javaScriptEnabled: false });

      test("still shows everything, minus the copy button", async ({ page }) => {
        await page.goto(quick.path);
        await expectEveryElement(page, quick);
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
  await page.getByRole("button", { name: "Copy email" }).click();
  await expect(page.getByRole("status")).toHaveText("Copied");
  expect(await page.evaluate(() => (window as unknown as { __copied: string[] }).__copied)).toEqual([EMAIL]);
});
