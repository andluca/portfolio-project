import { describe, expect, it } from "vitest";
import { pageMeta } from "@/content/meta";
import { makeStop } from "@/test/factories";
import { insideMetadata, pageMetadata } from "./metadata";

describe("pageMetadata", () => {
  it("uses the page's title and description in its locale", () => {
    const meta = pageMetadata("pt", "quick");
    expect(meta.title).toBe(pageMeta.pt.quick.title);
    expect(meta.description).toBe(pageMeta.pt.quick.description);
  });

  it("points canonical at the page itself and lists hreflang alternates", () => {
    expect(pageMetadata("pt", "home").alternates).toEqual({
      canonical: "/pt",
      languages: { en: "/", "pt-BR": "/pt", "x-default": "/" },
    });
  });
});

// Spec §3.6: each page inside a building has its own title and description.
describe("insideMetadata", () => {
  const stop = makeStop({ id: "etec", org: "ETEC", summary: { en: "First code.", pt: "Primeiro código." } });

  it("titles the page with the stop's name and describes it with the stop's summary", () => {
    expect(insideMetadata(stop, "pt")).toMatchObject({ title: "ETEC — André Lucas", description: "Primeiro código." });
  });

  it("points canonical at the page itself and lists hreflang alternates", () => {
    expect(insideMetadata(stop, "pt").alternates).toEqual({
      canonical: "/pt/stops/etec",
      languages: { en: "/stops/etec", "pt-BR": "/pt/stops/etec", "x-default": "/stops/etec" },
    });
  });
});
