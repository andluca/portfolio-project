import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import type { ReactNode } from "react";
import type { Locale } from "@/content/locales";
import { profile } from "@/content/profile";
import { stopView } from "@/domain/stop-view";
import { walkStops } from "@/domain/stops";
import { placeStops } from "@/domain/world";
import { buildingsFrom } from "@/scene/buildings";
import type { RectOp } from "@/scene/draw-op";
import { bannerPicture, SHARE_COLUMNS, SHARE_ROWS, stopPicture } from "@/scene/share-picture";
import { svgPaths } from "@/scene/svg-paths";
import { wordmark } from "@/scene/wordmark";
import { palette } from "@/styles/tokens";

/** What every app that shows a preview expects. */
export const shareSize = { width: 1200, height: 630 };
const ART_PIXEL = shareSize.width / SHARE_COLUMNS;
const NAME_PIXEL = 6;
const PIXEL_FONT = "Silkscreen";
/** The size a line keeps in a chat's small preview. */
const TEXT_PX = 30;

const COLUMN = { display: "flex", flexDirection: "column", alignItems: "flex-start", padding: "44px 56px" } as const;

/** Read once, as the module loads, so every picture is made at build time and served as a file. */
const font = await readFile(join(process.cwd(), "assets/silkscreen/Silkscreen-Regular.ttf"));

const buildings = buildingsFrom(placeStops(walkStops));

/** Pixel art as an SVG image: the picture's renderer takes no CSS classes nor the page's own components. */
function artSource(ops: readonly RectOp[], width: number, height: number): string {
  const paths = svgPaths(ops).map(({ color, d }) => `<path fill="${palette[color]}" d="${d}"/>`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges">${paths.join("")}</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

/** A line of text on its plate, so it reads over whatever is behind it. */
function Plate({ children, color = palette.paper, background = palette.ink, size = TEXT_PX }: { children: ReactNode; color?: string; background?: string; size?: number }) {
  return <div style={{ display: "flex", background, color, fontSize: size, padding: `${size * 0.1}px ${size * 0.6}px ${size * 0.25}px` }}>{children}</div>;
}

function shareImage(picture: readonly RectOp[], text: ReactNode): ImageResponse {
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", fontFamily: PIXEL_FONT }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- drawn into a picture, not a page */}
        <img alt="" src={artSource(picture, SHARE_COLUMNS, SHARE_ROWS)} width={SHARE_COLUMNS * ART_PIXEL} height={SHARE_ROWS * ART_PIXEL} style={{ position: "absolute", top: 0, left: 0 }} />
        {text}
      </div>
    ),
    { ...shareSize, fonts: [{ name: PIXEL_FONT, data: font, weight: 400, style: "normal" }] },
  );
}

/** The site's own picture: the banner, his name and what he does. */
export function siteShareImage(locale: Locale): ImageResponse {
  const name = wordmark(profile.name.toLocaleUpperCase("pt-BR").split(" "));
  return shareImage(
    bannerPicture(buildings),
    <div style={{ ...COLUMN, gap: 16 }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- drawn into a picture, not a page */}
      <img alt="" src={artSource(name.ops, name.width, name.height)} width={name.width * NAME_PIXEL} height={name.height * NAME_PIXEL} />
      {/* A plate for each thing he is, so none reaches André on his hill. */}
      {profile.role[locale].split(" · ").map((role) => (
        <Plate key={role}>{role}</Plate>
      ))}
    </div>,
  );
}

/** A stop's picture: its building, its name and his role there. */
export function stopShareImage(id: string, locale: Locale): ImageResponse {
  const stop = walkStops.find((each) => each.id === id);
  if (!stop) notFound();
  const view = stopView(stop, locale);
  return shareImage(
    stopPicture(buildings, id),
    <div style={{ ...COLUMN, gap: 12 }}>
      <Plate size={72} color={palette.amber}>
        {view.name}
      </Plate>
      <Plate>{view.role}</Plate>
      <Plate background={palette.redOrange} color={palette.ink}>
        {profile.name}
      </Plate>
    </div>,
  );
}
