/** Every UI string on the site, EN + PT. Draft copy, refined hands-on in the design pass. */
const en = {
  localeSwitch: { en: "English", pt: "Português" },
  ptHint: { prompt: "Ver em português?", dismiss: "No thanks" },
  header: { quickView: "Quick view", contact: "Contact" },
  // Button glyphs (▶, ≡) are decorative and added by the component, hidden from screen readers.
  banner: { walk: "Walk my horizon", quickView: "Quick view", scrollHint: "scroll to walk" },
  hud: {
    /** `{n}` and `{total}` are replaced with zero-padded numbers. */
    stopCounter: "STOP {n} / {total}",
    controlHint: "scroll or ← → to walk",
    dots: "Stops",
    region: "The walk",
  },
  dialog: { stats: "Numbers", goInside: "Go inside" },
  /** The page inside a stop's building (spec §3.6). */
  inside: { back: "Back to the horizon", backShort: "Back", next: "Next: {name}", highlights: "Highlights", pull: "Pull up to read", visit: "Open {site}" },
  /** The projects' neighborhood (spec §3.8). */
  projects: {
    map: "The neighborhood",
    hint: "arrows to walk, or click where to go",
    touchHint: "tap where to go",
    enter: "enter",
    stack: "Stack",
    list: "Every project",
    links: { code: "Code", server: "Server code", client: "Client code", npm: "npm" },
  },
  /** Where each stop happened, as the page inside its building names it. */
  places: { "rio-preto": "Rio Preto", campinas: "Campinas", road: "On the road" },
  next: { title: "Let's talk", copyEmail: "Copy email", copied: "Copied", linkedin: "LinkedIn", github: "GitHub", resume: "Resume" },
  quick: {
    walk: "Walk my horizon",
    actions: "Resume and contact",
    wins: "What I've built",
    see: "See inside",
    work: "Where I've worked",
    education: "Where I've studied",
    stack: "What I work with",
    closing: "Let's build something?",
  },
  stops: { title: "Every stop" },
  footer: { contact: "Get in touch" },
  notFound: { title: "There's no stop here", text: "This address isn't on the map. The horizon is that way.", home: "Go to the horizon" },
  dates: {
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    now: "now",
  },
};

export type UiStrings = typeof en;

const pt: UiStrings = {
  localeSwitch: { en: "English", pt: "Português" },
  ptHint: { prompt: "Ver em português?", dismiss: "Agora não" },
  header: { quickView: "Versão rápida", contact: "Contato" },
  banner: { walk: "Percorrer meu horizonte", quickView: "Versão rápida", scrollHint: "role para caminhar" },
  hud: {
    stopCounter: "PARADA {n} / {total}",
    controlHint: "role ou use ← → para caminhar",
    dots: "Paradas",
    region: "A caminhada",
  },
  dialog: { stats: "Números", goInside: "Entrar" },
  inside: { back: "Voltar ao horizonte", backShort: "Voltar", next: "Próxima: {name}", highlights: "Destaques", pull: "Puxe para ler", visit: "Acessar {site}" },
  projects: {
    map: "O bairro",
    hint: "setas pra andar, ou clique onde ir",
    touchHint: "toque onde ir",
    enter: "enter",
    stack: "Stack",
    list: "Todos os projetos",
    links: { code: "Código", server: "Código do servidor", client: "Código do cliente", npm: "npm" },
  },
  places: { "rio-preto": "Rio Preto", campinas: "Campinas", road: "Na estrada" },
  next: { title: "Vamos conversar", copyEmail: "Copiar email", copied: "Copiado", linkedin: "LinkedIn", github: "GitHub", resume: "Currículo" },
  quick: {
    walk: "Percorrer meu horizonte",
    actions: "Currículo e contato",
    wins: "O que eu construí",
    see: "Ver por dentro",
    work: "Onde trabalhei",
    education: "Onde estudei",
    stack: "Com o que trabalho",
    closing: "Bora construir algo?",
  },
  stops: { title: "Todas as paradas" },
  footer: { contact: "Entre em contato" },
  notFound: { title: "Não tem parada aqui", text: "Esse endereço não está no mapa. O horizonte é pra lá.", home: "Ir pro horizonte" },
  dates: {
    months: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
    now: "atual",
  },
};

export const ui = { en, pt };
