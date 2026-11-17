import { describe, expect, it } from "vitest";
import { pageMeta } from "@/content/meta";
import { pageMetadata } from "./metadata";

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
