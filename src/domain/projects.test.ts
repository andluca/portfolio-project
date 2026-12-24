import { describe, expect, it } from "vitest";
import { ProjectSchema } from "@/content/schema";
import { ui } from "@/content/ui";
import { projectView } from "./projects";

// Spec §3.8: a project is one entry in the list, and this is what its card says.

const text = (en: string) => ({ en, pt: `${en} (pt)` });
const store = ProjectSchema.parse({
  id: "store",
  name: "Store",
  start: "2026-01",
  summary: text("Sells things."),
  tags: ["TypeScript"],
  links: [{ kind: "site", href: "https://www.store.com/" }, { kind: "code", href: "https://github.com/me/store" }],
});

describe("projectView", () => {
  it("says a project's name, year, summary and stack in the visitor's language", () => {
    expect(projectView(store, "pt")).toMatchObject({ id: "store", name: "Store", year: "2026", summary: "Sells things. (pt)", tags: ["TypeScript"] });
  });

  it("names its site by the address and every other link by what it is", () => {
    expect(projectView(store, "en").links).toEqual([
      { href: "https://www.store.com/", label: "store.com" },
      { href: "https://github.com/me/store", label: ui.en.projects.links.code },
    ]);
  });
});

describe("ProjectSchema", () => {
  it("wants somewhere to go: a project without a link isn't one", () => {
    expect(ProjectSchema.safeParse({ ...store, links: [] }).success).toBe(false);
  });
});
