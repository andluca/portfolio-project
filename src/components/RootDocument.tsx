import type { ReactNode } from "react";
import type { Locale } from "@/content/locales";
import { htmlLang } from "@/domain/locale";
import { toCssVars } from "@/domain/tokens";
import { monoFont, pixelFont } from "@/styles/fonts";
import { palette } from "@/styles/tokens";
import { DPR_SCRIPT } from "./dpr-script";
import { SLOW_LOAD_SCRIPT } from "./page-load";

const paletteVars = toCssVars(palette);

/** The <html> and <body> shared by both locale root layouts. */
export function RootDocument({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    // The first script adds --dpr to <html>'s style before React hydrates: that difference is expected.
    <html
      lang={htmlLang(locale)}
      className={`${pixelFont.variable} ${monoFont.variable} antialiased`}
      style={paletteVars}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-paper font-mono text-ink">
        {/* Before any content parses: pixel art drawn in HTML has its final size from the first paint,
            and the slow-load timer counts from the start (spec §2.4). */}
        <script dangerouslySetInnerHTML={{ __html: DPR_SCRIPT + SLOW_LOAD_SCRIPT }} />
        {children}
      </body>
    </html>
  );
}
