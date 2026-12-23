import Link from "next/link";
import type { Locale } from "@/content/locales";
import { profile } from "@/content/profile";
import { ui } from "@/content/ui";
import type { InsideView } from "@/domain/inside";
import type { Interior } from "@/scene/interior";
import { ContactFooter } from "../ContactFooter";
import { SiteHeader } from "../SiteHeader";
import { BlockReveal } from "./BlockReveal";
import { InteriorArt, walkInMs } from "./InteriorArt";

/** Banner-button looks (spec §3.1): red-orange with its deep edge, or ink outlined in lime. */
const RED = "bg-red-orange text-ink shadow-[0_4px_0_var(--color-red-orange-deep)]";
const LIME = "bg-ink text-lime outline-2 outline-lime";

/**
 * The page inside a stop's building (spec §3.6), in the banner's palette (André, issue 010): the
 * room on top, then where the stop is, its name in the wordmark's colors, the role and dates, the
 * highlights, the story, and the way back to the walk or on to the next building.
 */
export function StopPage({ view, interior, locale }: { view: InsideView; interior: Interior; locale: Locale }) {
  const t = ui[locale].inside;
  return (
    <>
      <SiteHeader locale={locale} path={`/stops/${view.id}`} />
      <main className="bg-ink text-paper">
        {/* The top padding clears the fixed header, which wraps to two rows on phones. */}
        <div className="flex justify-center border-b-[6px] border-red-orange pt-28 sm:pt-20">
          <InteriorArt interior={interior} />
        </div>
        <article aria-labelledby="inside-name" className="mx-auto flex max-w-[68ch] flex-col px-6 pb-24 pt-14">
          <p className="font-pixel text-xs tracking-widest text-lime">
            {view.counter} · {view.place}
          </p>
          <h1 id="inside-name" className="wordmark-text mt-5 font-pixel text-5xl sm:text-7xl">
            {view.name}
          </h1>
          <p className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3">
            <span className={`px-2.5 py-1 font-pixel text-sm ${RED}`}>{view.role}</span>
            <span className="text-white">{view.when}</span>
          </p>
          {view.highlights.length > 0 && (
            <ul aria-label={t.highlights} className="mt-11 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
              {view.highlights.map(({ value, label }, index) => (
                // The first highlight leads, on red-orange; the rest are outlined in lime.
                <li
                  key={`${value}-${label}`}
                  className={`flex flex-col gap-2 border-2 p-3.5 ${index === 0 ? "border-red-orange bg-red-orange text-ink shadow-[4px_4px_0_var(--color-red-orange-deep)]" : "border-lime shadow-[4px_4px_0_var(--color-lime)]"}`}
                >
                  <span className={`font-pixel text-2xl leading-tight ${index === 0 ? "" : "text-white"}`}>{value}</span>
                  <span className={`text-xs leading-snug ${index === 0 ? "" : "text-lime-light"}`}>{label}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-12 flex flex-col gap-5">
            {view.story.map((paragraph) => (
              <p key={paragraph} className="text-[17px] leading-[1.75] text-pretty">
                {paragraph}
              </p>
            ))}
          </div>
          <nav aria-label={ui[locale].hud.dots} className="mt-14 flex flex-wrap justify-between gap-4 font-pixel text-sm">
            <Link href={view.back} className={`px-5 py-3 ${RED}`}>
              <span aria-hidden="true">◀ </span>
              {t.back}
            </Link>
            {view.next && (
              <Link href={view.next.path} className={`px-5 py-3 ${LIME}`}>
                {t.next.replace("{name}", view.next.name)}
                <span aria-hidden="true"> ▶</span>
              </Link>
            )}
          </nav>
        </article>
      </main>
      <ContactFooter profile={profile} locale={locale} />
      <BlockReveal walkInMs={walkInMs(interior)} />
    </>
  );
}
