import "react";

declare module "react" {
  // Lets style objects carry the palette's CSS custom properties without a cast.
  interface CSSProperties {
    [key: `--palette-${string}`]: string;
  }
}
