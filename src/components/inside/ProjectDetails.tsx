import { Fragment, type Ref } from "react";
import type { ProjectView } from "@/domain/projects";

type Props = {
  project: ProjectView;
  heading: "h2" | "p";
  stackLabel: string;
  /** The first link, for the key that follows it, and what to call that key. */
  linkRef?: Ref<HTMLAnchorElement>;
  hint?: string;
};

/** What a project says, beside the map and in the list under it: name, year, what it is, its stack and where it goes. */
export function ProjectDetails({ project: { name, year, summary, tags, links }, heading: Heading, stackLabel, linkRef, hint }: Props) {
  return (
    <>
      <div className="flex flex-wrap items-baseline gap-x-4">
        <Heading className="font-pixel text-2xl text-amber">{name}</Heading>
        <span className="text-xs text-muted">{year}</span>
      </div>
      <p className="leading-relaxed">{summary}</p>
      <ul aria-label={stackLabel} className="flex flex-wrap gap-2 text-xs">
        {tags.map((tag) => (
          <li key={tag} className="border border-current px-2 py-0.5">
            {tag}
          </li>
        ))}
      </ul>
      <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-4 font-pixel text-xs">
        {links.map(({ href, label }, i) => (
          <Fragment key={href}>
            <a ref={i === 0 ? linkRef : undefined} href={href} className={`px-4 py-2 ${i === 0 ? "bg-red-orange text-ink shadow-[0_4px_0_var(--color-red-orange-deep)]" : "text-lime outline-2 outline-lime"}`}>
              {label}
              <span aria-hidden="true"> ↗</span>
            </a>
            {i === 0 && hint && (
              <span aria-hidden="true" className="hint-keys text-muted">
                [{hint}]
              </span>
            )}
          </Fragment>
        ))}
      </p>
    </>
  );
}
