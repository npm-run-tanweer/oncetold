import type { SelectOption } from "@/components/user-interface/select";
import type { Project } from "@/modules/projects/types/projects.types";

/** Projects to pick from, with their space when it helps. */
export function createProjectOptions(
  projects: Project[],
  excludedProjectId?: string,
): SelectOption[] {
  const hasOneSpace =
    new Set(projects.map((project) => project.spaceId))
      .size === 1;
  return projects
    .filter(
      (project) =>
        project.archivedAt === null &&
        project.id !== excludedProjectId,
    )
    .map((project) => ({
      value: project.id,
      label: hasOneSpace
        ? project.name
        : `${project.name} (${project.spaceName})`,
    }));
}
