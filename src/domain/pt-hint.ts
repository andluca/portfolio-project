/** localStorage key set once the visitor has dismissed the PT hint or switched locale. */
export const PT_HINT_STORAGE_KEY = "pt-hint-done";

function primaryLanguage(tag: string): string {
  return tag.split("-")[0].toLowerCase();
}

/** True when Portuguese ranks above English in the browser's languages (spec §2.2). */
export function prefersPortuguese(languages: readonly string[]): boolean {
  const first = languages.map(primaryLanguage).find((language) => language === "pt" || language === "en");
  return first === "pt";
}
