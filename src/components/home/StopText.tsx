import type { Locale } from "@/content/locales";
import { ui } from "@/content/ui";
import type { StopView } from "@/domain/stop-view";

/**
 * What a stop says, in the markup both its dialog and the HTML list use, so the two match by
 * construction (spec §3.2, HTML parity).
 */
type Props = { view: StopView; locale: Locale };

/** The short read: name, dates, role, summary and the numbers. Compact, the dates sit beside the name. */
export function StopSummary({ view, locale, headingId, heading: Heading, isCompact = false }: Props & { headingId: string; heading: "h2" | "h3"; isCompact?: boolean }) {
  return (
    <>
      <div className={isCompact ? "flex flex-wrap items-baseline gap-x-4" : "contents"}>
        <Heading id={headingId} className="font-pixel text-2xl text-amber">
          {view.name}
        </Heading>
        <p className="text-xs text-muted">{view.when}</p>
      </div>
      <p className="text-sm text-amber">{view.role}</p>
      <p className={isCompact ? "leading-relaxed" : "text-[15px] leading-relaxed"}>{view.summary}</p>
      {view.stats.length > 0 && (
        <ul aria-label={ui[locale].dialog.stats} className="grid grid-cols-3 gap-x-4">
          {view.stats.map((stat) => (
            <li key={stat.label} className="flex flex-col">
              <span className="font-pixel text-xl">{stat.value}</span> <span className="text-xs text-muted">{stat.label}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
