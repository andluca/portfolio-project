import type { Metadata } from "next";
import { NotFound } from "@/components/NotFound";
import { RootDocument } from "@/components/RootDocument";
import { DEFAULT_LOCALE, LOCALES } from "@/content/locales";
import { ui } from "@/content/ui";
import "./globals.css";

export const metadata: Metadata = { title: ui[DEFAULT_LOCALE].notFound.title };

/** Any address outside the site's routes. With a root layout per language, Next has no layout to put a 404 in. */
export default function GlobalNotFound() {
  return (
    <RootDocument locale={DEFAULT_LOCALE}>
      <NotFound locales={LOCALES} />
    </RootDocument>
  );
}
