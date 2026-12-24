import type { CSSProperties } from "react";
import type { Locale } from "@/content/locales";
import { profile } from "@/content/profile";
import { ui } from "@/content/ui";
import type { InsideView } from "@/domain/inside";
import type { Interior } from "@/scene/interior";
import { ContactFooter } from "../ContactFooter";
import { SiteHeader } from "../SiteHeader";
import { BlockReveal } from "./BlockReveal";
import { InsideSheet, LIME } from "./InsideSheet";
import { InteriorArt, walkInMs } from "./InteriorArt";
import { WayBack } from "./WayBack";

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

/**
 * The page inside a stop's building (spec §3.6), in the banner's palette (André, issue 010): the
 * room stays on top while the text, a sheet, slides over it (André, 2026-12-23: pulled up to read,
 * down to see the room): its own site if it has one, the highlights and the story.
 */
export function StopPage({ view, interior, locale }: { view: InsideView; interior: Interior; locale: Locale }) {
  const t = ui[locale].inside;
  return (
    <WayBack href={view.back}>
      <SiteHeader locale={locale} path={`/stops/${view.id}`} />
      <main className="bg-ink text-paper">
        {/* The room holds still under the sheet. The top padding clears the fixed header, which wraps to two rows on phones. */}
        <div className="sticky top-0 flex justify-center border-b-[6px] border-red-orange bg-ink pt-28 sm:pt-20">
          <InteriorArt interior={interior} />
        </div>
        <InsideSheet view={view} locale={locale} walkInMs={walkInMs(interior)}>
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
        </InsideSheet>
      </main>
      <ContactFooter profile={profile} locale={locale} />
      <BlockReveal walkInMs={walkInMs(interior)} />
    </WayBack>
  );
}
