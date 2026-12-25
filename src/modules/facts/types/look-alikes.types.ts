import type { Fact } from "./facts.types";

/** Two current facts that may say the same thing. */
export interface LookAlikePair {
  newerFact: Fact;
  olderFact: Fact;
}

export interface LookAlikeSettlement {
  newerFactId: string;
  olderFactId: string;
  /** The fact that stays, or nothing to keep both. */
  remainingFactId: string | null;
}
