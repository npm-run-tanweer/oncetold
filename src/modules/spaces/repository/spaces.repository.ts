import {
  COLLECTION_NAMES,
  type ConnectionSpaceDocument,
  type FactDocument,
  type LookAlikeDocument,
  type ProjectDocument,
  type ProjectNameDocument,
  type SpaceDocument,
} from "@/database/collections";
import type { DatabaseTransaction } from "@/database/database-gateway";

import type { SpaceRow } from "../model/spaces.model";
import type { OpenSpace } from "../types/spaces.types";

export interface SpaceWithCountsRow extends SpaceRow {
  projectCount: number;
  currentFactCount: number;
}

function toSpaceRow(document: SpaceDocument): SpaceRow {
  return {
    id: document._id,
    ownerId: document.ownerId,
    name: document.name,
    createdAt: document.createdAt,
  };
}

export class SpacesRepository {
  async listWithCounts(
    transaction: DatabaseTransaction,
  ): Promise<SpaceWithCountsRow[]> {
    const allowedIds =
      await transaction.getAllowedSpaceIds(false);
    if (allowedIds.length === 0) return [];

    const spaces = await transaction.db
      .collection<SpaceDocument>(COLLECTION_NAMES.spaces)
      .find({ _id: { $in: allowedIds } })
      .sort({ createdAt: 1, _id: 1 })
      .toArray();

    const projects = await transaction.db
      .collection<ProjectDocument>(COLLECTION_NAMES.projects)
      .find(
        { spaceId: { $in: allowedIds }, mergedInto: null },
        { projection: { spaceId: 1 } },
      )
      .toArray();

    const facts = await transaction.db
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .find(
        { spaceId: { $in: allowedIds }, endedAt: null },
        { projection: { spaceId: 1 } },
      )
      .toArray();

    const projectCounts = new Map<string, number>();
    for (const project of projects) {
      projectCounts.set(
        project.spaceId,
        (projectCounts.get(project.spaceId) ?? 0) + 1,
      );
    }

    const factCounts = new Map<string, number>();
    for (const fact of facts) {
      factCounts.set(
        fact.spaceId,
        (factCounts.get(fact.spaceId) ?? 0) + 1,
      );
    }

    return spaces.map((space) => ({
      ...toSpaceRow(space),
      projectCount: projectCounts.get(space._id) ?? 0,
      currentFactCount: factCounts.get(space._id) ?? 0,
    }));
  }

  async listOpen(
    transaction: DatabaseTransaction,
  ): Promise<OpenSpace[]> {
    const [readIds, saveIds] = await Promise.all([
      transaction.getAllowedSpaceIds(false),
      transaction.getAllowedSpaceIds(true),
    ]);
    if (readIds.length === 0) return [];
    const saveSet = new Set(saveIds);

    const spaces = await transaction.db
      .collection<SpaceDocument>(COLLECTION_NAMES.spaces)
      .find({ _id: { $in: readIds } })
      .sort({ name: 1 })
      .toArray();

    return spaces.map((space) => ({
      id: space._id,
      name: space.name,
      isOpenForSaving: saveSet.has(space._id),
    }));
  }

  async insert(
    transaction: DatabaseTransaction,
    space: { id: string; ownerId: string; name: string },
  ): Promise<SpaceRow | undefined> {
    const personId = await transaction.getPersonId();
    if (!personId || space.ownerId !== personId) {
      return undefined;
    }
    const document: SpaceDocument = {
      _id: space.id,
      ownerId: space.ownerId,
      name: space.name,
      nameLower: space.name.toLowerCase(),
      createdAt: new Date(),
    };
    const collection = transaction.db.collection<SpaceDocument>(
      COLLECTION_NAMES.spaces,
    );
    const existing = await collection.findOne(
      { _id: space.id },
      { projection: { _id: 1 } },
    );
    if (existing) return undefined;
    await collection.insertOne(document);
    return toSpaceRow(document);
  }

  async rename(
    transaction: DatabaseTransaction,
    spaceId: string,
    name: string,
  ): Promise<SpaceRow | undefined> {
    const allowedIds =
      await transaction.getAllowedSpaceIds(true);
    if (!allowedIds.includes(spaceId)) return undefined;

    const updated = await transaction.db
      .collection<SpaceDocument>(COLLECTION_NAMES.spaces)
      .findOneAndUpdate(
        { _id: spaceId },
        { $set: { name, nameLower: name.toLowerCase() } },
        { returnDocument: "after" },
      );
    return updated ? toSpaceRow(updated) : undefined;
  }

  async remove(
    transaction: DatabaseTransaction,
    spaceId: string,
  ): Promise<number> {
    const personId = await transaction.getPersonId();
    if (!personId || transaction.getConnectionId()) {
      return 0;
    }
    const result = await transaction.db
      .collection<SpaceDocument>(COLLECTION_NAMES.spaces)
      .deleteOne({ _id: spaceId, ownerId: personId });
    if (result.deletedCount === 0) return 0;

    const factIds = (
      await transaction.db
        .collection<FactDocument>(COLLECTION_NAMES.facts)
        .find({ spaceId }, { projection: { _id: 1 } })
        .toArray()
    ).map((fact) => fact._id);

    await Promise.all([
      transaction.db
        .collection<ProjectDocument>(
          COLLECTION_NAMES.projects,
        )
        .deleteMany({ spaceId }),
      transaction.db
        .collection<ProjectNameDocument>(
          COLLECTION_NAMES.projectNames,
        )
        .deleteMany({ spaceId }),
      transaction.db
        .collection<ConnectionSpaceDocument>(
          COLLECTION_NAMES.connectionSpaces,
        )
        .deleteMany({ spaceId }),
      transaction.db
        .collection<FactDocument>(COLLECTION_NAMES.facts)
        .deleteMany({ spaceId }),
      transaction.db
        .collection(COLLECTION_NAMES.activity)
        .deleteMany({ spaceId }),
      ...(factIds.length > 0
        ? [
            transaction.db
              .collection<LookAlikeDocument>(
                COLLECTION_NAMES.lookAlikes,
              )
              .deleteMany({
                $or: [
                  { newId: { $in: factIds } },
                  { oldId: { $in: factIds } },
                ],
              }),
          ]
        : []),
    ]);
    return result.deletedCount;
  }

  async lock(
    transaction: DatabaseTransaction,
    spaceIds: string[],
  ): Promise<void> {
    await transaction.lock(spaceIds.map((id) => `space:${id}`));
  }
}
