/**
 * TEMPORARY palette for the structure phases (1–8).
 * Final colors are chosen hands-on with André in the design pass (issue 010).
 */
export const palette = {
  ink: "#14111f",
  paper: "#f4ecdf",
  skyHigh: "#2a2140",
  skyLow: "#7a4a6b",
  ground: "#3b2f2a",
  amber: "#f2a33a",
  muted: "#8c8496",
  // The name's wordmark (issue 010): lime letters, red-orange depth. Chosen with André.
  lime: "#4dff1a",
  limeLight: "#b2ff8f",
  redOrange: "#ff4f00",
  redOrangeDeep: "#b02f00",
} as const satisfies Record<string, string>;
