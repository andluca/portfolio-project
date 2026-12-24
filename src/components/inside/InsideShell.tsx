import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { Locale } from "@/content/locales";
import { profile } from "@/content/profile";
import { ui } from "@/content/ui";
import type { InsideView } from "@/domain/inside";
import { COMING_IN_MS } from "@/scene/going-in";
import { ContactFooter } from "../ContactFooter";
import { SiteHeader } from "../SiteHeader";
import { BackToWalk } from "./BackToWalk";
import { BlockReveal } from "./BlockReveal";
import { SheetHandle } from "./SheetHandle";
import { WayBack } from "./WayBack";

/** Banner-button looks (spec §3.1): red-orange with its deep edge, or ink outlined in lime. */
const RED = "bg-red-orange text-ink shadow-[0_4px_0_var(--color-red-orange-deep)]";
export const LIME = "bg-ink text-lime outline-2 outline-lime";

const longestWord = (name: string) => Math.max(...name.split(" ").map((word) => word.length));

type Props = {
  view: InsideView;
  locale: Locale;
  /** How long André takes to walk in, after the blocks clear. */
  walkInMs: number;
  /** What's on top, held still while the sheet slides over it: the building's room, or the projects' map. */
  scene: ReactNode;
  children: ReactNode;
};

/**
 * What every page inside a building shares (spec §3.6), in the banner's palette (André, issue 010):
 * the way back always in the corner, the scene on top, and the sheet it's written on (André,
 * 2026-12-23: pulled up to read, down to see the room). The sheet says where the stop is, its name in the
 * wordmark's colors, the role and dates, then what the page has to say and the way on to the next
 * building.
 */
export function InsideShell({ view, locale, walkInMs, scene, children }: Props) {
  const t = ui[locale].inside;
  // Arriving through the transition, the cue waits for the blocks to clear and André to walk in.
  const arrival = { "--arrive-after": `${COMING_IN_MS + walkInMs}ms` } as CSSProperties;
  return (
    <WayBack href={view.back}>
      {/* Across from the header, over everything but it; on phones beside the header's second row, and short. */}
      <BackToWalk href={view.back} label={t.back} className={`fixed left-5 top-13 z-20 px-3 py-1.5 font-pixel text-sm sm:left-6 sm:top-4 ${RED}`}>
        <span aria-hidden="true">◀ </span>
        <span className="sm:hidden">{t.backShort}</span>
        <span className="hidden sm:inline">{t.back}</span>
      </BackToWalk>
      <SiteHeader locale={locale} path={`/stops/${view.id}`} contactHref="#contact" />
      <main className="bg-ink text-paper">
        <div className="sticky top-0 border-b-[6px] border-red-orange">{scene}</div>
        <article aria-labelledby="inside-name" className="arrive-sheet relative z-10 border-t-[6px] border-lime bg-ink" style={arrival}>
          <SheetHandle label={t.pull} />
          <div className="mx-auto flex min-h-svh max-w-[68ch] flex-col px-6 pb-24 pt-14">
            <p className="font-pixel text-xs tracking-widest text-lime">
              {view.counter} · {view.place}
            </p>
            <h1 id="inside-name" className="wordmark-text inside-name mt-5 font-pixel" style={{ "--letters": longestWord(view.name) } as CSSProperties}>
              {view.name}
            </h1>
            <p className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-3">
              <span className={`px-2.5 py-1 font-pixel text-sm ${RED}`}>{view.role}</span>
              <span className="text-white">{view.when}</span>
            </p>
            {children}
            {view.next && (
              <Link href={view.next.path} className={`mt-14 self-end px-5 py-3 font-pixel text-sm ${LIME}`}>
                {t.next.replace("{name}", view.next.name)}
                <span aria-hidden="true"> ▶</span>
              </Link>
            )}
          </div>
        </article>
      </main>
      <ContactFooter profile={profile} locale={locale} />
      <BlockReveal walkInMs={walkInMs} />
    </WayBack>
  );
}
