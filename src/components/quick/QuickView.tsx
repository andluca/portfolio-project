import type { Locale } from "@/content/locales";
import { PAGE_PATHS } from "@/content/pages";
import { profile } from "@/content/profile";
import { ui } from "@/content/ui";
import { localePath } from "@/domain/locale";
import { resolveQuickStats, timeline } from "@/domain/quick";
import { walkStops } from "@/domain/stops";
import { Wordmark } from "../home/Wordmark";
import { LocaleToggle } from "../LocaleToggle";
import { PtHint } from "../PtHint";
import { PixelStrip } from "./PixelStrip";
import { QuickActions } from "./QuickActions";
import { StatTiles } from "./StatTiles";
import { Timeline } from "./Timeline";

/**
 * The 30-second version: a plain HTML page that works without JS (spec §3.4), in the banner's
 * palette like the pages inside the buildings (André, issue 010): ink, white text, red-orange and lime.
 */
export function QuickView({ locale }: { locale: Locale }) {
  const t = ui[locale].quick;
  const home = localePath(locale, "/");
  return (
    <div className="min-h-screen bg-ink text-paper">
      <div className="mx-auto flex max-w-3xl flex-col gap-12 px-5 py-8">
        <header className="flex items-center justify-between gap-4 font-pixel text-sm">
          <a href={home} className="bg-red-orange px-4 py-2 text-ink shadow-[0_4px_0_var(--color-red-orange-deep)]">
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
          <section className="flex flex-col gap-5">
            <p className="font-pixel text-xs tracking-widest text-lime">{t.title}</p>
            <h1>
              <span className="sr-only">{profile.name}</span>
              <Wordmark name={profile.name} />
            </h1>
            <p className="text-[17px] leading-[1.75] text-pretty">{profile.summary[locale]}</p>
          </section>
          <StatTiles stats={resolveQuickStats(profile, walkStops, locale)} label={t.stats} />
          <QuickActions profile={profile} locale={locale} />
          <Timeline stops={timeline(walkStops)} locale={locale} label={t.timeline} />
          <PixelStrip />
        </main>
        <footer className="text-sm">
          {t.longWay}{" "}
          <a href={home} className="text-lime underline underline-offset-4">
            {t.walk}
            <span aria-hidden="true"> →</span>
          </a>
        </footer>
      </div>
    </div>
  );
}
