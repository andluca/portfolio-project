import Link from "next/link";
import type { CSSProperties } from "react";
import type { Locale } from "@/content/locales";
import { profile } from "@/content/profile";
import { ui } from "@/content/ui";
import type { InsideView } from "@/domain/inside";
import type { Interior } from "@/scene/interior";
import { ContactFooter } from "../ContactFooter";
import { SiteHeader } from "../SiteHeader";
import { BackToWalk } from "./BackToWalk";
import { BlockReveal } from "./BlockReveal";
import { InteriorArt, walkInMs } from "./InteriorArt";
import { SheetHandle } from "./SheetHandle";
import { WayBack } from "./WayBack";
import { COMING_IN_MS } from "@/scene/going-in";



/** Highlights with a word longer than this sit two by two on wide screens; shorter ones, all in a row. */
const WIDE_WORD = 8;
const MAX_IN_A_ROW = 4;

/**
 * The highlights' columns and their values' size (.highlights in globals.css), from the longest word
 * of any value (a word can't wrap): all in one row when they're short, two by two when one is long,
 * so a row never ends with a tile alone.
 */
function highlightGrid(values: readonly string[]): CSSProperties {
  const longest = Math.max(...values.flatMap((value) => value.split(/\s+/).map((word) => word.length)));
  const columns = longest > WIDE_WORD ? 2 : Math.min(MAX_IN_A_ROW, values.length);
  return { "--longest": longest, "--columns": columns } as CSSProperties;
}

/** Banner-button looks (spec §3.1): red-orange with its deep edge, or ink outlined in lime. */
const RED = "bg-red-orange text-ink shadow-[0_4px_0_var(--color-red-orange-deep)]";
const LIME = "bg-ink text-lime outline-2 outline-lime";

/**
 * The page inside a stop's building (spec §3.6), in the banner's palette (André, issue 010): the
 * room stays on top while the text, a sheet, slides over it (André, 2026-12-23: pulled up to read,
 * down to see the room). The sheet says where the stop is, its name in the wordmark's colors, the
 * role and dates, its own site if it has one, the highlights, the story, and the way back to the walk or on to the next building.
 */
export function StopPage({ view, interior, locale }: { view: InsideView; interior: Interior; locale: Locale }) {
  const t = ui[locale].inside;
  // Arriving through the transition, the cue waits for the blocks to clear and André to walk in.
  const arrival = { "--arrive-after": `${COMING_IN_MS + walkInMs(interior)}ms` } as CSSProperties;
  return (
    <WayBack href={view.back}>
      <SiteHeader locale={locale} path={`/stops/${view.id}`} />
      <main className="bg-ink text-paper">
        {/* The room holds still under the sheet. The top padding clears the fixed header, which wraps to two rows on phones. */}
        <div className="sticky top-0 flex justify-center border-b-[6px] border-red-orange bg-ink pt-28 sm:pt-20">
          <InteriorArt interior={interior} />
        </div>
        <article aria-labelledby="inside-name" className="arrive-sheet relative z-10 border-t-[6px] border-lime bg-ink" style={arrival}>
          <SheetHandle label={t.pull} />
          <div className="mx-auto flex min-h-svh max-w-[68ch] flex-col px-6 pb-24 pt-14">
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
          {view.site && (
            <a href={view.site.href} className={`mt-7 self-start px-5 py-3 font-pixel text-sm ${LIME}`}>
              {t.visit.replace("{site}", view.site.name)}
              <span aria-hidden="true"> ↗</span>
            </a>
          )}
          {view.highlights.length > 0 && (
            // The longest word of any value sets the columns and the values' size (.highlights).
            <ul aria-label={t.highlights} className="highlights mt-11 grid gap-3.5" style={highlightGrid(view.highlights.map(({ value }) => value))}>
              {view.highlights.map(({ value, label }, index) => (
                // The first highlight leads, on red-orange; the rest are outlined in lime.
                <li
                  key={`${value}-${label}`}
                 
                  className={`flex min-w-0 flex-col gap-2 border-2 p-3.5 [container-type:inline-size] ${index === 0 ? "border-red-orange bg-red-orange text-ink shadow-[4px_4px_0_var(--color-red-orange-deep)]" : "border-lime shadow-[4px_4px_0_var(--color-lime)]"}`}
                >
                  <span className={`highlight-value font-pixel leading-tight ${index === 0 ? "" : "text-white"}`}>{value}</span>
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
            <BackToWalk href={view.back} className={`px-5 py-3 ${RED}`}>
              <span aria-hidden="true">◀ </span>
              {t.back}
            </BackToWalk>
            {view.next && (
              <Link href={view.next.path} className={`px-5 py-3 ${LIME}`}>
                {t.next.replace("{name}", view.next.name)}
                <span aria-hidden="true"> ▶</span>
              </Link>
            )}
          </nav>
          </div>
        </article>
      </main>
      <ContactFooter profile={profile} locale={locale} />
      <BlockReveal walkInMs={walkInMs(interior)} />
    </WayBack>
  );
}
