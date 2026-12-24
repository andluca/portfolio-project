/**
 * The only organizations and projects that may appear in content.
 * Mirrors the portfolio-domain skill. It's an allowlist on purpose; only André adds entries.
 */
export const ALLOWLIST = [
  "ETEC",
  // Math competitions André medaled in at ETEC (added by André, 2026-12-23).
  "OBMEP",
  "Canguru",
  "Unicamp",
  "Symtropy",
  "Advolve",
  // Advolve's product he worked on, named by André in its stop's text (2026-12-24).
  "Creative Studio",
  "ALL TAX",
  "EvidenceOne",
  "Doctor Assistant",
  "LenePresentes",
  "IlexInventory",
  // André's TCC at ETEC (2022), named by André for its stop (2026-12-23).
  "Investyo",
  "TalkToStellar",
  // Projects public on André's GitHub, added when he asked for his projects from there (2026-12-24).
  "EvidenceOne Chat SDK",
  "Voice Prompt",
  "Rotten Avocados",
  // Projects he worked on, their names cleared by André (2026-12-24).
  "Eyon Tickets",
  "JAM Conectt",
] as const;
