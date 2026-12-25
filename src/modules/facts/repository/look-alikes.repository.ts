import { calculateSimilarity } from "@/common/text/trigram-similarity";
import { limits } from "@/configuration/limits";
import {
  COLLECTION_NAMES,
  type FactDocument,
  type LookAlikeDocument,
} from "@/database/collections";
import type { DatabaseTransaction } from "@/database/database-gateway";

import type { FactRow } from "../model/facts.model";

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

export class LookAlikesRepository {
  async findSimilar(
    transaction: DatabaseTransaction,
    fact: FactRow,
    ignoredFactIds: string[],
  ): Promise<FactRow[]> {
    const allowedIds =
      await transaction.getAllowedSpaceIds(false);
    if (!allowedIds.includes(fact.spaceId)) return [];

    const subjectFilter =
      fact.projectId === null
        ? { aboutPerson: fact.aboutPerson }
        : { projectId: fact.projectId };
    const candidates = await transaction.db
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .find({
        spaceId: fact.spaceId,
        ...subjectFilter,
        endedAt: null,
        _id: { $nin: [fact.id, ...ignoredFactIds] },
      })
      .toArray();

    return candidates
      .map((doc) => ({
        doc,
        score: calculateSimilarity(
          doc.bodyKey,
          fact.bodyKey,
        ),
      }))
      .filter(
        (item) =>
          item.score >= limits.similarityOfLookAlikes,
      )
      .toSorted((first, second) => {
        if (second.score !== first.score) {
          return second.score - first.score;
        }
        const diff =
          second.doc.createdAt.getTime() -
          first.doc.createdAt.getTime();
        return diff === 0
          ? first.doc._id.localeCompare(second.doc._id)
          : diff;
      })
      .slice(0, limits.lookAlikesPerFact)
      .map((item) => toFactRow(item.doc));
  }

  async insertPairs(
    transaction: DatabaseTransaction,
    newerFactId: string,
    olderFactIds: string[],
  ): Promise<void> {
    if (olderFactIds.length === 0) return;
    const collection =
      transaction.db.collection<LookAlikeDocument>(
        COLLECTION_NAMES.lookAlikes,
      );
    await Promise.all(
      olderFactIds.map((olderFactId) =>
        collection.updateOne(
          { newId: newerFactId, oldId: olderFactId },
          {
            $setOnInsert: {
              _id: `${newerFactId}:${olderFactId}`,
              newId: newerFactId,
              oldId: olderFactId,
              keptAt: null,
            },
          },
          { upsert: true },
        ),
      ),
    );
  }

  async listOpenPairs(
    transaction: DatabaseTransaction,
    projectId?: string,
  ): Promise<{ newId: string; oldId: string }[]> {
    const allowedIds =
      await transaction.getAllowedSpaceIds(false);
    if (allowedIds.length === 0) return [];
    const personId = await transaction.getPersonId();

    const pairs = await transaction.db
      .collection<LookAlikeDocument>(
        COLLECTION_NAMES.lookAlikes,
      )
      .find({ keptAt: null })
      .toArray();
    if (pairs.length === 0) return [];

    const factIds = [
      ...new Set(
        pairs.flatMap((pair) => [pair.newId, pair.oldId]),
      ),
    ];
    const facts = await transaction.db
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .find({
        _id: { $in: factIds },
        spaceId: { $in: allowedIds },
        endedAt: null,
        $or: [
          { aboutPerson: null },
          { aboutPerson: personId },
        ],
      })
      .toArray();
    const factMap = new Map(
      facts.map((fact) => [fact._id, fact]),
    );

    return pairs
      .filter((pair) => {
        const newer = factMap.get(pair.newId);
        const older = factMap.get(pair.oldId);
        if (!newer || !older) return false;
        if (
          newer.spaceId !== older.spaceId ||
          newer.projectId !== older.projectId
        ) {
          return false;
        }
        return (
          projectId === undefined ||
          newer.projectId === projectId
        );
      })
      .toSorted((first, second) => {
        const firstNew = factMap.get(first.newId)!;
        const secondNew = factMap.get(second.newId)!;
        const diff =
          secondNew.createdAt.getTime() -
          firstNew.createdAt.getTime();
        if (diff !== 0) return diff;
        const firstOld = factMap.get(first.oldId)!;
        const secondOld = factMap.get(second.oldId)!;
        return (
          secondOld.createdAt.getTime() -
          firstOld.createdAt.getTime()
        );
      })
      .map(({ newId, oldId }) => ({ newId, oldId }));
  }

  async keepBoth(
    transaction: DatabaseTransaction,
    newerFactId: string,
    olderFactId: string,
  ): Promise<void> {
    await transaction.db
      .collection<LookAlikeDocument>(
        COLLECTION_NAMES.lookAlikes,
      )
      .updateOne(
        { newId: newerFactId, oldId: olderFactId },
        { $set: { keptAt: new Date() } },
      );
  }
}
