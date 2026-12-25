import type { Fact, FactKind } from "./facts.types";

export type FactState = "current" | "ended" | "all";

export interface FactFilters {
  spaceId?: string | undefined;
  projectId?: string | undefined;
  /** Only facts about the person, or only the others. */
  isAboutPerson?: boolean | undefined;
  kinds?: FactKind[] | undefined;
  sourceLabel?: string | undefined;
  savedFrom?: Date | undefined;
  savedUntil?: Date | undefined;
  state: FactState;
  /** Words to look for. The best matches come first. */
  searchTerms?: string[] | undefined;
}

export interface FactPage {
  facts: Fact[];
  totalCount: number;
  /** Where the next page starts, if there is one. */
  nextOffset: number | null;
}
