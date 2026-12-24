import { describe, expect, it } from "vitest";
import { wordmark } from "./wordmark";

describe("wordmark", () => {
  it("refuses a letter it has no glyph for, instead of leaving a hole in the name", () => {
    expect(() => wordmark(["Q"])).toThrow(/Q/);
  });
});
