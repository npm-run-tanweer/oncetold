import type { NeedsChoice } from "@/common/choices";
import type {
  Fact,
  FactKind,
} from "@/modules/facts/types/facts.types";
import type { Project } from "@/modules/projects/types/projects.types";
import type { OpenSpace } from "@/modules/spaces/types/spaces.types";

export interface SummarySection {
  kind: FactKind;
  heading: string;
  facts: Fact[];
}

export interface ProjectSummary {
  project: Project;
  sections: SummarySection[];
  /** Current facts of the project and about the person. */
  totalCount: number;
  asOf: string;
  timeZone: string;
}

export type SummaryOutcome =
  | NeedsChoice
  | {
      status: "found";
      isNearMatch: boolean;
      summary: ProjectSummary;
    };

/** What a connection can open, when no project is named. */
export interface ContextOverview {
  spaces: OpenSpace[];
  projects: Project[];
  /** Only when one space is open or named. */
  factsAboutPerson: Fact[];
  /** All of them, to say how many aren't shown. */
  factsAboutPersonCount: number;
  asOf: string;
  timeZone: string;
}

export type OverviewOutcome =
  | NeedsChoice
  | { status: "found"; overview: ContextOverview };
