import type { ReactNode } from "react";
import type { Locale } from "@/content/locales";
import { PAGE_PATHS } from "@/content/pages";
import { profile } from "@/content/profile";
import { quick } from "@/content/quick";
import type { Stop } from "@/content/schema";
import { ui } from "@/content/ui";
import { insidePath } from "@/domain/inside-path";
import { localePath } from "@/domain/locale";
import { history } from "@/domain/quick";
import { siteName } from "@/domain/site-name";
import { formatWhen, walkStops } from "@/domain/stops";
import { ContactActions, contactFor } from "../ContactActions";
import { Wordmark } from "../home/Wordmark";
import { LocaleToggle } from "../LocaleToggle";
import { PtHint } from "../PtHint";
import { WalkingAndre } from "./WalkingAndre";

/**
 * The 30-second version (spec §3.4): a plain HTML page that works without JS, made to be scanned
 * (André, 2026-12-24). The first screen has who he is, how to reach him and what he has built; read
 * only its headings and figures, and it still tells the story. In the banner's palette, like the
 * pages inside the buildings.
 */
export function QuickView({ locale }: { locale: Locale }) {
  const t = ui[locale].quick;
  const contact = contactFor(profile, locale);
  return (
    <div className="min-h-screen bg-ink text-paper">
      <div className="mx-auto flex max-w-5xl flex-col gap-10 px-5 py-6 sm:px-8">
        <header className="flex items-center justify-between gap-4 font-pixel text-xs sm:text-sm">
          <a href={localePath(locale, PAGE_PATHS.home)} className="px-3 py-1.5 text-lime outline-2 outline-lime">
            <span aria-hidden="true">▶ </span>
            {t.walk}
          </a>
          {/* On a light plate, like the site header's. */}
          <span className="flex flex-wrap items-center justify-end gap-3 text-ink *:bg-paper/90 *:px-2 *:py-1">
            <PtHint locale={locale} path={PAGE_PATHS.quick} />
            <LocaleToggle locale={locale} path={PAGE_PATHS.quick} />
          </span>
        </header>

        <main className="flex flex-col gap-12">
          <section className="flex flex-col gap-x-12 gap-y-6 lg:flex-row lg:items-center">
            <h1 className="shrink-0">
              <span className="sr-only">{profile.name}</span>
              <Wordmark name={profile.name} />
            </h1>
            <div className="flex flex-col gap-4">
              <p className="text-2xl font-bold leading-snug text-white sm:text-3xl">
                {quick.headline.map((sentence) => (
                  <span key={sentence.en} className="block text-pretty">
                    {sentence[locale]}
                  </span>
                ))}
              </p>
              <p className="text-sm leading-relaxed text-lime-light">{quick.facts[locale]}</p>
              <nav aria-label={t.actions} className="mt-1">
                <ContactActions contact={contact} locale={locale} />
              </nav>
            </div>
          </section>

          <Section title={t.wins}>
            <ul className="grid gap-5 md:grid-cols-3">
              {quick.wins.map(({ stop, value, unit, text, site }, index) => (
                <li
                  key={value.en}
                  className={`flex flex-col gap-3 border-2 p-5 ${index === 0 ? "border-red-orange shadow-[4px_4px_0_var(--color-red-orange-deep)]" : "border-lime shadow-[4px_4px_0_var(--color-lime)]"}`}
                >
                  <h3 className="flex flex-col gap-1.5">
                    <span className={`font-pixel text-3xl leading-none ${index === 0 ? "text-red-orange" : "text-lime"}`}>{value[locale]}</span>{" "}
                    <span className="font-bold leading-snug text-white">{unit[locale]}</span>
                  </h3>
                  <p className="text-sm leading-relaxed">{text[locale]}</p>
                  <p className="mt-auto flex flex-wrap gap-x-5 gap-y-2 pt-1 text-sm text-lime-light">
                    <a href={insidePath(stop, locale)} className="underline underline-offset-4 hover:text-lime">
                      {t.see}
                    </a>
                    {site && (
                      <a href={site} className="underline underline-offset-4 hover:text-lime">
                        {siteName(site)}
                        <span aria-hidden="true"> ↗</span>
                      </a>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          </Section>

          <Section title={t.work}>
            <History stops={history(walkStops, "work")} locale={locale} />
          </Section>
          <Section title={t.education}>
            <History stops={history(walkStops, "education")} locale={locale} />
          </Section>
          <Section title={t.stack}>
            <ul className="flex flex-wrap gap-2 text-sm">
              {quick.stack.map((tool) => (
                <li key={tool} className="border border-current px-2.5 py-1">
                  {tool}
                </li>
              ))}
            </ul>
          </Section>
          <Section title={t.closing}>
            <ContactActions contact={contact} locale={locale} />
          </Section>
        </main>
      </div>
      <WalkingAndre />
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-pixel text-lg text-white">{title}</h2>
      {children}
    </section>
  );
}

/** Role first, then where and when, then what came of it: what a recruiter looks for, in the order they look. */
function History({ stops, locale }: { stops: readonly Stop[]; locale: Locale }) {
  return (
    <ol className="flex flex-col divide-y divide-paper/15 border-t border-paper/15">
      {stops.map((stop) => (
        <li key={stop.id} className="grid gap-x-8 gap-y-1.5 py-4 md:grid-cols-[19rem_1fr]">
          <div>
            <h3 className="font-bold text-white">
              <a href={insidePath(stop.id, locale)} className="hover:text-lime">
                {stop.org}
              </a>
            </h3>
            <p className="text-sm text-amber">{stop.role[locale]}</p>
            <p className="text-xs leading-relaxed text-lime-light">{formatWhen(stop, locale)}</p>
          </div>
          <p className="leading-relaxed md:pt-0.5">{stop.result?.[locale]}</p>
        </li>
      ))}
    </ol>
  );
}
