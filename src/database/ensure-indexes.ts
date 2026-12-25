import type { Db } from "mongodb";

import {
  COLLECTION_NAMES,
  type ConnectionDocument,
  type ConnectionSpaceDocument,
  type FactDocument,
  type LookAlikeDocument,
  type ProjectDocument,
  type ProjectNameDocument,
  type SpaceDocument,
  type ActivityDocument,
} from "./collections";

/**
 * Ensures every unique constraint and lookup index exists.
 * Safe to run repeatedly on startup.
 */
export async function ensureIndexes(
  database: Db,
): Promise<void> {
  await Promise.all([
    database
      .collection<SpaceDocument>(COLLECTION_NAMES.spaces)
      .createIndex(
        { ownerId: 1, nameLower: 1 },
        { unique: true },
      ),
    database
      .collection<ProjectDocument>(COLLECTION_NAMES.projects)
      .createIndex({ spaceId: 1, mergedInto: 1 }),
    database
      .collection<ProjectNameDocument>(
        COLLECTION_NAMES.projectNames,
      )
      .createIndex(
        { spaceId: 1, nameKey: 1 },
        { unique: true },
      ),
    database
      .collection<ProjectNameDocument>(
        COLLECTION_NAMES.projectNames,
      )
      .createIndex(
        { projectId: 1 },
        {
          unique: true,
          partialFilterExpression: { isMain: true },
        },
      ),
    database
      .collection<ConnectionDocument>(
        COLLECTION_NAMES.connections,
      )
      .createIndex(
        { keyHash: 1 },
        {
          unique: true,
          partialFilterExpression: {
            keyHash: { $type: "binData" },
          },
        },
      ),
    database
      .collection<ConnectionSpaceDocument>(
        COLLECTION_NAMES.connectionSpaces,
      )
      .createIndex(
        { connectionId: 1, spaceId: 1 },
        { unique: true },
      ),
    database
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .createIndex(
        { spaceId: 1, subjectKey: 1, bodyKey: 1 },
        {
          unique: true,
          partialFilterExpression: { endedAt: null },
        },
      ),
    database
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .createIndex({ projectId: 1, kind: 1, createdAt: -1 }),
    database
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .createIndex({ replacedBy: 1 }),
    database
      .collection<LookAlikeDocument>(
        COLLECTION_NAMES.lookAlikes,
      )
      .createIndex({ newId: 1, oldId: 1 }, { unique: true }),
    database
      .collection<LookAlikeDocument>(
        COLLECTION_NAMES.lookAlikes,
      )
      .createIndex({ oldId: 1 }),
    database
      .collection<ActivityDocument>(
        COLLECTION_NAMES.activity,
      )
      .createIndex({ personId: 1, sequence: -1 }),
    database
      .collection<ActivityDocument>(
        COLLECTION_NAMES.activity,
      )
      .createIndex({ personId: 1, at: -1 }),
  ]);
}
