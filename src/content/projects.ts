import type { z } from "zod";
import { ProjectsSchema } from "./schema";

/**
 * The projects' neighborhood (spec §3.8): one entry per project, and the map builds itself from
 * the list, in this order, four to a street. To add one, add an entry; its name goes on the
 * allowlist first (portfolio-domain). See docs/adding-a-project.md.
 */
const raw = [
  {
    id: "lenepresentes",
    name: "LenePresentes",
    start: "2026-01",
    building: "shop",
    summary: {
      en: "An online store for a real perfume and cosmetics shop: catalog, cart, checkout, orders and the admin behind them. I built it end to end.",
      pt: "A loja online de uma loja de verdade, de perfumes e cosméticos: catálogo, carrinho, checkout, pedidos e o painel de administração. Construí de ponta a ponta.",
    },
    tags: ["Next.js", "TypeScript", "PostgreSQL"],
    links: [{ kind: "site", href: "https://lenepresentes.com.br" }],
  },
  {
    id: "eyon-tickets",
    name: "Eyon Tickets",
    start: "2026-07",
    building: "venue",
    summary: {
      en: "Where students buy tickets for university parties and events. I built its whole payment system: checkout, the organizers' accounts, confirmation, refunds and disputes.",
      pt: "Onde estudantes compram ingressos de festas e eventos universitários. Construí o sistema de pagamentos inteiro: checkout, conta dos organizadores, confirmação, reembolsos e disputas.",
    },
    tags: ["TypeScript", "React", "Firebase"],
    links: [{ kind: "site", href: "https://eyontickets.com.br" }],
  },
  {
    id: "talktostellar",
    name: "TalkToStellar",
    start: "2026-05",
    building: "observatory",
    summary: {
      en: "A wallet you talk to: ask in plain words, and your reais turn into digital dollars through Pix. A team project, where I built the landing page, the design system and the Pix deposits.",
      pt: "Uma carteira que funciona por conversa: você pede com suas palavras e seus reais viram dólar digital, via Pix. Projeto em equipe, em que construí a landing page, o design system e os depósitos por Pix.",
    },
    tags: ["Next.js", "TypeScript", "Express"],
    links: [
      { kind: "site", href: "https://talk-to-stellar-owxg.vercel.app" },
      { kind: "code", href: "https://github.com/andluca/talk-to-stellar" },
    ],
  },
  {
    id: "evidenceone-sdk",
    name: "EvidenceOne Chat SDK",
    start: "2026-04",
    building: "lab",
    summary: {
      en: "EvidenceOne's chat as a single component that any health platform can embed, whatever framework it uses.",
      pt: "O chat da EvidenceOne num componente só, que qualquer plataforma de saúde incorpora, seja qual for o framework.",
    },
    tags: ["TypeScript", "Web Components"],
    links: [
      { kind: "npm", href: "https://www.npmjs.com/package/@evidenceone/chat-widget" },
      { kind: "code", href: "https://github.com/EvidenceOne/evidenceone-chat-widget" },
    ],
  },
  {
    id: "ilexinventory",
    name: "IlexInventory",
    start: "2026-05",
    building: "warehouse",
    summary: {
      en: "Inventory for food brands where stock is never edited: every change is a new line in a ledger, and each sale knows which batch it came from and what it cost.",
      pt: "Controle de estoque pra marcas de alimentos em que o estoque nunca é editado: toda mudança é uma linha nova num livro-razão, e cada venda sabe de que lote saiu e quanto custou.",
    },
    tags: ["Python", "Django", "PostgreSQL", "React"],
    links: [
      { kind: "server", href: "https://github.com/andluca/IlexInventory-Server" },
      { kind: "client", href: "https://github.com/andluca/IlexInventory-Client" },
    ],
  },
  {
    id: "jam-conectt",
    name: "JAM Conectt",
    start: "2026-07",
    building: "petHouse",
    summary: {
      en: "A pet's profile behind the QR code on its collar: health records, vaccines, walks. I fixed a lot of its bugs and moved it to the cloud, on Laravel Forge.",
      pt: "O perfil do pet atrás do QR code da coleira: histórico de saúde, vacinas, passeios. Corrigi muitos bugs e migrei tudo pra nuvem, no Laravel Forge.",
    },
    tags: ["Laravel", "PHP", "MySQL"],
    links: [{ kind: "site", href: "https://app.jamconectt.com.br" }],
  },
  {
    id: "voice-prompt",
    name: "Voice Prompt",
    start: "2026-02",
    building: "studio",
    summary: {
      en: "Talk instead of typing: press a hotkey, speak, and the words appear wherever the cursor is. It all runs on your own machine.",
      pt: "Falar em vez de digitar: você aperta um atalho, fala, e as palavras aparecem onde o cursor estiver. Tudo roda na sua própria máquina.",
    },
    tags: ["Python", "Whisper"],
    links: [{ kind: "code", href: "https://github.com/andluca/voice_prompt" }],
  },
  {
    id: "rotten-avocados",
    name: "Rotten Avocados",
    start: "2024-06",
    building: "cinema",
    summary: {
      en: "A site to rate movies and series, made with classmates at Unicamp: hexagonal architecture in Kotlin on the server, React on the screen.",
      pt: "Um site pra avaliar filmes e séries, feito com colegas da Unicamp: arquitetura hexagonal em Kotlin no servidor, React na tela.",
    },
    tags: ["Kotlin", "Spring", "React"],
    links: [{ kind: "code", href: "https://github.com/andluca/projeto322" }],
  },
] satisfies z.input<typeof ProjectsSchema>;

// Parsed at import, so invalid content fails the build.
export const projects = ProjectsSchema.parse(raw);
