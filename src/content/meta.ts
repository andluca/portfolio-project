import type { Locale } from "./locales";
import type { PageId } from "./pages";

type PageMeta = { title: string; description: string; heading: string };

/** Draft copy for the bootstrap placeholders; refined hands-on later. */
export const pageMeta: Record<Locale, Record<PageId, PageMeta>> = {
  en: {
    home: {
      title: "André Lucas — Software engineer",
      description: "A pixel horizon walk through André Lucas's career.",
      heading: "André Lucas",
    },
    quick: {
      title: "André Lucas — The 30-second version",
      description: "André Lucas's career in 30 seconds.",
      heading: "The 30-second version",
    },
  },
  pt: {
    home: {
      title: "André Lucas — Engenheiro de software",
      description: "Uma caminhada em pixel art pela carreira de André Lucas.",
      heading: "André Lucas",
    },
    quick: {
      title: "André Lucas — A versão de 30 segundos",
      description: "A carreira de André Lucas em 30 segundos.",
      heading: "A versão de 30 segundos",
    },
  },
};

/** Label of the link that switches to each locale, written in that locale. */
export const localeSwitchLabel: Record<Locale, string> = {
  en: "English",
  pt: "Português",
};
