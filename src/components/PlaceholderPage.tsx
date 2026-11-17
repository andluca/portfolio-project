import type { Locale } from "@/content/locales";
import { pageMeta } from "@/content/meta";
import type { PageId } from "@/content/pages";
import { LocaleToggle } from "./LocaleToggle";

/** Stand-in page for the bootstrap; each route gets its real component in later issues. */
export function PlaceholderPage({ locale, page }: { locale: Locale; page: PageId }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8">
      <h1 className="font-pixel text-3xl">{pageMeta[locale][page].heading}</h1>
      <LocaleToggle locale={locale} page={page} />
    </main>
  );
}
