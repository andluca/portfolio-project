import type { Locale } from "@/content/locales";
import { PAGE_PATHS, type PageId } from "@/content/pages";
import { ui } from "@/content/ui";
import { localePath } from "@/domain/locale";
import { LocaleToggle } from "./LocaleToggle";
import { PtHint } from "./PtHint";

/**
 * The header that stays on screen over the banner and the walk (spec §3.1): Quick view, Contact
 * (the `#contact` footer, so it works without JS), the language toggle, and the PT hint on EN pages.
 */
export function SiteHeader({ locale, page }: { locale: Locale; page: PageId }) {
  const t = ui[locale].header;
  return (
    <header className="fixed inset-x-0 top-0 z-20 flex flex-wrap items-center justify-end gap-x-6 gap-y-2 px-5 py-4 font-pixel text-sm text-paper sm:px-16">
      <PtHint locale={locale} page={page} />
      <a href={localePath(locale, PAGE_PATHS.quick)}>
        <span aria-hidden="true">≡ </span>
        {t.quickView}
      </a>
      <a href="#contact">{t.contact}</a>
      <LocaleToggle locale={locale} page={page} />
    </header>
  );
}
