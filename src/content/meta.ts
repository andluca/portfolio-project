import type { Locale } from "./locales";
import type { PageId } from "./pages";

type PageMeta = { title: string; description: string };

/** Page titles and descriptions. Draft copy, refined hands-on later. */
export const pageMeta: Record<Locale, Record<PageId, PageMeta>> = {
  en: {
    home: {
      title: "André Lucas — Software & AI engineer",
      description: "A pixel horizon walk through André Lucas's career.",
    },
    quick: {
      title: "André Lucas — The 30-second version",
      description: "André Lucas's career in 30 seconds.",
    },
  },
  pt: {
    home: {
      title: "André Lucas — Engenheiro de software e IA",
      description: "Uma caminhada em pixel art pela carreira de André Lucas.",
    },
    quick: {
      title: "André Lucas — A versão de 30 segundos",
      description: "A carreira de André Lucas em 30 segundos.",
    },
  },
};
