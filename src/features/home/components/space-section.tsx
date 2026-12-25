"use client";

import { Plus } from "runeicons-react";
import { useState } from "react";

import { countNouns } from "@/common/text/count-nouns";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/user-interface/button";
import { Disclosure } from "@/components/user-interface/disclosure";
import { NewProjectDialog } from "@/features/projects/components/new-project-dialog";
import { ProjectRow } from "@/features/projects/components/project-row";
import { SpaceMenu } from "@/features/spaces/components/space-menu";
import type { Project } from "@/modules/projects/types/projects.types";
import type { Space } from "@/modules/spaces/types/spaces.types";

/** One space with its projects. */
export function SpaceSection({
  space,
  projects,
}: {
  space: Space;
  projects: Project[];
}) {
  const [isAdding, setIsAdding] = useState(false);
  const activeProjects = projects.filter(
    (project) => project.archivedAt === null,
  );
  const archivedProjects = projects.filter(
    (project) => project.archivedAt !== null,
  );
  return (
    <section aria-labelledby={space.id}>
      <div className="flex items-center justify-between gap-3 pb-3">
        <h2 id={space.id} className="text-lg">
          {space.name}
        </h2>
        <div className="-mr-2 flex items-center gap-1">
          <Button
            variant="ghost"
            size="small"
            onClick={() => setIsAdding(true)}
          >
            <Icon of={Plus} size={16} />
            New project
          </Button>
          <SpaceMenu space={space} />
        </div>
      </div>
      {activeProjects.length > 0 ? (
        <ul className="border-b">
          {activeProjects.map((project) => (
            <ProjectRow
              key={project.id}
              project={project}
            />
          ))}
        </ul>
      ) : (
        <p className="border-y py-6 text-muted-foreground">
          No projects here yet. An assistant can add one
          while you talk, or you add it yourself.
        </p>
      )}
      {archivedProjects.length > 0 ? (
        <Disclosure
          className="pt-3"
          label={countNouns(
            archivedProjects.length,
            "archived project",
          )}
        >
          <ul className="mt-4 border-b">
            {archivedProjects.map((project) => (
              <ProjectRow
                key={project.id}
                project={project}
              />
            ))}
          </ul>
        </Disclosure>
      ) : null}
      <NewProjectDialog
        spaceId={space.id}
        isOpen={isAdding}
        onOpenChange={setIsAdding}
      />
    </section>
  );
}
