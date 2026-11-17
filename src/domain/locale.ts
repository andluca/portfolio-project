import { DEFAULT_LOCALE, LOCALES, type Locale } from "@/content/locales";

const HTML_LANG: Record<Locale, string> = { en: "en", pt: "pt-BR" };

export function htmlLang(locale: Locale): string {
  return HTML_LANG[locale];
}

export function localePath(locale: Locale, path: string): string {
  if (locale === DEFAULT_LOCALE) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

export function alternates(path: string): Record<string, string> {
  const byLang = Object.fromEntries(LOCALES.map((l) => [htmlLang(l), localePath(l, path)]));
  return { ...byLang, "x-default": localePath(DEFAULT_LOCALE, path) };
}

/** The locale the language toggle switches to. */
export function otherLocale(locale: Locale): Locale {
  return LOCALES.find((l) => l !== locale) ?? DEFAULT_LOCALE;
}
