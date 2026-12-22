import type { z } from "zod";
import { StopsSchema } from "./schema";

/**
 * Every stop on the walk. Draft copy, refined hands-on in the design pass.
 * Order here doesn't matter. Read stops through `walkStops` in domain/stops, which orders them by date.
 * Placeholder dates (`isDatePlaceholder`) keep a stop in its best-known position until André confirms them.
 */
const raw = [
  {
    id: "etec",
    org: "ETEC",
    kind: "education",
    emphasis: "regular",
    place: "rio-preto",
    start: "2020",
    end: "2022",
    isDatePlaceholder: true,
    role: { en: "technician in systems development", pt: "técnico em desenvolvimento de sistemas" },
    summary: {
      en: "Technical course in systems development at ETEC, before Unicamp.",
      pt: "Curso técnico em desenvolvimento de sistemas na ETEC, antes da Unicamp.",
    },
    details: {
      en: "Technical course in systems development at ETEC, before Unicamp.",
      pt: "Curso técnico em desenvolvimento de sistemas na ETEC, antes da Unicamp.",
    },
    tags: [],
  },
  {
    id: "tcc",
    org: "ETEC",
    kind: "project",
    emphasis: "minor",
    place: "rio-preto",
    start: "2022",
    isDatePlaceholder: true,
    role: { en: "final project (TCC)", pt: "TCC" },
    summary: { en: "[TCC topic]", pt: "[tema do TCC]" },
    details: { en: "[TCC topic]", pt: "[tema do TCC]" },
    tags: [],
  },
  {
    id: "unicamp",
    org: "Unicamp",
    kind: "education",
    emphasis: "regular",
    place: "campinas",
    start: "2023-03",
    end: "2027",
    role: { en: "BSc computer science", pt: "bacharelado em ciência da computação" },
    summary: {
      en: "Bachelor of Computer Science at the University of Campinas, graduating in 2027.",
      pt: "Bacharelado em Ciência da Computação na Unicamp, com formatura em 2027.",
    },
    details: {
      en: "Bachelor of Computer Science at the University of Campinas (Unicamp), graduating in 2027.",
      pt: "Bacharelado em Ciência da Computação na Universidade Estadual de Campinas (Unicamp), com formatura em 2027.",
    },
    tags: [],
  },
  {
    id: "symtropy",
    org: "Symtropy",
    kind: "work",
    emphasis: "regular",
    place: "campinas",
    start: "2023-07",
    end: "2024-08",
    role: { en: "software engineering trainee · full stack", pt: "trainee de engenharia de software · full stack" },
    summary: {
      en: "First real codebase: web apps with TypeScript, Node.js, React and Next.js.",
      pt: "Primeira codebase de verdade: aplicações web com TypeScript, Node.js, React e Next.js.",
    },
    details: {
      en: "Shipped web apps with TypeScript, Node.js, React and Next.js, and helped turn requirements into early product design.",
      pt: "Entreguei aplicações web com TypeScript, Node.js, React e Next.js, e ajudei a transformar requisitos no design inicial do produto.",
    },
    tags: ["TypeScript", "Node.js", "React", "Next.js"],
  },
  {
    id: "advolve",
    org: "Advolve",
    kind: "work",
    emphasis: "regular",
    place: "campinas",
    start: "2024-08",
    end: "2025-06",
    role: { en: "software engineering intern", pt: "estagiário de engenharia de software" },
    summary: {
      en: "Python backend features in a monorepo, plus API integrations and automation.",
      pt: "Features de backend em Python num monorepo, com integrações de APIs e automação.",
    },
    details: {
      en: "Python backend features in a monorepo, integrations with third-party APIs, and automation for internal processes.",
      pt: "Features de backend em Python num monorepo, integrações com APIs de terceiros e automação de processos internos.",
    },
    tags: ["Python", "Monorepo", "REST APIs"],
  },
  {
    id: "all-tax",
    org: "ALL TAX",
    kind: "work",
    emphasis: "regular",
    place: "campinas",
    start: "2025-06",
    end: "2025-10",
    role: { en: "software engineer · full stack", pt: "engenheiro de software · full stack" },
    summary: {
      en: "AI-powered microservices in Node.js and TypeScript.",
      pt: "Microsserviços com IA em Node.js e TypeScript.",
    },
    details: {
      en: "AI-powered Node.js and TypeScript microservices, built with DDD, event-driven architecture and micro-frontends.",
      pt: "Microsserviços com IA em Node.js e TypeScript, construídos com DDD, arquitetura orientada a eventos e micro-frontends.",
    },
    tags: ["Node.js", "TypeScript", "DDD", "Event-driven", "Micro-frontends"],
  },
  {
    id: "evidenceone",
    org: "EvidenceOne",
    kind: "work",
    emphasis: "landmark",
    place: "campinas",
    start: "2025-10",
    end: "now",
    role: { en: "co-founder · engineering lead", pt: "cofundador · líder de engenharia" },
    summary: {
      en: "My product: an AI assistant for evidence-based medicine, built from zero.",
      pt: "Meu produto: um assistente de IA para medicina baseada em evidências, construído do zero.",
    },
    details: {
      en: "Built from zero: it started as RAG over 100k+ medical documents and pivoted to a live-search agent. Moved the backend from FastAPI to NestJS and shipped a B2B chat SDK on npm.",
      pt: "Construído do zero: começou como RAG sobre mais de 100 mil documentos médicos e pivotou para um agente de busca ao vivo. Migrei o backend de FastAPI para NestJS e publiquei um SDK de chat B2B no npm.",
    },
    tags: ["NestJS", "FastAPI", "TypeScript", "LLM agents", "RAG"],
    stats: [
      { value: { en: "≃960", pt: "≃960" }, label: { en: "users", pt: "usuários" } },
      { value: { en: "93%", pt: "93%" }, label: { en: "of backend commits", pt: "dos commits de backend" } },
      { value: { en: "v4", pt: "v4" }, label: { en: "SDK on npm", pt: "SDK no npm" } },
    ],
  },
  {
    id: "doctor-assistant",
    org: "Doctor Assistant",
    kind: "work",
    emphasis: "landmark",
    place: "campinas",
    start: "2026-05",
    end: "now",
    role: { en: "engineering · reliability", pt: "engenharia · confiabilidade" },
    summary: {
      en: "Where I build reliability for an AI medical scribe.",
      pt: "Onde cuido da confiabilidade de um scribe médico com IA.",
    },
    details: {
      en: "Where I build for an AI medical scribe: transactional outbox, ingress/processing split, idempotent uploads, and quality gates that reproduce every bug before its fix ships.",
      pt: "Onde construo para um scribe médico com IA: transactional outbox, separação entre ingestão e processamento, uploads idempotentes e quality gates que reproduzem cada bug antes do fix ir para produção.",
    },
    tags: ["Transactional outbox", "Idempotency", "Reliability"],
    stats: [
      { value: { en: "22→0", pt: "22→0" }, label: { en: "stuck reports a week", pt: "relatórios travados por semana" } },
      { value: { en: "1.1M", pt: "1,1M" }, label: { en: "events, 0 failed", pt: "eventos, 0 falhas" } },
      { value: { en: "−50%", pt: "−50%" }, label: { en: "duplicates", pt: "duplicatas" } },
    ],
  },
  {
    id: "research",
    org: "Unicamp",
    kind: "research",
    emphasis: "regular",
    place: "campinas",
    start: "2026",
    end: "now",
    role: { en: "undergraduate research · unicamp", pt: "iniciação científica · unicamp" },
    summary: {
      en: "Generating and validating source code with LLMs.",
      pt: "Geração e validação de código-fonte com LLMs.",
    },
    details: {
      en: "Generating and validating source code with LLMs: how to tell if code an AI wrote actually works.",
      pt: "Geração e validação de código-fonte com LLMs: como saber se o código que uma IA escreveu realmente funciona.",
    },
    tags: ["LLMs", "Code generation"],
  },
  {
    id: "lenepresentes",
    org: "LenePresentes",
    kind: "project",
    emphasis: "minor",
    place: "campinas",
    start: "2026-07",
    isDatePlaceholder: true,
    role: { en: "e-commerce for a real shop", pt: "e-commerce para uma loja de verdade" },
    summary: { en: "An e-commerce running for a real shop.", pt: "Um e-commerce no ar para uma loja de verdade." },
    details: { en: "An e-commerce running for a real shop.", pt: "Um e-commerce no ar para uma loja de verdade." },
    tags: [],
  },
  {
    id: "ilexinventory",
    org: "IlexInventory",
    kind: "project",
    emphasis: "minor",
    place: "campinas",
    start: "2026-08",
    isDatePlaceholder: true,
    role: { en: "FIFO inventory ledger", pt: "controle de estoque FIFO" },
    summary: { en: "A FIFO inventory ledger.", pt: "Um controle de estoque FIFO." },
    details: {
      en: "A FIFO inventory ledger, with its design decisions recorded.",
      pt: "Um controle de estoque FIFO, com as decisões de design registradas.",
    },
    tags: [],
  },
  {
    id: "next",
    kind: "next",
    // The scene draws no building for kind `next`, so emphasis has no effect here.
    emphasis: "regular",
    place: "road",
    start: "2027",
    role: { en: "the rest of the horizon", pt: "o resto do horizonte" },
    summary: {
      en: "Graduating at Unicamp in 2027. The path keeps going, and the next stop could be yours.",
      pt: "Formatura na Unicamp em 2027. O caminho continua, e a próxima parada pode ser a sua.",
    },
    details: {
      en: "The path keeps going past graduation. If you're building something worth walking toward, let's talk.",
      pt: "O caminho continua depois da formatura. Se você está construindo algo que vale a caminhada, vamos conversar.",
    },
    tags: [],
  },
] satisfies z.input<typeof StopsSchema>;

// Parsed at import, so invalid content fails the build.
export const stopEntries = StopsSchema.parse(raw);
