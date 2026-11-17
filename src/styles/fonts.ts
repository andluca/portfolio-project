import { JetBrains_Mono, Silkscreen } from "next/font/google";

// next/font downloads both families at build time and serves them from this site.
export const pixelFont = Silkscreen({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-silkscreen",
});

export const monoFont = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
});
