import { describe, expect, it } from "vitest";
import { alternates, htmlLang, localePath, otherLocale } from "./locale";

describe("htmlLang", () => {
  it("maps each locale to its BCP 47 tag", () => {
    expect(htmlLang("en")).toBe("en");
    expect(htmlLang("pt")).toBe("pt-BR");
  });
});

describe("localePath", () => {
  it("leaves English paths unprefixed", () => {
    expect(localePath("en", "/")).toBe("/");
    expect(localePath("en", "/quick")).toBe("/quick");
  });

  it("prefixes Portuguese paths with /pt", () => {
    expect(localePath("pt", "/")).toBe("/pt");
    expect(localePath("pt", "/quick")).toBe("/pt/quick");
  });
});

describe("alternates", () => {
  it("lists the page in every locale plus an English x-default", () => {
    expect(alternates("/quick")).toEqual({
      en: "/quick",
      "pt-BR": "/pt/quick",
      "x-default": "/quick",
    });
  });
});

describe("otherLocale", () => {
  it("switches between English and Portuguese", () => {
    expect(otherLocale("en")).toBe("pt");
    expect(otherLocale("pt")).toBe("en");
  });
});
