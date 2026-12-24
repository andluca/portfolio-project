import { ProfileSchema } from "./schema";

/** Who he is and where to reach him. */
export const profile = ProfileSchema.parse({
  name: "André Lucas",
  role: {
    en: "software & AI engineer · co-founder of EvidenceOne",
    pt: "engenheiro de software e IA · cofundador da EvidenceOne",
  },
  email: "contact.andreloubet@gmail.com",
  links: {
    linkedin: { href: "https://www.linkedin.com/in/andrelucasti/" },
    github: { href: "https://github.com/andluca" },
  },
  resume: {
    en: { href: "/resume/andre-lucas-en.pdf" },
    pt: { href: "/resume/andre-lucas-pt.pdf" },
  },
});
