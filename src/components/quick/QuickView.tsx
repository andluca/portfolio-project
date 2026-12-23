import type { Locale } from "@/content/locales";
import { PAGE_PATHS } from "@/content/pages";
import { profile } from "@/content/profile";
import { ui } from "@/content/ui";
import { localePath } from "@/domain/locale";
import { resolveQuickStats, timeline } from "@/domain/quick";
import { walkStops } from "@/domain/stops";
import { LocaleToggle } from "../LocaleToggle";
import { PtHint } from "../PtHint";
import { PixelStrip } from "./PixelStrip";
import { QuickActions } from "./QuickActions";
import { StatTiles } from "./StatTiles";
import { Timeline } from "./Timeline";

/** The 30-second version: a plain HTML page that works without JS (spec §3.4). */
export function QuickView({ locale }: { locale: Locale }) {
  const t = ui[locale].quick;
  const home = localePath(locale, "/");
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-10 px-5 py-8">
      <header className="flex items-center justify-between gap-4 font-pixel text-sm">
        <a href={home}>
          <span aria-hidden="true">▶ </span>
          {t.walk}
        </a>
        <span className="flex flex-wrap items-center justify-end gap-4">
          <PtHint locale={locale} path={PAGE_PATHS.quick} />
          <LocaleToggle locale={locale} path={PAGE_PATHS.quick} />
        </span>
      </header>
      <main className="flex flex-col gap-10">
        <section className="flex flex-col gap-4">
          <p className="font-pixel text-sm">{t.title}</p>
          <h1 className="font-pixel text-4xl">{profile.name}</h1>
          <p className="text-base leading-relaxed">{profile.summary[locale]}</p>
        </section>
        <StatTiles stats={resolveQuickStats(profile, walkStops, locale)} label={t.stats} />
        <QuickActions profile={profile} locale={locale} />
        <Timeline stops={timeline(walkStops)} locale={locale} label={t.timeline} />
        <PixelStrip />
      </main>
      <footer className="text-sm">
        {t.longWay}{" "}
        <a href={home} className="underline underline-offset-4">
          {t.walk}
          <span aria-hidden="true"> →</span>
        </a>
      </footer>
    </div>
  );
}
