import type { NeedsChoice } from "@/common/choices";
import type {
  Project,
  ProjectCreation,
} from "@/modules/projects/types/projects.types";

import type { FactKind } from "./facts.types";

export interface FactToSave {
  text: string;
  kind: FactKind;
  isAboutPerson?: boolean | undefined;
  /** Ids of facts that this one takes the place of. */
  replaces?: string[] | undefined;
}

export interface SaveFactsRequest {
  /** A name or an id. */
  project?: string | undefined;
  space?: string | undefined;
  facts: FactToSave[];
}

export interface SimilarFact {
  id: string;
  text: string;
}

export interface StoredFactResult {
  status: "saved" | "already_known";
  factId: string;
  replacedFactIds: string[];
  /** Why a fact in "replaces" was left alone. */
  notReplaced: string[];
  similarFacts: SimilarFact[];
}

export interface RefusedFactResult {
  status: "refused";
  reason: string;
}

export type FactResult =
  StoredFactResult | RefusedFactResult;

export type SaveFactsOutcome =
  | NeedsChoice
  | { status: "refused"; reason: string }
  | {
      status: "done";
      project: Project | null;
      results: FactResult[];
    };

export interface CreateProjectRequest {
  name: string;
  description: string;
  nicknames: string[];
  space?: string | undefined;
  facts: FactToSave[];
  isSimilarAllowed: boolean;
}

export type CreateProjectOutcome =
  | NeedsChoice
  | { status: "refused"; reason: string }
  | (ProjectCreation & { results: FactResult[] });
