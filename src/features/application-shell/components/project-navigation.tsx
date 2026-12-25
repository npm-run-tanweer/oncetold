"use client";

import { Plus } from "runeicons-react";
import { useState } from "react";

import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/user-interface/button";
import { Skeleton } from "@/components/user-interface/skeleton";
import { Tooltip } from "@/components/user-interface/tooltip";
import { websitePages } from "@/configuration/website-pages";
import { NewProjectDialog } from "@/features/projects/components/new-project-dialog";
import { useProjects } from "@/features/projects/hooks/use-projects";
import { useSpaces } from "@/features/spaces/hooks/use-spaces";
import type { Project } from "@/modules/projects/types/projects.types";
import type { Space } from "@/modules/spaces/types/spaces.types";

import { NavigationLink } from "./navigation-link";

/** All projects, under the space they belong to. */
export function ProjectNavigation() {
  const { data: spaces } = useSpaces();
  const { data: projects } = useProjects();
  if (!spaces || !projects) {
    return (
      <div className="grid gap-3 px-3 pt-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-5 w-32" />
      </div>
    );
  }
  return (
    <div className="grid gap-6">
      {spaces.map((space) => (
        <SpaceProjects
          key={space.id}
          space={space}
          projects={projects.filter(
            (project) =>
              project.spaceId === space.id &&
              project.archivedAt === null,
          )}
        />
      ))}
    </div>
  );
}

function SpaceProjects({
  space,
  projects,
}: {
  space: Space;
  projects: Project[];
}) {
  const [isAdding, setIsAdding] = useState(false);
  const addLabel = `New project in ${space.name}`;
  return (
    <section>
      <div className="flex items-center justify-between gap-2 pr-1 pl-3">
        <h2 className="truncate text-sm text-muted-foreground">
          {space.name}
        </h2>
        <Tooltip text={addLabel}>
          <Button
            variant="ghost"
            size="icon-small"
            aria-label={addLabel}
            className="text-muted-foreground hover:text-foreground"
            onClick={() => setIsAdding(true)}
          >
            <Icon of={Plus} size={16} />
          </Button>
        </Tooltip>
      </div>
      <ul className="grid gap-0.5 pt-0.5">
        {projects.map((project) => (
          <li key={project.id}>
            <NavigationLink
              address={websitePages.project(project.id)}
            >
              <span className="truncate">
                {project.name}
              </span>
            </NavigationLink>
          </li>
        ))}
      </ul>
      <NewProjectDialog
        spaceId={space.id}
        isOpen={isAdding}
        onOpenChange={setIsAdding}
      />
    </section>
  );
}
