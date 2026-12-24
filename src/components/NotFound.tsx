import type { Locale } from "@/content/locales";
import { PAGE_PATHS } from "@/content/pages";
import { ui } from "@/content/ui";
import { htmlLang, localePath } from "@/domain/locale";
import { ActionLink } from "./ActionLink";
import { WalkingAndre } from "./quick/WalkingAndre";

/**
 * An address with nothing at it, in the quick view's look: what happened and the way to the walk,
 * André walking along the foot. An address outside every route has no language, so it says it in
 * each of them.
 */
export function NotFound({ locales }: { locales: readonly Locale[] }) {
  return (
    <div className="flex min-h-svh flex-col bg-ink text-paper">
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-10 px-6 py-10">
        <p aria-hidden="true" className="wordmark-text font-pixel text-8xl">
          404
        </p>
        {/* Side by side when there are two and there's room, so André's line stays on a short screen. */}
        <div className="grid auto-cols-fr gap-10 sm:grid-flow-col">
          {locales.map((locale) => {
            const { title, text, home } = ui[locale].notFound;
            return (
              <section key={locale} lang={htmlLang(locale)} className="flex flex-col items-start gap-4">
                <h1 className="font-pixel text-2xl text-amber">{title}</h1>
                <p>{text}</p>
                <ActionLink href={localePath(locale, PAGE_PATHS.home)} isLead>
                  {home}
                </ActionLink>
              </section>
            );
          })}
        </div>
      </main>
      <WalkingAndre />
    </div>
  );
}
