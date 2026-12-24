import type { Locale } from "@/content/locales";
import { PAGE_PATHS } from "@/content/pages";
import { ui } from "@/content/ui";
import { localePath } from "@/domain/locale";
import { LocaleToggle } from "./LocaleToggle";
import { PtHint } from "./PtHint";

type Props = {
  locale: Locale;
  path: string;
  /** Where on this page the ways to reach him are. */
  contactHref: string;
};

/**
 * The header that stays on screen over the banner and the walk (spec §3.1): Quick view, Contact
 * (an in-page link, so it works without JS), the language toggle, and the PT hint on EN pages.
 */
export function SiteHeader({ locale, path, contactHref }: Props) {
  const t = ui[locale].header;
  return (
    // On the right side only from lg up: the walk's card sits beside it, and the PT hint wraps instead of reaching it.
    // Each item sits on a light plate, so it reads over the sky, the dark stop sections and the building pages alike.
    <header className="fixed right-0 top-0 z-20 flex w-full lg:w-[32rem] flex-wrap items-center justify-end gap-x-3 gap-y-2 px-5 py-4 font-pixel text-sm text-ink *:bg-paper/90 *:px-2 *:py-1 sm:px-16">
      <PtHint locale={locale} path={path} />
      <a href={localePath(locale, PAGE_PATHS.quick)}>
        <span aria-hidden="true">≡ </span>
        {t.quickView}
      </a>
      <a href={contactHref}>{t.contact}</a>
      <LocaleToggle locale={locale} path={path} />
    </header>
  );
}
