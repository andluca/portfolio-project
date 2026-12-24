import { expect, test, type Page } from "@playwright/test";
import { projects } from "../../src/content/projects";
import { ui } from "../../src/content/ui";
import { layoutNeighborhood } from "../../src/domain/neighborhood";
import { walkStops } from "../../src/domain/stops";
import { stopScroll, walkLayout } from "../../src/domain/walk";
import { placeStops } from "../../src/domain/world";

// Spec §3.8: the projects' neighborhood. The map comes from the list of projects, so nothing here
// names one: a new project needs no change.
const VIEWPORT = { width: 1280, height: 800 };
const t = ui.en.projects;
const map = layoutNeighborhood(projects.map(({ id }) => id));
const lastProject = projects.at(-1)!;

const card = (page: Page) => page.getByRole("region", { name: t.map }).getByRole("status");
const spot = (page: Page) => page.getByTestId("ground").evaluate((ground) => ({ x: Number(ground.style.getPropertyValue("--x")), y: Number(ground.style.getPropertyValue("--y")) }));

test.describe("on a desktop", () => {
  test.use({ viewport: VIEWPORT });

  test("he walks in from the walk, around, up to a project, and back out to the same stop", async ({ page }) => {
    const walk = walkLayout(VIEWPORT.height, placeStops(walkStops).map((placed) => placed.x));
    await page.goto("/");
    await expect(page.locator('[data-walk="ready"]')).toBeAttached();
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), stopScroll(walkStops.findIndex(({ id }) => id === "projects"), walk));
    await page.getByRole("link", { name: ui.en.dialog.goInside }).click();
    await expect(page).toHaveURL(/\/stops\/projects$/);
    await expect.poll(() => spot(page), { timeout: 10_000 }).toEqual(map.entrance);

    await page.keyboard.down("ArrowRight");
    await expect(card(page).getByText(projects[0].name, { exact: true })).toBeVisible();
    await page.keyboard.up("ArrowRight");
    await page.keyboard.down("ArrowDown");
    await expect.poll(async () => (await spot(page)).y).toBeGreaterThan(map.entrance.y);
    await page.keyboard.up("ArrowDown");
    // Playing doesn't scroll the page away.
    expect(await page.evaluate(() => window.scrollY)).toBe(0);

    await page.getByRole("link", { name: ui.en.inside.back }).first().click();
    await expect(page).toHaveURL(/\/#projects$/, { timeout: 10_000 });
    await expect(page.getByRole("link", { name: ui.en.dialog.goInside })).toBeVisible({ timeout: 10_000 });
  });
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("a tap walks him there, and the camera follows without sliding the page", async ({ page }) => {
    await page.goto("/stops/projects");
    const view = (await page.locator(".neighborhood-view").boundingBox())!;

    await page.mouse.click(view.x + view.width - 30, view.y + view.height / 2 + 30);

    await expect.poll(async () => (await spot(page)).x).toBeGreaterThan(map.entrance.x + 60);
    const andre = (await page.locator(".neighborhood-andre").boundingBox())!;
    expect(andre.x).toBeGreaterThan(view.x);
    expect(andre.x + andre.width).toBeLessThan(view.x + view.width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("every project is still there, with its links", async ({ page }) => {
    await page.goto("/stops/projects");
    const last = page.getByRole("list", { name: t.list }).locator(":scope > li").last();

    await expect(last.getByRole("heading", { name: lastProject.name })).toBeVisible();
    await expect(last.getByRole("link").first()).toHaveAttribute("href", lastProject.links[0].href);
  });
});
