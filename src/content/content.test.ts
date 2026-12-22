import { describe, expect, it } from "vitest";
import { ALLOWLIST } from "./allowlist";
import { profile } from "./profile";
import { EMPHASES, STOP_KINDS } from "./schema";
import { stopEntries } from "./stops";
import { ui } from "./ui";

/**
 * Proper nouns that aren't organizations: technologies, places, field names.
 * A new capitalized word in content must be on the allowlist or here, so every name is a decision.
 */
const GLOSSARY = [
  "AI", "IA", "API", "APIs", "B2B", "BSc", "DDD", "FIFO", "LLM", "LLMs", "RAG", "SDK",
  "TypeScript", "Node.js", "React", "Next.js", "Python", "NestJS", "FastAPI",
  "REST", "Monorepo", "Event-driven", "Micro-frontends", "Transactional", "Idempotency", "Reliability",
  "Campinas", "Brazil", "Bachelor", "Computer", "Science", "University", "Universidade", "Estadual",
  "Ciência", "Computação", "André", "Lucas", "Code",
  // Trabalho de Conclusão de Curso: the generic Brazilian term for a final project, not a name.
  "TCC",
];

type Pair = { en: unknown; pt: unknown };

function isPair(value: unknown): value is Pair {
  return Boolean(value) && typeof value === "object" && "en" in value! && "pt" in value!;
}

/** Every `{ en, pt }` pair anywhere inside a value. */
function localizedPairs(value: unknown): Pair[] {
  if (!value || typeof value !== "object") return [];
  return [...(isPair(value) ? [value] : []), ...Object.values(value).flatMap(localizedPairs)];
}

/** Every key path in an object, with array lengths, so two locales can be compared by shape. */
function shape(value: unknown, path = ""): string[] {
  if (Array.isArray(value)) return [`${path}[${value.length}]`];
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([k, v]) => shape(v, path ? `${path}.${k}` : k));
  }
  return [path];
}

/** Capitalized words that don't start a sentence, i.e. the candidates for names. */
function properNouns(text: string): string[] {
  return text.match(/(?<![.:!?]\s|^)(?<![\p{L}\d])\p{Lu}[\p{L}\d.+-]*[\p{L}\d]/gu) ?? [];
}

function allText(): string[] {
  const pairs = localizedPairs([stopEntries, profile]);
  const strings = pairs.flatMap(({ en, pt }) => [en, pt]).filter((v): v is string => typeof v === "string");
  return [...strings, ...stopEntries.flatMap((s) => s.tags)];
}

describe("content", () => {
  it("gives every stop a known kind and emphasis", () => {
    for (const stop of stopEntries) {
      expect(STOP_KINDS).toContain(stop.kind);
      expect(EMPHASES).toContain(stop.emphasis);
    }
  });

  it("uses unique stop ids", () => {
    const ids = stopEntries.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  describe("EN/PT parity", () => {
    it("has the same UI string keys in both locales", () => {
      expect(shape(ui.pt)).toEqual(shape(ui.en));
    });

    it("fills every localized field of stops and profile in both locales", () => {
      const pairs = localizedPairs([stopEntries, profile]);
      expect(pairs.length).toBeGreaterThan(0);
      for (const { en, pt } of pairs) {
        expect(typeof pt).toBe(typeof en);
        expect(en).toBeTruthy();
        expect(pt).toBeTruthy();
      }
    });
  });

  describe("disclosure", () => {
    it("names only allowlisted organizations as a stop's org", () => {
      for (const stop of stopEntries) {
        if (stop.org) expect(ALLOWLIST).toContain(stop.org);
      }
    });

    it("mentions no name in any text or tag that isn't allowlisted or in the glossary", () => {
      const known = new Set<string>([...ALLOWLIST.flatMap((n) => n.split(" ")), ...GLOSSARY]);
      const unknown = [...new Set(allText().flatMap(properNouns))].filter((w) => !known.has(w));
      expect(unknown).toEqual([]);
    });
  });
});
