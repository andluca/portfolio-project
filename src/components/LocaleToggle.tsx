"use client";

import type { Locale } from "@/content/locales";
import { PAGE_PATHS, type PageId } from "@/content/pages";
import { ui } from "@/content/ui";
import { htmlLang, localePath, otherLocale } from "@/domain/locale";
import { markPtHintDone } from "./pt-hint-memory";

/**
 * Link to the same page in the other locale, announced in that locale's language. Following it
 * counts as an answer to the PT hint, so the hint doesn't come back.
 */
export function LocaleToggle({ locale, page }: { locale: Locale; page: PageId }) {
  const other = otherLocale(locale);
  return (
    // A plain <a>: switching locale crosses root layouts, which is a full page load anyway.
    <a
      className="underline underline-offset-4"
      href={localePath(other, PAGE_PATHS[page])}
      lang={htmlLang(other)}
      hrefLang={htmlLang(other)}
      onClick={markPtHintDone}
    >
      {ui[locale].localeSwitch[other]}
    </a>
  );
}
