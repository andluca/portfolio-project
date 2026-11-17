import type { ReactNode } from "react";
import type { Locale } from "@/content/locales";
import { htmlLang } from "@/domain/locale";
import { toCssVars } from "@/domain/tokens";
import { monoFont, pixelFont } from "@/styles/fonts";
import { palette } from "@/styles/tokens";

const paletteVars = toCssVars(palette);

/** The <html> and <body> shared by both locale root layouts. */
export function RootDocument({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <html
      lang={htmlLang(locale)}
      className={`${pixelFont.variable} ${monoFont.variable} antialiased`}
      style={paletteVars}
    >
      <body className="min-h-screen bg-paper font-mono text-ink">{children}</body>
    </html>
  );
}
