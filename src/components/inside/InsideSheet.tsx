import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { Locale } from "@/content/locales";
import { ui } from "@/content/ui";
import type { InsideView } from "@/domain/inside";
import { COMING_IN_MS } from "@/scene/going-in";
import { BackToWalk } from "./BackToWalk";
import { SheetHandle } from "./SheetHandle";

/** Banner-button looks (spec §3.1): red-orange with its deep edge, or ink outlined in lime. */
export const RED = "bg-red-orange text-ink shadow-[0_4px_0_var(--color-red-orange-deep)]";
export const LIME = "bg-ink text-lime outline-2 outline-lime";

/**
 * The sheet a building's page is written on (spec §3.6), sliding over what's on top: where the stop
 * is, its name in the wordmark's colors, the role and dates, what the page has to say, and the way
 * back to the walk or on to the next building.
 */
export function InsideSheet({ view, locale, walkInMs, children }: { view: InsideView; locale: Locale; walkInMs: number; children: ReactNode }) {
  const t = ui[locale].inside;
  // Arriving through the transition, the cue waits for the blocks to clear and André to walk in.
  const arrival = { "--arrive-after": `${COMING_IN_MS + walkInMs}ms` } as CSSProperties;
  return (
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
        {children}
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
  );
}
