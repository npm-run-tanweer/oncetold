import type { FactRow } from "../model/facts.model";
import type { Fact } from "../types/facts.types";

export function toFact(
  row: FactRow & { earlierVersionCount?: number },
): Fact {
  return {
    id: row.id,
    spaceId: row.spaceId,
    projectId: row.projectId,
    kind: row.kind,
    text: row.body,
    isPinned: row.pinned,
    sourceLabel: row.sourceLabel,
    createdAt: row.createdAt.toISOString(),
    endedAt: row.endedAt?.toISOString() ?? null,
    endedReason: row.endedReason,
    endedLabel: row.endedLabel,
    replacedById: row.replacedBy,
    earlierVersionCount: row.earlierVersionCount ?? 0,
  };
}
