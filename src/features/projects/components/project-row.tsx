import Link from "next/link";

import { countNouns } from "@/common/text/count-nouns";
import { sortSources } from "@/components/assistants/sort-sources";
import { SourceName } from "@/components/assistants/source-name";
import { DateText } from "@/components/dates/date-text";
import { websitePages } from "@/configuration/website-pages";
import type { Project } from "@/modules/projects/types/projects.types";

/** A project in a list, with everyone who knows it. */
export function ProjectRow({
  project,
}: {
  project: Project;
}) {
  return (
    <li className="group relative grid gap-x-8 gap-y-3 border-t py-6 transition-colors duration-150 sm:grid-cols-[minmax(0,1fr)_auto]">
      <div className="grid gap-1.5">
        <h3 className="text-[1.75rem] leading-tight tracking-[-0.035em]">
          <Link
            href={websitePages.project(project.id)}
            className="rounded-md decoration-border-strong decoration-1 underline-offset-[0.18em] group-hover:underline after:absolute after:inset-0"
          >
            {project.name}
          </Link>
        </h3>
        {project.description ? (
          <p className="text-muted-foreground">
            {project.description}
          </p>
        ) : null}
        {project.sourceLabels.length > 0 ? (
          <p className="flex flex-wrap gap-1.5 pt-1.5 text-sm">
            {sortSources(project.sourceLabels).map(
              (label) => (
                <SourceName key={label} label={label} />
              ),
            )}
          </p>
        ) : null}
      </div>
      <p className="text-sm text-muted-foreground sm:pt-2 sm:text-right">
        {project.currentFactCount > 0 ? (
          <>
            <span className="text-foreground">
              {countNouns(project.currentFactCount, "fact")}
            </span>
            {project.latestFactAt ? (
              <>
                , newest{" "}
                <DateText
                  moment={project.latestFactAt}
                  isTimeAgo
                />
              </>
            ) : null}
          </>
        ) : (
          "Nothing saved yet"
        )}
      </p>
    </li>
  );
}
