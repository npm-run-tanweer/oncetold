import type { NeedsChoice } from "@/common/choices";

export interface Project {
  id: string;
  spaceId: string;
  spaceName: string;
  name: string;
  nicknames: string[];
  description: string;
  createdAt: string;
  archivedAt: string | null;
  currentFactCount: number;
  latestFactAt: string | null;
  /** Everyone that saved one of the current facts. */
  sourceLabels: string[];
}

export type ProjectResolution =
  | NeedsChoice
  | {
      status: "found";
      project: Project;
      /** True when the name was close but not the same. */
      isNearMatch: boolean;
    };

export interface NewProject {
  name: string;
  description: string;
  nicknames: string[];
}

export type ProjectCreation =
  | { status: "created"; project: Project }
  | { status: "already_exists"; project: Project }
  | {
      status: "similar_exists";
      similarProjects: Project[];
    };
