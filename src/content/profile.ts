import { assertStatRefs, ProfileSchema } from "./schema";
import { stopEntries } from "./stops";

/** Draft copy. Placeholder links stay until André sends them (spec OQ10). */
export const profile = assertStatRefs(ProfileSchema.parse({
  name: "André Lucas",
  role: {
    en: "software & AI engineer · co-founder of EvidenceOne",
    pt: "engenheiro de software e IA · cofundador da EvidenceOne",
  },
  summary: {
    en: "Software and AI engineer from Campinas, Brazil, studying computer science at Unicamp. I co-founded EvidenceOne and lead its engineering, and I'm at the core of Doctor Assistant's development.",
    pt: "Engenheiro de software e IA de Campinas, estudando ciência da computação na Unicamp. Cofundei a EvidenceOne, onde lidero a engenharia, e estou no centro do desenvolvimento do Doctor Assistant.",
  },
  email: "contact.andreloubet@gmail.com",
  quickStats: [
    { stop: "evidenceone", stat: 0 },
    { stop: "doctor-assistant", stat: 1 },
    { stop: "doctor-assistant", stat: 2 },
  ],
  links: {
    linkedin: { href: "#linkedin", isPlaceholder: true },
    github: { href: "#github", isPlaceholder: true },
  },
  resume: {
    en: { href: "/resume/andre-lucas-en.pdf", isPlaceholder: true },
    pt: { href: "/resume/andre-lucas-pt.pdf", isPlaceholder: true },
  },
}), stopEntries);
