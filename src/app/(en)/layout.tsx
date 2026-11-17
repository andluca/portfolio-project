import type { ReactNode } from "react";
import { RootDocument } from "@/components/RootDocument";
import "../globals.css";

export { rootMetadata as metadata } from "@/app/site";

export default function Layout({ children }: { children: ReactNode }) {
  return <RootDocument locale="en">{children}</RootDocument>;
}
