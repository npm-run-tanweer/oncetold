import type { Fact } from "@/modules/facts/types/facts.types";
import type { Project } from "@/modules/projects/types/projects.types";
import type { Space } from "@/modules/spaces/types/spaces.types";

export interface Account {
  email: string;
  name: string;
  timeZone: string | null;
}

/** Everything a person has stored, for them to keep. */
export interface AccountExport {
  exportedAt: string;
  timeZone: string;
  spaces: (Pick<Space, "id" | "name" | "createdAt"> & {
    /** Current facts and history. */
    factsAboutPerson: Fact[];
    projects: (Omit<
      Project,
      | "spaceId"
      | "spaceName"
      | "currentFactCount"
      | "latestFactAt"
      | "sourceLabels"
    > & { facts: Fact[] })[];
  })[];
}
