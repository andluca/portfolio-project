export const LOCALES = ["en", "pt"] as const;
export type Locale = (typeof LOCALES)[number];

/** The default locale is served without a path prefix. */
export const DEFAULT_LOCALE: Locale = "en";
