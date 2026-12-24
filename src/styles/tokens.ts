/**
 * The palette, shared by CSS (as --palette-* custom properties) and the canvas. Scene code names
 * these tokens and never writes hex. Day colors ("clear noon") chosen with André in the design
 * pass (issue 010); night, dawn and dusk come with the clock sky (spec §3.7).
 */
export const palette = {
  // Text and UI
  ink: "#14111f",
  paper: "#f4ecdf",
  amber: "#f2a33a",
  muted: "#8c8496",
  // The name's wordmark: lime letters, red-orange depth
  lime: "#4dff1a",
  limeLight: "#b2ff8f",
  redOrange: "#ff4f00",
  redOrangeDeep: "#b02f00",

  // Sky, top to bottom, the sun and far clouds
  skyHigh: "#2f7fd8",
  skyUpper: "#4a97e6",
  skyMiddle: "#64adf0",
  skyLower: "#82c3f7",
  skyLow: "#a3d8fb",
  sun: "#ffd800",
  sunCore: "#fff53a",
  cloud: "#d6ebfc",
  cloudShade: "#a9d0f4",
  // Life in the sky: small birds, maritacas, urubus (issue 010)
  bird: "#2e2838",
  maritaca: "#2fae46",
  urubu: "#1d1a22",

  // Land: hills, fields, groves, water, grass over red soil
  hillFar: "#7fc0a0",
  hillMid: "#4fae4a",
  hillMidDark: "#3c8f3a",
  grove: "#2f7d32",
  orange: "#ff8a1f",
  lake: "#3f9be0",
  lakeLight: "#8fd0f7",
  grass: "#46c13f",
  grassLight: "#7ee05a",
  ground: "#9a3f22",
  groundDark: "#6e2a16",
  // Fossils in the soil: bone and its shade (issue 010)
  bone: "#e9ddc3",
  boneShade: "#c0aa84",
  tree: "#2f8f3a",
  treeLight: "#4fb64a",
  palm: "#3a9a3a",
  wood: "#7a4a2a",
  woodLight: "#a8743e",

  // Houses and small-town buildings
  wallYellow: "#ffe7a8",
  wallPink: "#f6c6c0",
  wallBlue: "#cfe3f2",
  roof: "#c8502a",
  roofDark: "#93391d",
  window: "#3a3550",
  church: "#f7f0e2",
  churchTrim: "#3f78c8",
  white: "#ffffff",
  offWhite: "#f4f4f4",
  lightGray: "#d0d0d0",

  // City towers, near and hazy
  towerWhite: "#f2efe8",
  towerBeige: "#e6dac6",
  towerPeach: "#f0cdb4",
  towerGray: "#dfe6ec",
  towerSteel: "#cfd8e0",
  towerSand: "#f4e3c4",
  towerShade: "#b9b4ad",
  towerWindow: "#7d93ad",
  hazeBlue: "#c9d7e3",
  hazePale: "#d3dde6",
  hazeSteel: "#bfcfdd",
  hazeShade: "#aebfcf",
  hazeWindow: "#a3b6c9",

  // Roads
  road: "#8e8e98",
  roadDark: "#5e5e68",
  signGreen: "#1f8a4c",
  red: "#e0342b",

  // São José do Rio Preto: the Swift's brick, the cathedral, the Represa, ipês
  swiftBrick: "#b04a2e",
  swiftBrickDark: "#86331f",
  swiftWindow: "#f2d7b0",
  concrete: "#e9e4da",
  concreteShade: "#c9c2b5",
  glassYellow: "#ffd21f",
  glassGreen: "#3fae4a",
  glassPurple: "#a36bd6",
  ipePink: "#ff7bb5",
  ipeYellowLight: "#ffe479",
  ipePinkLight: "#ffaed1",
  ipePurpleLight: "#c7a2e6",
  capybara: "#8a5a32",
  capybaraDark: "#5e3c20",
  fountain: "#e6f6ff",
  fountainSpray: "#cfeeff",
  track: "#e8d6b0",

  // Campinas: stone, brick, the city hall, the castle, the steam train, sheds, stadiums
  stone: "#d8c08c",
  stoneDark: "#b0965e",
  brick: "#a8432c",
  brickDark: "#7e2e1d",
  slab: "#f2f0ea",
  slabBand: "#5d6b7c",
  castle: "#e8dcc0",
  castleShade: "#c4b48e",
  dome: "#f2f2f2",
  domeBase: "#dcdcdc",
  locomotive: "#1d1d24",
  locomotiveRed: "#b8322a",
  coach: "#2f6b3a",
  wheel: "#3a3a44",
  shed: "#c9ccd2",
  shedRoof: "#9aa0aa",
  pitch: "#5ccf4a",
  guarani: "#1f9e4a",

  // Unicamp's Ciclo Básico: tan brick, weathered concrete
  basicoBrick: "#b8794a",
  basicoBrickDark: "#96603a",
  basicoConcrete: "#857a68",
  basicoConcreteShade: "#665d4f",

  // ALL TAX: the navy of its logo
  navy: "#072348",
  navyDeep: "#041630",
  navyLight: "#1d4a80",

  // EvidenceOne: the green of its mark, its site's mint
  emerald: "#50c878",
  emeraldDeep: "#2b8f55",
  mint: "#d0f2dd",
  mintShade: "#a3d9bb",

  // Doctor Assistant: the teal of its mark
  teal: "#009bb0",
  tealDeep: "#007384",
  tealLight: "#8fd6df",
  tealInk: "#06424b",

  // André: brown skin, dark hair, a dark green tee, khaki cargo pants, grey sneakers (issue 010)
  hair: "#1f140e",
  skin: "#a86b45",
  tee: "#2a4d33",
  khaki: "#b9a27c",
  khakiShade: "#98835f",
  sole: "#9a9a9a",
  // His laptop from the side: the deck and lid, their dark edge, and the screen's glow as it pulses to white
  laptopLid: "#c3cad2",
  laptopEdge: "#7d8691",
  screen: "#cfe8ff",
  screenGlow: "#e6f4ff",

  // São Paulo, far away in the haze
  spHaze: "#8fb2cf",
  spHazeLight: "#a9c8de",
  spHazeDark: "#7a9dbd",
  spRed: "#d98a84",
  spWhite: "#e9eef2",
} as const satisfies Record<string, string>;
