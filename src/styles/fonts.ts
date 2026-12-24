import { JetBrains_Mono, Silkscreen } from "next/font/google";

// next/font downloads both families at build time and serves them from this site. Only the weights
// the site uses: every file here is loaded ahead on every page.
export const pixelFont = Silkscreen({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-silkscreen",
});

export const monoFont = JetBrains_Mono({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-jetbrains",
});
