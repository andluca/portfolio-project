import { wordmark } from "@/scene/wordmark";
import { palette } from "@/styles/tokens";
import { PixelArt } from "../PixelArt";

/** CSS px per art pixel, as André picked it in the design pass (issue 010). */
const WORDMARK_PIXEL_SIZE = 3;

/** The name as pixel art, one word per line. Decorative: the heading carries the name as text. */
export function Wordmark({ name }: { name: string }) {
  const art = wordmark(name.toLocaleUpperCase("pt-BR").split(" "));
  return (
    <PixelArt width={art.width} height={art.height} pixelSize={WORDMARK_PIXEL_SIZE}>
      {art.ops.map((op) => (
        <rect key={`${op.x},${op.y}`} x={op.x} y={op.y} width={op.width} height={op.height} fill={palette[op.color]} />
      ))}
    </PixelArt>
  );
}
