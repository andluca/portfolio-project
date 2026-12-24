import { describe, expect, it } from "vitest";
import { makeStop } from "@/test/factories";
import { insidePath, insideStops, insideView, stopFromHash } from "./inside";

// Issue 010, per stop (spec §3.6): the page inside a stop's building.

const text = (en: string) => ({ en, pt: `${en} (pt)` });
const inside = { highlights: [{ value: text("Bronze"), label: text("OBMEP · 2021") }], story: [text("First."), text("Second.")] };
const walk = [
  makeStop({ id: "school", org: "School", place: "rio-preto", start: "2020-02", end: "2022-12", inside }),
  makeStop({ id: "shed", org: "Shed" }),
  makeStop({ id: "office", org: "Office", inside }),
  makeStop({ id: "next", kind: "next" }),
];

describe("insideStops", () => {
  it("is every stop with a page, in walk order", () => {
    expect(insideStops(walk).map((stop) => stop.id)).toEqual(["school", "office"]);
  });
});

describe("insidePath", () => {
  it("puts a stop's page under /stops, in each locale", () => {
    expect(insidePath("school", "en")).toBe("/stops/school");
    expect(insidePath("school", "pt")).toBe("/pt/stops/school");
  });
});

describe("insideView", () => {
  it.each(["en", "pt"] as const)("tells the page its name, role, dates, place, highlights and story in %s", (locale) => {
    const view = insideView(walk[0], walk, locale);
    const t = (en: string) => (locale === "en" ? en : `${en} (pt)`);

    expect(view).toMatchObject({
      id: "school",
      name: "School",
      when: locale === "en" ? "Feb 2020 – Dec 2022" : "fev 2020 – dez 2022",
      place: "Rio Preto",
      highlights: [{ value: t("Bronze"), label: t("OBMEP · 2021") }],
      story: [t("First."), t("Second.")],
    });
  });

  it("counts the stop on the walk, as the walk's counter does", () => {
    expect(insideView(walk[2], walk, "en").counter).toBe("STOP 03 / 04");
  });

  it("leads on to the next stop that has a page, skipping those without one", () => {
    expect(insideView(walk[0], walk, "en").next).toEqual({ name: "Office", path: "/stops/office" });
    expect(insideView(walk[2], walk, "pt").next).toBeUndefined();
  });

  it("names the stop's own site by its address, and has none for a stop without one", () => {
    const shop = makeStop({ id: "shop", inside: { ...inside, site: "https://www.shop.com/" } });
    expect(insideView(shop, [shop], "en").site).toEqual({ href: "https://www.shop.com/", name: "shop.com" });
    expect(insideView(walk[0], walk, "en").site).toBeUndefined();
  });

  it("leads back to the walk at the same stop", () => {
    expect(insideView(walk[2], walk, "en").back).toBe("/#office");
    expect(insideView(walk[2], walk, "pt").back).toBe("/pt#office");
  });
});

describe("stopFromHash", () => {
  const ids = walk.map((stop) => stop.id);

  it("finds the stop a link back from its page points at", () => {
    expect(stopFromHash("#office", ids)).toBe(2);
  });

  it("finds nothing for any other hash", () => {
    expect(stopFromHash("#contact", ids)).toBe(-1);
    expect(stopFromHash("", ids)).toBe(-1);
  });
});
