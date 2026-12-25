import type { NeedsChoice } from "@/common/choices";
import type { Fact } from "@/modules/facts/types/facts.types";

export interface SearchRequest {
  /** Several wordings. Without any, all facts are read. */
  queries: string[];
  project?: string | undefined;
  space?: string | undefined;
  isHistoryIncluded: boolean;
  /** Where the page starts. */
  offset: number;
}

export interface SearchResults {
  status: "found";
  /** The project or the space that was searched. */
  placeName: string;
  isNearMatch: boolean;
  isWholeList: boolean;
  facts: Fact[];
  projectNames: Record<string, string>;
  totalCount: number;
  /** Current facts there, to say how many can be read. */
  currentFactCount: number;
  nextOffset: number | null;
  timeZone: string;
}

export type SearchOutcome = NeedsChoice | SearchResults;
