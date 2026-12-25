import {
  COLLECTION_NAMES,
  type FactDocument,
} from "@/database/collections";
import type { DatabaseTransaction } from "@/database/database-gateway";
import type { FactRow } from "@/modules/facts/model/facts.model";

type SummaryFactRow = FactRow & { totalCount: number };

function toFactRow(document: FactDocument): FactRow {
  return {
    id: document._id,
    spaceId: document.spaceId,
    projectId: document.projectId,
    aboutPerson: document.aboutPerson,
    kind: document.kind,
    body: document.body,
    bodyKey: document.bodyKey,
    words: document.words,
    pinned: document.pinned,
    savedBy: document.savedBy,
    savedVia: document.savedVia,
    sourceLabel: document.sourceLabel,
    createdAt: document.createdAt,
    endedAt: document.endedAt,
    endedReason: document.endedReason,
    replacedBy: document.replacedBy,
    endedBy: document.endedBy,
    endedLabel: document.endedLabel,
  };
}

export class SummariesRepository {
  async listFactsForSummary(
    transaction: DatabaseTransaction,
    place: {
      spaceId: string;
      projectId: string | null;
      personId: string;
    },
    maximumPerKind: number,
  ): Promise<SummaryFactRow[]> {
    const allowedIds =
      await transaction.getAllowedSpaceIds(false);
    if (!allowedIds.includes(place.spaceId)) return [];

    const docs = await transaction.db
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .find({
        endedAt: null,
        spaceId: place.spaceId,
        $or: [
          ...(place.projectId !== null
            ? [{ projectId: place.projectId }]
            : []),
          { aboutPerson: place.personId },
        ],
      })
      .toArray();

    const totalCount = docs.length;
    const grouped = new Map<string, FactDocument[]>();
    for (const doc of docs) {
      const bucketKey = `${doc.kind}:${doc.projectId === null ? "person" : "project"}`;
      const bucket = grouped.get(bucketKey) ?? [];
      bucket.push(doc);
      grouped.set(bucketKey, bucket);
    }

    const result: SummaryFactRow[] = [];
    for (const bucket of grouped.values()) {
      const sorted = bucket.toSorted((first, second) => {
        if (first.pinned !== second.pinned) {
          return first.pinned ? -1 : 1;
        }
        const diff =
          second.createdAt.getTime() -
          first.createdAt.getTime();
        return diff === 0
          ? first._id.localeCompare(second._id)
          : diff;
      });
      for (const [index, doc] of sorted.entries()) {
        if (index < maximumPerKind || doc.pinned) {
          result.push({ ...toFactRow(doc), totalCount });
        }
      }
    }
    return result;
  }
}
