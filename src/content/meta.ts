import type { Locale } from "./locales";
import type { PageId } from "./pages";

type PageMeta = { title: string; description: string };

/** Page titles and descriptions. Draft copy, refined hands-on later. */
export const pageMeta: Record<Locale, Record<PageId, PageMeta>> = {
  en: {
    home: {
      title: "André Lucas — Software & AI engineer",
      description: "I build AI products, and I lead the people who build them with me. Walk my career in pixel art.",
    },
    quick: {
      title: "André Lucas — Software & AI engineer, in 30 seconds",
      description: "What I've built, where I've worked and how to reach me: co-founder of EvidenceOne, software and AI engineer.",
    },
  },
  pt: {
    home: {
      title: "André Lucas — Engenheiro de software e IA",
      description: "Construo produtos com IA e lidero quem constrói comigo. Percorra minha carreira em pixel art.",
    },
    quick: {
      title: "André Lucas — Engenheiro de software e IA, em 30 segundos",
      description: "O que construí, onde trabalhei e como falar comigo: cofundador da EvidenceOne, engenheiro de software e IA.",
    },
  },
};
