import type { Project } from "@/modules/projects/types/projects.types";

/** Adds the space when another project is called the same. */
export function nameProject(
  project: Project,
  projects: Project[],
): string {
  const hasTwin = projects.some(
    ({ id, name }) =>
      id !== project.id &&
      name.toLowerCase() === project.name.toLowerCase(),
  );
  const name = hasTwin
    ? `${project.name} (${project.spaceName})`
    : project.name;
  return project.archivedAt ? `${name}, archived` : name;
}
