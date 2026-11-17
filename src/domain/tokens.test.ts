import { describe, expect, it } from "vitest";
import { toCssVars } from "./tokens";

describe("toCssVars", () => {
  it("turns each palette token into a --palette-* custom property", () => {
    expect(toCssVars({ ink: "#111111", amber: "#ffaa00" })).toEqual({
      "--palette-ink": "#111111",
      "--palette-amber": "#ffaa00",
    });
  });

  it("converts camelCase names to kebab-case", () => {
    expect(toCssVars({ skyHigh: "#000000" })).toEqual({ "--palette-sky-high": "#000000" });
  });

  it("returns nothing for an empty palette", () => {
    expect(toCssVars({})).toEqual({});
  });
});
