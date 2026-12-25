import type { Fact, FinishReason } from "./facts.types";

export interface FinishFactsRequest {
  factIds: string[];
  reason: FinishReason;
}

export type FinishedFactResult =
  | { factId: string; status: "finished"; text: string }
  | {
      factId: string;
      status: "unchanged";
      reason: string;
      replacedById?: string | undefined;
    };

export type FinishFactsOutcome =
  | { status: "refused"; reason: string }
  | {
      status: "done";
      results: FinishedFactResult[];
    };

export interface SkippedFact {
  factId: string;
  reason: string;
}

export interface UndoOutcome {
  removedFactIds: string[];
  /** Earlier facts that are current again. */
  restoredFacts: Fact[];
  skippedFacts: SkippedFact[];
}

export interface RestoreOutcome {
  restoredFactIds: string[];
  skippedFacts: SkippedFact[];
}

export interface EditOutcome {
  fact: Fact;
  /** True when the new text was already saved before. */
  wasAlreadyKnown: boolean;
}
