import { SourceName } from "@/components/assistants/source-name";
import { DateText } from "@/components/dates/date-text";
import type {
  Fact,
  FactEndedReason,
} from "@/modules/facts/types/facts.types";

const ENDED_TEXTS: Record<FactEndedReason, string> = {
  done: "Done",
  not_true: "No longer true",
  replaced: "Replaced",
};

/** Who saved a fact and when, and how it ended. */
export function FactOrigin({ fact }: { fact: Fact }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
      <SourceName label={fact.sourceLabel} />
      <DateText moment={fact.createdAt} />
      {fact.isPinned && !fact.endedAt ? (
        <span>Pinned</span>
      ) : null}
      {fact.endedAt && fact.endedReason ? (
        <span className="ml-1 inline-flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-foreground">
            {ENDED_TEXTS[fact.endedReason]}
          </span>
          {fact.endedLabel ? (
            <SourceName label={fact.endedLabel} />
          ) : null}
          <DateText moment={fact.endedAt} />
        </span>
      ) : null}
    </p>
  );
}
