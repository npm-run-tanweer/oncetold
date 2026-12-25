import { calculateWordSimilarity } from "@/common/text/trigram-similarity";
import { limits } from "@/configuration/limits";
import {
  COLLECTION_NAMES,
  type FactDocument,
  type LookAlikeDocument,
} from "@/database/collections";
import type { DatabaseTransaction } from "@/database/database-gateway";

import type { FactRow } from "../model/facts.model";
import type { FactFilters } from "../types/fact-filters.types";
import type { FactSubject } from "../types/fact-subject.types";
import type {
  FactEndedReason,
  FactKind,
  FinishReason,
} from "../types/facts.types";

export interface FactWithVersionsRow extends FactRow {
  earlierVersionCount: number;
}

export interface FactEnding {
  endedBy: string | null;
  endedLabel: string;
}

interface NewFactInput {
  id: string;
  spaceId: string;
  projectId: string | null;
  aboutPerson: string | null;
  kind: FactKind;
  body: string;
  bodyKey: string;
  words: string[];
  pinned?: boolean;
  savedBy: string | null;
  savedVia: string | null;
  sourceLabel: string;
  endedAt?: Date | null;
  endedReason?: FactEndedReason | null;
  replacedBy?: string | null;
  endedBy?: string | null;
  endedLabel?: string | null;
}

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

function buildSubjectKey(
  projectId: string | null,
  aboutPerson: string | null,
): string {
  return projectId
    ? `project:${projectId}`
    : `person:${aboutPerson ?? ""}`;
}

export class FactsRepository {
  async insertIfNew(
    transaction: DatabaseTransaction,
    fact: NewFactInput,
  ): Promise<FactRow | undefined> {
    const allowedIds =
      await transaction.getAllowedSpaceIds(true);
    if (!allowedIds.includes(fact.spaceId)) {
      return undefined;
    }
    const personId = await transaction.getPersonId();
    if (
      fact.aboutPerson !== null &&
      fact.aboutPerson !== personId
    ) {
      return undefined;
    }

    const collection = transaction.db.collection<FactDocument>(
      COLLECTION_NAMES.facts,
    );
    const subjectKey = buildSubjectKey(
      fact.projectId,
      fact.aboutPerson,
    );
    const doc: FactDocument = {
      _id: fact.id,
      spaceId: fact.spaceId,
      subjectKey,
      projectId: fact.projectId,
      aboutPerson: fact.aboutPerson,
      kind: fact.kind,
      body: fact.body,
      bodyKey: fact.bodyKey,
      words: fact.words,
      pinned: fact.pinned ?? false,
      savedBy: fact.savedBy,
      savedVia: fact.savedVia,
      sourceLabel: fact.sourceLabel,
      createdAt: new Date(),
      endedAt: fact.endedAt ?? null,
      endedReason: fact.endedReason ?? null,
      replacedBy: fact.replacedBy ?? null,
      endedBy: fact.endedBy ?? null,
      endedLabel: fact.endedLabel ?? null,
    };

    try {
      await collection.insertOne(doc);
      return toFactRow(doc);
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11_000
      ) {
        return undefined;
      }
      throw error;
    }
  }

  async findCurrentByKey(
    transaction: DatabaseTransaction,
    subject: FactSubject,
    bodyKey: string,
  ): Promise<FactRow | undefined> {
    const allowedIds =
      await transaction.getAllowedSpaceIds(false);
    if (!allowedIds.includes(subject.spaceId)) {
      return undefined;
    }
    const doc = await transaction.db
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .findOne({
        spaceId: subject.spaceId,
        subjectKey: buildSubjectKey(
          subject.projectId,
          subject.aboutPerson,
        ),
        bodyKey,
        endedAt: null,
      });
    return doc ? toFactRow(doc) : undefined;
  }

  async listByIds(
    transaction: DatabaseTransaction,
    factIds: string[],
  ): Promise<FactRow[]> {
    if (factIds.length === 0) return [];
    const allowedIds =
      await transaction.getAllowedSpaceIds(false);
    if (allowedIds.length === 0) return [];
    const personId = await transaction.getPersonId();

    const docs = await transaction.db
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .find({
        _id: { $in: factIds },
        spaceId: { $in: allowedIds },
        $or: [
          { aboutPerson: null },
          { aboutPerson: personId },
        ],
      })
      .toArray();
    return docs.map((doc) => toFactRow(doc));
  }

  async listAll(
    transaction: DatabaseTransaction,
  ): Promise<FactRow[]> {
    const allowedIds =
      await transaction.getAllowedSpaceIds(false);
    if (allowedIds.length === 0) return [];
    const personId = await transaction.getPersonId();

    const docs = await transaction.db
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .find({
        spaceId: { $in: allowedIds },
        $or: [
          { aboutPerson: null },
          { aboutPerson: personId },
        ],
      })
      .sort({ createdAt: -1, _id: 1 })
      .toArray();
    return docs.map((doc) => toFactRow(doc));
  }

  async find(
    transaction: DatabaseTransaction,
    filters: FactFilters,
    page: { offset: number; maximumCount: number },
  ): Promise<{
    rows: FactWithVersionsRow[];
    totalCount: number;
  }> {
    const allowedIds =
      await transaction.getAllowedSpaceIds(false);
    const targetSpaceIds = filters.spaceId
      ? allowedIds.filter((id) => id === filters.spaceId)
      : allowedIds;
    if (targetSpaceIds.length === 0) {
      return { rows: [], totalCount: 0 };
    }
    const personId = await transaction.getPersonId();

    const query: Record<string, unknown> = {
      spaceId: { $in: targetSpaceIds },
      $or: [
        { aboutPerson: null },
        { aboutPerson: personId },
      ],
    };
    if (filters.projectId !== undefined) {
      query.projectId = filters.projectId;
    }
    if (filters.isAboutPerson !== undefined) {
      query.aboutPerson = filters.isAboutPerson
        ? personId
        : null;
    }
    if (filters.kinds !== undefined) {
      query.kind = { $in: filters.kinds };
    }
    if (filters.sourceLabel !== undefined) {
      query.sourceLabel = filters.sourceLabel;
    }
    if (filters.savedFrom || filters.savedUntil) {
      const range: Record<string, Date> = {};
      if (filters.savedFrom) range.$gte = filters.savedFrom;
      if (filters.savedUntil) {
        range.$lt = filters.savedUntil;
      }
      query.createdAt = range;
    }
    if (filters.state === "current") {
      query.endedAt = null;
    } else if (filters.state === "ended") {
      query.endedAt = { $ne: null };
    }

    const docs = await transaction.db
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .find(query)
      .toArray();

    const searchTerms = filters.searchTerms ?? [];
    const scored = docs
      .map((doc) => {
        if (searchTerms.length === 0) {
          return { doc, matchedCount: 0, exactCount: 0 };
        }
        let matchedCount = 0;
        let exactCount = 0;
        const wordSet = new Set(doc.words);
        for (const term of searchTerms) {
          const isExact = wordSet.has(term);
          if (isExact) {
            matchedCount += 1;
            exactCount += 1;
          } else if (
            calculateWordSimilarity(term, doc.bodyKey) >=
            limits.similarityOfWords
          ) {
            matchedCount += 1;
          }
        }
        return { doc, matchedCount, exactCount };
      })
      .filter(
        (item) =>
          searchTerms.length === 0 || item.matchedCount > 0,
      )
      .toSorted((first, second) => {
        if (second.matchedCount !== first.matchedCount) {
          return second.matchedCount - first.matchedCount;
        }
        if (second.exactCount !== first.exactCount) {
          return second.exactCount - first.exactCount;
        }
        if (first.doc.pinned !== second.doc.pinned) {
          return first.doc.pinned ? -1 : 1;
        }
        const firstTime = (
          first.doc.endedAt ?? first.doc.createdAt
        ).getTime();
        const secondTime = (
          second.doc.endedAt ?? second.doc.createdAt
        ).getTime();
        if (secondTime !== firstTime) {
          return secondTime - firstTime;
        }
        return first.doc._id.localeCompare(second.doc._id);
      });

    const totalCount = scored.length;
    const slice = scored.slice(
      page.offset,
      page.offset + page.maximumCount,
    );
    const versionCounts = await this.countVersionsMap(
      transaction,
      slice.map((item) => item.doc._id),
    );
    return {
      totalCount,
      rows: slice.map((item) => ({
        ...toFactRow(item.doc),
        earlierVersionCount:
          versionCounts.get(item.doc._id) ?? 0,
      })),
    };
  }

  async countInSpace(
    transaction: DatabaseTransaction,
    spaceId: string,
  ): Promise<number> {
    const allowedIds =
      await transaction.getAllowedSpaceIds(false);
    if (!allowedIds.includes(spaceId)) return 0;
    return transaction.db
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .countDocuments({ spaceId });
  }

  async markAsReplaced(
    transaction: DatabaseTransaction,
    factIds: string[],
    newFactId: string,
    ending: FactEnding,
  ): Promise<void> {
    if (factIds.length === 0) return;
    const allowedIds =
      await transaction.getAllowedSpaceIds(true);
    await transaction.db
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .updateMany(
        {
          _id: { $in: factIds },
          spaceId: { $in: allowedIds },
          endedAt: null,
        },
        {
          $set: {
            endedAt: new Date(),
            endedReason: "replaced",
            replacedBy: newFactId,
            ...ending,
          },
        },
      );
  }

  async markAsFinished(
    transaction: DatabaseTransaction,
    factIds: string[],
    reason: FinishReason,
    ending: FactEnding,
  ): Promise<void> {
    if (factIds.length === 0) return;
    const allowedIds =
      await transaction.getAllowedSpaceIds(true);
    await transaction.db
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .updateMany(
        {
          _id: { $in: factIds },
          spaceId: { $in: allowedIds },
          endedAt: null,
        },
        {
          $set: {
            endedAt: new Date(),
            endedReason: reason,
            ...ending,
          },
        },
      );
  }

  async makeCurrent(
    transaction: DatabaseTransaction,
    factId: string,
    isPinned: boolean,
  ): Promise<void> {
    const allowedIds =
      await transaction.getAllowedSpaceIds(true);
    await transaction.db
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .updateOne(
        { _id: factId, spaceId: { $in: allowedIds } },
        {
          $set: {
            endedAt: null,
            endedReason: null,
            replacedBy: null,
            endedBy: null,
            endedLabel: null,
            pinned: isPinned,
          },
        },
      );
  }

  async setPinned(
    transaction: DatabaseTransaction,
    factId: string,
    isPinned: boolean,
  ): Promise<void> {
    const allowedIds =
      await transaction.getAllowedSpaceIds(true);
    await transaction.db
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .updateOne(
        { _id: factId, spaceId: { $in: allowedIds } },
        { $set: { pinned: isPinned } },
      );
  }

  async countPinned(
    transaction: DatabaseTransaction,
    subject: FactSubject,
  ): Promise<number> {
    return transaction.db
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .countDocuments({
        spaceId: subject.spaceId,
        subjectKey: buildSubjectKey(
          subject.projectId,
          subject.aboutPerson,
        ),
        endedAt: null,
        pinned: true,
      });
  }

  async keepNewestPins(
    transaction: DatabaseTransaction,
    subject: FactSubject,
    maximumCount: number,
  ): Promise<void> {
    const pinned = await transaction.db
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .find(
        {
          spaceId: subject.spaceId,
          subjectKey: buildSubjectKey(
            subject.projectId,
            subject.aboutPerson,
          ),
          endedAt: null,
          pinned: true,
        },
        { projection: { _id: 1 } },
      )
      .sort({ createdAt: -1, _id: 1 })
      .skip(maximumCount)
      .toArray();
    if (pinned.length === 0) return;
    await transaction.db
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .updateMany(
        { _id: { $in: pinned.map((item) => item._id) } },
        { $set: { pinned: false } },
      );
  }

  async updateText(
    transaction: DatabaseTransaction,
    factId: string,
    changes: Pick<FactRow, "body" | "kind" | "words">,
  ): Promise<void> {
    if (transaction.getConnectionId()) return;
    const allowedIds =
      await transaction.getAllowedSpaceIds(true);
    await transaction.db
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .updateOne(
        { _id: factId, spaceId: { $in: allowedIds } },
        { $set: changes },
      );
  }

  async listDirectlyReplaced(
    transaction: DatabaseTransaction,
    factId: string,
  ): Promise<FactRow[]> {
    const allowedIds =
      await transaction.getAllowedSpaceIds(false);
    const docs = await transaction.db
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .find({
        replacedBy: factId,
        spaceId: { $in: allowedIds },
      })
      .sort({ createdAt: -1, _id: 1 })
      .toArray();
    return docs.map((doc) => toFactRow(doc));
  }

  async listWithEarlierVersions(
    transaction: DatabaseTransaction,
    factIds: string[],
  ): Promise<FactRow[]> {
    if (factIds.length === 0) return [];
    const allowedIds =
      await transaction.getAllowedSpaceIds(false);
    const collection = transaction.db.collection<FactDocument>(
      COLLECTION_NAMES.facts,
    );
    const found = new Map<string, FactDocument>();
    let frontier = [...new Set(factIds)];

    const initial = await collection
      .find({
        _id: { $in: frontier },
        spaceId: { $in: allowedIds },
      })
      .toArray();
    for (const doc of initial) found.set(doc._id, doc);
    frontier = initial.map((doc) => doc._id);

    while (frontier.length > 0) {
      const earlier = await collection
        .find({
          replacedBy: { $in: frontier },
          spaceId: { $in: allowedIds },
        })
        .toArray();
      const nextFrontier: string[] = [];
      for (const doc of earlier) {
        if (!found.has(doc._id)) {
          found.set(doc._id, doc);
          nextFrontier.push(doc._id);
        }
      }
      frontier = nextFrontier;
    }

    return [...found.values()]
      .toSorted((first, second) => {
        const diff =
          second.createdAt.getTime() -
          first.createdAt.getTime();
        return diff === 0
          ? first._id.localeCompare(second._id)
          : diff;
      })
      .map((doc) => toFactRow(doc));
  }

  async findCurrentSuccessor(
    transaction: DatabaseTransaction,
    factId: string,
  ): Promise<FactRow | undefined> {
    const allowedIds =
      await transaction.getAllowedSpaceIds(false);
    const collection = transaction.db.collection<FactDocument>(
      COLLECTION_NAMES.facts,
    );
    const visited = new Set<string>();
    let currentId: string | null = factId;

    while (currentId && !visited.has(currentId)) {
      visited.add(currentId);
      const doc: FactDocument | null =
        await collection.findOne({
        _id: currentId,
        spaceId: { $in: allowedIds },
      });
      if (!doc) return undefined;
      if (doc.endedAt === null) return toFactRow(doc);
      currentId = doc.replacedBy;
    }
    return undefined;
  }

  async pointHistoryTo(
    transaction: DatabaseTransaction,
    oldFactId: string,
    remainingFactId: string,
  ): Promise<void> {
    await transaction.db
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .updateMany(
        { replacedBy: oldFactId },
        { $set: { replacedBy: remainingFactId } },
      );
  }

  async setReplacedBy(
    transaction: DatabaseTransaction,
    factId: string,
    newFactId: string,
  ): Promise<void> {
    await transaction.db
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .updateOne(
        { _id: factId },
        { $set: { replacedBy: newFactId } },
      );
  }

  async moveToProject(
    transaction: DatabaseTransaction,
    factIds: string[],
    project: { id: string; spaceId: string },
  ): Promise<void> {
    if (factIds.length === 0) return;
    await transaction.db
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .updateMany(
        { _id: { $in: factIds } },
        {
          $set: {
            projectId: project.id,
            spaceId: project.spaceId,
            subjectKey: buildSubjectKey(project.id, null),
          },
        },
      );
  }

  async listIdsInProject(
    transaction: DatabaseTransaction,
    projectId: string,
  ): Promise<string[]> {
    const allowedIds =
      await transaction.getAllowedSpaceIds(false);
    const docs = await transaction.db
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .find(
        { projectId, spaceId: { $in: allowedIds } },
        { projection: { _id: 1 } },
      )
      .toArray();
    return docs.map((doc) => doc._id);
  }

  /** Removes a fact and cascades to all earlier replaced versions. */
  async remove(
    transaction: DatabaseTransaction,
    factId: string,
  ): Promise<void> {
    if (transaction.getConnectionId()) return;
    const versions = await this.listWithEarlierVersions(
      transaction,
      [factId],
    );
    const ids = versions.map((item) => item.id);
    if (ids.length === 0) return;
    await Promise.all([
      transaction.db
        .collection<FactDocument>(COLLECTION_NAMES.facts)
        .deleteMany({ _id: { $in: ids } }),
      transaction.db
        .collection<LookAlikeDocument>(
          COLLECTION_NAMES.lookAlikes,
        )
        .deleteMany({
          $or: [
            { newId: { $in: ids } },
            { oldId: { $in: ids } },
          ],
        }),
    ]);
  }

  async listSourceLabels(
    transaction: DatabaseTransaction,
  ): Promise<string[]> {
    const allowedIds =
      await transaction.getAllowedSpaceIds(false);
    if (allowedIds.length === 0) return [];
    const personId = await transaction.getPersonId();
    const labels = await transaction.db
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .distinct("sourceLabel", {
        spaceId: { $in: allowedIds },
        $or: [
          { aboutPerson: null },
          { aboutPerson: personId },
        ],
      });
    return labels.toSorted((a, b) => a.localeCompare(b));
  }

  private async countVersionsMap(
    transaction: DatabaseTransaction,
    rootIds: string[],
  ): Promise<Map<string, number>> {
    const counts = new Map<string, number>();
    if (rootIds.length === 0) return counts;
    const collection = transaction.db.collection<FactDocument>(
      COLLECTION_NAMES.facts,
    );
    for (const rootId of rootIds) {
      let count = 0;
      const visited = new Set<string>([rootId]);
      let frontier = [rootId];
      while (frontier.length > 0) {
        const children = await collection
          .find(
            { replacedBy: { $in: frontier } },
            { projection: { _id: 1 } },
          )
          .toArray();
        const next: string[] = [];
        for (const child of children) {
          if (!visited.has(child._id)) {
            visited.add(child._id);
            next.push(child._id);
            count += 1;
          }
        }
        frontier = next;
      }
      counts.set(rootId, count);
    }
    return counts;
  }
}
