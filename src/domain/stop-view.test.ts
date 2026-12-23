import { describe, expect, it } from "vitest";
import { ui } from "@/content/ui";
import { makeStop } from "@/test/factories";
import { stopView } from "./stop-view";

// Issue 008, step 1. Spec §3.2: the dialog and the HTML list show identical text, so both render
// from one view of each stop.

describe("stopView", () => {
  const landmark = makeStop({
    id: "e1",
    org: "EvidenceOne",
    emphasis: "landmark",
    start: "2025-10",
    end: "now",
    role: { en: "co-founder", pt: "cofundador" },
    summary: { en: "Short.", pt: "Curto." },
    details: { en: "Long.", pt: "Longo." },
    tags: ["NestJS"],
    stats: [{ value: { en: "≃960", pt: "≃960" }, label: { en: "users", pt: "usuários" } }],
  });

  it("points a stop with a page at the page inside its building, in its locale", () => {
    const inside = { highlights: [], story: [{ en: "x", pt: "x" }] };

    expect(stopView(makeStop({ id: "etec", inside }), "pt").inside).toBe("/pt/stops/etec");
    expect(stopView(makeStop({ id: "etec" }), "pt").inside).toBeUndefined();
  });

  it.each(["en", "pt"] as const)("gives a stop's text in %s", (locale) => {
    const view = stopView(landmark, locale);

    expect(view).toEqual({
      id: "e1",
      kind: "work",
      name: "EvidenceOne",
      when: locale === "en" ? "Oct 2025 – now" : "out 2025 – atual",
      role: landmark.role[locale],
      summary: landmark.summary[locale],
      details: landmark.details[locale],
      tags: ["NestJS"],
      stats: [{ value: "≃960", label: locale === "en" ? "users" : "usuários" }],
    });
  });

  it("has no stats for a stop without them", () => {
    expect(stopView(makeStop(), "en").stats).toEqual([]);
  });

  it("names the Next stop as the invitation it is", () => {
    const next = makeStop({ kind: "next", org: undefined });

    expect(stopView(next, "en").name).toBe(ui.en.next.title);
    expect(stopView(next, "pt").name).toBe(ui.pt.next.title);
  });

  it("falls back to the role for a stop without an organization", () => {
    expect(stopView(makeStop({ org: undefined, role: { en: "research", pt: "pesquisa" } }), "en").name).toBe("research");
  });
});
