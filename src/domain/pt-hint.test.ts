import { describe, expect, it } from "vitest";
import { prefersPortuguese } from "./pt-hint";

// Issue 005, step 3. Spec §2.2: on an EN page, a browser that prefers Portuguese gets a one-time
// "Ver em português?" hint. "Prefers" means Portuguese ranks above English in navigator.languages.

describe("prefersPortuguese", () => {
  it.each([
    { languages: ["pt-BR", "en-US"], expected: true, why: "Portuguese first" },
    { languages: ["pt"], expected: true, why: "Portuguese only" },
    { languages: ["es-ES", "pt-PT", "en"], expected: true, why: "Portuguese above English, after another language" },
    { languages: ["PT-br"], expected: true, why: "tags are case-insensitive" },
    { languages: ["en-US", "pt-BR"], expected: false, why: "English above Portuguese" },
    { languages: ["es-ES", "fr"], expected: false, why: "no Portuguese at all" },
    { languages: [], expected: false, why: "no languages reported" },
    { languages: ["ptx"], expected: false, why: "a tag that only starts with pt" },
  ])("is $expected when $why", ({ languages, expected }) => {
    expect(prefersPortuguese(languages)).toBe(expected);
  });
});
