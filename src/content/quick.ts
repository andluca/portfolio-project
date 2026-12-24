import type { z } from "zod";
import { QuickSchema } from "./schema";

/**
 * The quick view (spec §3.4), written to be scanned: a recruiter's first look lasts seconds and
 * lands on headings, titles and numbers, so each of them says something on its own. What a stop
 * says there is its `result` (content/stops); a stop without one isn't in it.
 */
const raw = {
  /** One sentence to a line. */
  headline: [
    { en: "I build AI products.", pt: "Construo produtos com IA." },
    { en: "And I lead the people who build them with me.", pt: "E lidero quem constrói comigo." },
  ],
  facts: {
    en: "software & AI engineer · co-founder of EvidenceOne · computer science at Unicamp · Brazil, remote",
    pt: "engenheiro de software e IA · cofundador da EvidenceOne · computação na Unicamp · Campinas, remoto",
  },
  wins: [
    {
      stop: "evidenceone",
      value: { en: "1,000", pt: "1.000" },
      unit: { en: "users on EvidenceOne, my product", pt: "usuários na EvidenceOne, meu produto" },
      text: {
        en: "An AI assistant that answers doctors' questions with its sources cited. I co-founded it, built it from zero and lead its engineering.",
        pt: "Um assistente de IA que responde dúvidas de médicos citando as fontes. Cofundei, construí do zero e lidero a engenharia.",
      },
      site: "https://www.evidence1.com",
    },
    {
      stop: "doctor-assistant",
      value: { en: "manual→app", pt: "manual→app" },
      unit: { en: "the payments of Doctor Assistant", pt: "os pagamentos do Doctor Assistant" },
      text: {
        en: "My project: sales went through a person and a bank transfer, and now a doctor can subscribe alone. I rescued an unfinished module and trained a junior developer on it.",
        pt: "Projeto meu: as vendas passavam por um vendedor e um Pix, e agora o médico pode assinar sozinho. Resgatei um módulo inacabado e treinei um dev júnior nele.",
      },
      site: "https://doctorassistant.ai",
    },
    {
      stop: "doctor-assistant",
      value: { en: "22→0", pt: "22→0" },
      unit: { en: "stuck clinical reports a week", pt: "relatórios clínicos travados por semana" },
      text: {
        en: "The reliability of Doctor Assistant: 1.1 million events published without a failure, and a platform that reproduces each bug before its fix ships.",
        pt: "A confiabilidade do Doctor Assistant: 1,1 milhão de eventos sem nenhuma falha, e uma plataforma que reproduz cada bug antes de a correção sair.",
      },
    },
  ],
  stack: ["TypeScript", "Python", "Node.js", "NestJS", "FastAPI", "React", "Next.js", "PostgreSQL", "RabbitMQ", "AWS", "Docker", "LLM", "RAG"],
} satisfies z.input<typeof QuickSchema>;

export const quick = QuickSchema.parse(raw);
