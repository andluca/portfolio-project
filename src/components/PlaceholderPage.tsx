import type { Locale } from "@/content/locales";
import { localeSwitchLabel, pageMeta } from "@/content/meta";
import { PAGE_PATHS, type PageId } from "@/content/pages";
import { htmlLang, localePath, otherLocale } from "@/domain/locale";

/** Stand-in page for the bootstrap; each route gets its real component in later issues. */
export function PlaceholderPage({ locale, page }: { locale: Locale; page: PageId }) {
  const other = otherLocale(locale);
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8">
      <h1 className="font-pixel text-3xl">{pageMeta[locale][page].heading}</h1>
      {/* A plain <a>: switching locale crosses root layouts, which is a full page load anyway. */}
      <a
        className="underline"
        href={localePath(other, PAGE_PATHS[page])}
        lang={htmlLang(other)}
        hrefLang={htmlLang(other)}
      >
        {localeSwitchLabel[other]}
      </a>
    </main>
  );
}
