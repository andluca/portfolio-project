import type { Locale } from "@/content/locales";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { ui } from "@/content/ui";
import type { InsideView } from "@/domain/inside";
import { layoutNeighborhood } from "@/domain/neighborhood";
import { projectView } from "@/domain/projects";
import { drawNeighborhood } from "@/scene/neighborhood/map";
import { ContactFooter } from "../ContactFooter";
import { SiteHeader } from "../SiteHeader";
import { BlockReveal } from "./BlockReveal";
import { InsideSheet } from "./InsideSheet";
import { NeighborhoodMap } from "./NeighborhoodMap";
import { Paths } from "./Paths";
import { ProjectDetails } from "./ProjectDetails";
import { WayBack } from "./WayBack";

/** About how long he takes from the gateway to where he stands. */
const WALK_IN_MS = 300;

/**
 * The projects' page (spec §3.8): the neighborhood on top, to walk around in, and under it, on the
 * same sheet as every building's page, all the projects with their links, so nothing depends on
 * playing. Both come from the one list in content/projects.
 */
export function NeighborhoodPage({ view, locale }: { view: InsideView; locale: Locale }) {
  const t = ui[locale].projects;
  const map = layoutNeighborhood(projects.map(({ id }) => id));
  const views = projects.map((project) => projectView(project, locale));
  return (
    <WayBack href={view.back}>
      <SiteHeader locale={locale} path={`/stops/${view.id}`} />
      <main className="bg-ink text-paper">
        <div className="sticky top-0 border-b-[6px] border-red-orange">
          <NeighborhoodMap map={map} projects={views} locale={locale} name={view.name} role={view.role} back={view.back}>
            <svg aria-hidden="true" viewBox={`0 0 ${map.width} ${map.height}`} shapeRendering="crispEdges" className="block size-full">
              <Paths ops={drawNeighborhood(map, projects.map(({ building }) => building))} />
            </svg>
          </NeighborhoodMap>
        </div>
        <InsideSheet view={view} locale={locale} walkInMs={WALK_IN_MS}>
          {view.story.map((paragraph) => (
            <p key={paragraph} className="mt-9 text-[17px] leading-[1.75] text-pretty">
              {paragraph}
            </p>
          ))}
          <ul aria-label={t.list} className="mt-6 flex flex-col">
            {views.map((project) => (
              <li key={project.id} className="flex flex-col gap-3 border-t border-paper/15 py-9">
                <ProjectDetails project={project} heading="h2" stackLabel={t.stack} />
              </li>
            ))}
          </ul>
        </InsideSheet>
      </main>
      <ContactFooter profile={profile} locale={locale} />
      <BlockReveal walkInMs={WALK_IN_MS} />
    </WayBack>
  );
}
