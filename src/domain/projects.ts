import type { Locale } from "@/content/locales";
import type { Project } from "@/content/schema";
import { ui } from "@/content/ui";
import { siteName } from "./site-name";

/** Everything a project's card says, in one locale (spec §3.8). */
export type ProjectView = {
  id: string;
  name: string;
  year: string;
  summary: string;
  tags: readonly string[];
  links: readonly { href: string; label: string }[];
};

export function projectView(project: Project, locale: Locale): ProjectView {
  const names = ui[locale].projects.links;
  return {
    id: project.id,
    name: project.name,
    year: project.start.slice(0, 4),
    summary: project.summary[locale],
    tags: project.tags,
    links: project.links.map(({ kind, href }) => ({ href, label: kind === "site" ? siteName(href) : names[kind] })),
  };
}
