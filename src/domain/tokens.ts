export type CssVars = Record<`--palette-${string}`, string>;

function kebab(name: string): string {
  return name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
}

/** CSS custom properties for a palette, so CSS and the canvas read the same values. */
export function toCssVars(palette: Record<string, string>): CssVars {
  return Object.fromEntries(
    Object.entries(palette).map(([name, value]) => [`--palette-${kebab(name)}`, value]),
  );
}
