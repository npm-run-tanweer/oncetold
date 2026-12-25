import type { SaveFactsOutcome } from "@/modules/facts/types/fact-saving.types";

/** Why one of the sent facts wasn't saved, if it wasn't. */
export function explainUnsavedFact(
  outcome: SaveFactsOutcome,
  index: number,
): string | undefined {
  if (outcome.status === "refused") return outcome.reason;
  // The website always names the place by its id.
  if (outcome.status === "needs_choice") {
    return "The place you chose isn't there any more. Choose another one.";
  }
  const result = outcome.results[index];
  if (!result) return "This couldn't be saved.";
  return result.status === "refused"
    ? result.reason
    : undefined;
}
