import { describe, expect, it } from "vitest";
import { makeStop } from "@/test/factories";
import { sitePages } from "./site-pages";

// Spec §2.2, §3.6: every page is in the sitemap, in both languages, and only those pages.

describe("sitePages", () => {
  const inside = { highlights: [], story: [{ en: "x", pt: "x" }] };
  const pages = sitePages([makeStop({ id: "school", inside }), makeStop({ id: "next", kind: "next" })]);

  it("lists each page once per language: the home, the quick view and every stop with a page", () => {
    expect(pages.map(({ path }) => path)).toEqual(["/", "/pt", "/quick", "/pt/quick", "/stops/school", "/pt/stops/school"]);
  });

  it("pairs each page with its translation", () => {
    expect(pages.at(-1)!.languages).toEqual({ en: "/stops/school", "pt-BR": "/pt/stops/school", "x-default": "/stops/school" });
  });
});
