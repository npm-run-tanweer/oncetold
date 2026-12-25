import type { Generated, Selectable } from "kysely";

export interface ProjectsTable {
  id: string;
  spaceId: string;
  description: Generated<string>;
  createdAt: Generated<Date>;
  archivedAt: Date | null;
  mergedInto: string | null;
}

export interface ProjectNamesTable {
  spaceId: string;
  nameKey: string;
  label: string;
  projectId: string;
  isMain: Generated<boolean>;
}

export type ProjectRow = Selectable<ProjectsTable>;
export type ProjectNameRow = Selectable<ProjectNamesTable>;
