import { countNouns } from "@/common/text/count-nouns";
import type {
  FinishFactsOutcome,
  RestoreOutcome,
  SkippedFact,
  UndoOutcome,
} from "@/modules/facts/types/fact-history.types";

export interface OutcomeMessage {
  title: string;
  description?: string | undefined;
}

export function describeUndo({
  removedFactIds,
  restoredFacts,
  skippedFacts,
}: UndoOutcome): OutcomeMessage {
  const [restoredFact] = restoredFacts;
  const restored =
    restoredFact && restoredFacts.length === 1
      ? `Current again: ${restoredFact.text}`
      : restoredFacts.length > 1 &&
        `${restoredFacts.length} earlier facts are current again.`;
  return {
    title:
      removedFactIds.length === 0
        ? "Nothing was undone."
        : `Removed ${countNouns(removedFactIds.length, "fact")}.`,
    description: joinSentences([
      restored,
      describeSkippedFacts(skippedFacts),
    ]),
  };
}

export function describeFinish(
  outcome: FinishFactsOutcome,
): OutcomeMessage {
  if (outcome.status === "refused") {
    return { title: outcome.reason };
  }
  const finishedCount = outcome.results.filter(
    (result) => result.status === "finished",
  ).length;
  const skippedFacts = outcome.results.filter(
    (result) => result.status === "unchanged",
  );
  return {
    title:
      finishedCount === 0
        ? "Nothing was changed."
        : `Moved ${countNouns(finishedCount, "fact")} to the history.`,
    description: joinSentences([
      describeSkippedFacts(skippedFacts),
    ]),
  };
}

export function describeRestore({
  restoredFactIds,
  skippedFacts,
}: RestoreOutcome): OutcomeMessage {
  return {
    title:
      restoredFactIds.length === 0
        ? "Nothing was changed."
        : `${countNouns(restoredFactIds.length, "fact is", "facts are")} current again.`,
    description: joinSentences([
      describeSkippedFacts(skippedFacts),
    ]),
  };
}

function describeSkippedFacts(
  skippedFacts: SkippedFact[],
): string | false {
  const [first] = skippedFacts;
  if (!first) return false;
  return skippedFacts.length === 1
    ? first.reason
    : `${skippedFacts.length} were left alone. ${first.reason}`;
}

function joinSentences(
  sentences: (string | false)[],
): string | undefined {
  return sentences.filter(Boolean).join(" ") || undefined;
}
