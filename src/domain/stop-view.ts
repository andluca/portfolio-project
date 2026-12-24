import type { Locale } from "@/content/locales";
import type { Stop } from "@/content/schema";
import { ui } from "@/content/ui";
import { insidePath } from "./inside-path";
import { formatWhen, stopName } from "./stops";

/** Everything a stop says, in one locale: what the dialog and the HTML list both show. */
export type StopView = {
  id: string;
  kind: Stop["kind"];
  name: string;
  when: string;
  role: string;
  summary: string;
  /** The Next stop's invitation in words, where its actions aren't. */
  details?: string;
  stats: readonly { value: string; label: string }[];
  /** The page inside its building, for a stop that has one (spec §3.6). */
  inside?: string;
};

/** One stop's text. The Next stop is named as the invitation it is (spec §3.3). */
export function stopView(stop: Stop, locale: Locale): StopView {
  const name = stopName(stop, locale) ?? (stop.kind === "next" ? ui[locale].next.title : stop.role[locale]);
  return {
    id: stop.id,
    kind: stop.kind,
    name,
    when: formatWhen(stop, locale),
    role: stop.role[locale],
    summary: stop.summary[locale],
    ...(stop.details && { details: stop.details[locale] }),
    stats: (stop.stats ?? []).map((stat) => ({ value: stat.value[locale], label: stat.label[locale] })),
    ...(stop.inside && { inside: insidePath(stop.id, locale) }),
  };
}
