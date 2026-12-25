import { createNameKey } from "@/common/text/comparison-keys";
import { calculateSimilarity } from "@/common/text/trigram-similarity";
import {
  COLLECTION_NAMES,
  type FactDocument,
  type LookAlikeDocument,
  type ProjectDocument,
  type ProjectNameDocument,
  type SpaceDocument,
} from "@/database/collections";
import type { DatabaseTransaction } from "@/database/database-gateway";

import type { ProjectRow } from "../model/projects.model";

export interface ProjectDetailsRow extends ProjectRow {
  spaceName: string;
  names: string[];
  currentFactCount: number;
  latestFactAt: Date | null;
  sourceLabels: string[];
}

export interface SimilarNameRow {
  projectId: string;
  nameKey: string;
  score: number;
}

interface ProjectFilters {
  ids?: string[];
  spaceId?: string | undefined;
  isArchived?: boolean;
}

export class ProjectsRepository {
  async list(
    transaction: DatabaseTransaction,
    { ids, spaceId, isArchived }: ProjectFilters,
  ): Promise<ProjectDetailsRow[]> {
    const allowedIds =
      await transaction.getAllowedSpaceIds(false);
    if (allowedIds.length === 0) return [];
    const targetSpaceIds = spaceId
      ? allowedIds.filter((id) => id === spaceId)
      : allowedIds;
    if (targetSpaceIds.length === 0) return [];

    const query: Record<string, unknown> = {
      spaceId: { $in: targetSpaceIds },
      mergedInto: null,
    };
    if (ids !== undefined) {
      if (ids.length === 0) return [];
      query._id = { $in: ids };
    }
    if (isArchived !== undefined) {
      query.archivedAt = isArchived ? { $ne: null } : null;
    }

    const projects = await transaction.db
      .collection<ProjectDocument>(COLLECTION_NAMES.projects)
      .find(query)
      .toArray();
    if (projects.length === 0) return [];

    const projectIds = projects.map((project) => project._id);
    const [spaces, names, facts] = await Promise.all([
      transaction.db
        .collection<SpaceDocument>(COLLECTION_NAMES.spaces)
        .find(
          { _id: { $in: targetSpaceIds } },
          { projection: { name: 1 } },
        )
        .toArray(),
      transaction.db
        .collection<ProjectNameDocument>(
          COLLECTION_NAMES.projectNames,
        )
        .find({ projectId: { $in: projectIds } })
        .sort({ isMain: -1, label: 1 })
        .toArray(),
      transaction.db
        .collection<FactDocument>(COLLECTION_NAMES.facts)
        .find(
          {
            projectId: { $in: projectIds },
            endedAt: null,
          },
          {
            projection: {
              projectId: 1,
              createdAt: 1,
              sourceLabel: 1,
            },
          },
        )
        .toArray(),
    ]);

    const spaceNames = new Map(
      spaces.map((space) => [space._id, space.name]),
    );
    const namesByProject = new Map<string, string[]>();
    for (const name of names) {
      const list = namesByProject.get(name.projectId) ?? [];
      list.push(name.label);
      namesByProject.set(name.projectId, list);
    }

    const statsByProject = new Map<
      string,
      {
        count: number;
        latestAt: Date | null;
        sources: Set<string>;
      }
    >();
    for (const fact of facts) {
      if (!fact.projectId) continue;
      const stats = statsByProject.get(fact.projectId) ?? {
        count: 0,
        latestAt: null,
        sources: new Set<string>(),
      };
      stats.count += 1;
      if (
        !stats.latestAt ||
        fact.createdAt > stats.latestAt
      ) {
        stats.latestAt = fact.createdAt;
      }
      stats.sources.add(fact.sourceLabel);
      statsByProject.set(fact.projectId, stats);
    }

    return projects
      .map((project): ProjectDetailsRow => {
        const stats = statsByProject.get(project._id);
        return {
          id: project._id,
          spaceId: project.spaceId,
          description: project.description,
          createdAt: project.createdAt,
          archivedAt: project.archivedAt,
          mergedInto: project.mergedInto,
          spaceName: spaceNames.get(project.spaceId) ?? "",
          names: namesByProject.get(project._id) ?? [],
          currentFactCount: stats?.count ?? 0,
          latestFactAt: stats?.latestAt ?? null,
          sourceLabels: stats
            ? [...stats.sources].toSorted((a, b) =>
                a.localeCompare(b),
              )
            : [],
        };
      })
      .toSorted((first, second) => {
        const firstTime = (
          first.latestFactAt ?? first.createdAt
        ).getTime();
        const secondTime = (
          second.latestFactAt ?? second.createdAt
        ).getTime();
        if (secondTime !== firstTime) {
          return secondTime - firstTime;
        }
        return first.id.localeCompare(second.id);
      });
  }

  async findCurrentId(
    transaction: DatabaseTransaction,
    projectId: string,
  ): Promise<string | undefined> {
    const allowedIds =
      await transaction.getAllowedSpaceIds(false);
    if (allowedIds.length === 0) return undefined;

    const project = await transaction.db
      .collection<ProjectDocument>(COLLECTION_NAMES.projects)
      .findOne(
        { _id: projectId, spaceId: { $in: allowedIds } },
        { projection: { mergedInto: 1 } },
      );
    if (!project) return undefined;
    return project.mergedInto ?? project._id;
  }

  async listIdsByName(
    transaction: DatabaseTransaction,
    nameKeys: string[],
    spaceId?: string,
  ): Promise<{ projectId: string; nameKey: string }[]> {
    if (nameKeys.length === 0) return [];
    const allowedIds =
      await transaction.getAllowedSpaceIds(false);
    const targetSpaceIds = spaceId
      ? allowedIds.filter((id) => id === spaceId)
      : allowedIds;
    if (targetSpaceIds.length === 0) return [];

    const rows = await transaction.db
      .collection<ProjectNameDocument>(
        COLLECTION_NAMES.projectNames,
      )
      .find(
        {
          spaceId: { $in: targetSpaceIds },
          nameKey: { $in: nameKeys },
        },
        { projection: { projectId: 1, nameKey: 1 } },
      )
      .sort({ projectId: 1 })
      .toArray();
    return rows.map((row) => ({
      projectId: row.projectId,
      nameKey: row.nameKey,
    }));
  }

  async listSimilarNames(
    transaction: DatabaseTransaction,
    nameKey: string,
    {
      spaceId,
      isArchiveIncluded = false,
    }: {
      spaceId?: string | undefined;
      isArchiveIncluded?: boolean;
    },
  ): Promise<SimilarNameRow[]> {
    const allowedIds =
      await transaction.getAllowedSpaceIds(false);
    const targetSpaceIds = spaceId
      ? allowedIds.filter((id) => id === spaceId)
      : allowedIds;
    if (targetSpaceIds.length === 0) return [];

    const projectFilter: Record<string, unknown> = {
      spaceId: { $in: targetSpaceIds },
      mergedInto: null,
    };
    if (!isArchiveIncluded) {
      projectFilter.archivedAt = null;
    }
    const projects = await transaction.db
      .collection<ProjectDocument>(COLLECTION_NAMES.projects)
      .find(projectFilter, { projection: { _id: 1 } })
      .toArray();
    if (projects.length === 0) return [];

    const names = await transaction.db
      .collection<ProjectNameDocument>(
        COLLECTION_NAMES.projectNames,
      )
      .find(
        {
          projectId: {
            $in: projects.map((project) => project._id),
          },
        },
        { projection: { projectId: 1, nameKey: 1 } },
      )
      .toArray();

    return names
      .map((name) => ({
        projectId: name.projectId,
        nameKey: name.nameKey,
        score: calculateSimilarity(name.nameKey, nameKey),
      }))
      .toSorted((first, second) => {
        if (second.score !== first.score) {
          return second.score - first.score;
        }
        return first.nameKey.localeCompare(second.nameKey);
      });
  }

  async countInSpace(
    transaction: DatabaseTransaction,
    spaceId: string,
  ): Promise<number> {
    const allowedIds =
      await transaction.getAllowedSpaceIds(false);
    if (!allowedIds.includes(spaceId)) return 0;

    return transaction.db
      .collection<ProjectDocument>(COLLECTION_NAMES.projects)
      .countDocuments({ spaceId, mergedInto: null });
  }

  async insert(
    transaction: DatabaseTransaction,
    project: {
      id: string;
      spaceId: string;
      description: string;
    },
  ): Promise<string | undefined> {
    const allowedIds =
      await transaction.getAllowedSpaceIds(true);
    if (!allowedIds.includes(project.spaceId)) {
      return undefined;
    }
    const collection = transaction.db.collection<ProjectDocument>(
      COLLECTION_NAMES.projects,
    );
    const existing = await collection.findOne(
      { _id: project.id },
      { projection: { _id: 1 } },
    );
    if (existing) return undefined;

    await collection.insertOne({
      _id: project.id,
      spaceId: project.spaceId,
      description: project.description,
      createdAt: new Date(),
      archivedAt: null,
      mergedInto: null,
    });
    return project.id;
  }

  async insertNames(
    transaction: DatabaseTransaction,
    project: { id: string; spaceId: string },
    names: string[],
  ): Promise<void> {
    if (names.length === 0) return;
    await transaction.db
      .collection<ProjectNameDocument>(
        COLLECTION_NAMES.projectNames,
      )
      .insertMany(
        names.map((label, index) => {
          const nameKey = createNameKey(label);
          return {
            _id: `${project.spaceId}:${nameKey}`,
            spaceId: project.spaceId,
            projectId: project.id,
            nameKey,
            label,
            isMain: index === 0,
          };
        }),
      );
  }

  async replaceNames(
    transaction: DatabaseTransaction,
    project: { id: string; spaceId: string },
    names: string[],
  ): Promise<void> {
    await transaction.db
      .collection<ProjectNameDocument>(
        COLLECTION_NAMES.projectNames,
      )
      .deleteMany({ projectId: project.id });
    await this.insertNames(transaction, project, names);
  }

  async setDescription(
    transaction: DatabaseTransaction,
    projectId: string,
    description: string,
  ): Promise<void> {
    const allowedIds =
      await transaction.getAllowedSpaceIds(true);
    await transaction.db
      .collection<ProjectDocument>(COLLECTION_NAMES.projects)
      .updateOne(
        { _id: projectId, spaceId: { $in: allowedIds } },
        { $set: { description } },
      );
  }

  async setArchived(
    transaction: DatabaseTransaction,
    projectId: string,
    isArchived: boolean,
  ): Promise<number> {
    const allowedIds =
      await transaction.getAllowedSpaceIds(true);
    const result = await transaction.db
      .collection<ProjectDocument>(COLLECTION_NAMES.projects)
      .updateOne(
        {
          _id: projectId,
          spaceId: { $in: allowedIds },
          mergedInto: null,
        },
        { $set: { archivedAt: isArchived ? new Date() : null } },
      );
    return result.matchedCount;
  }

  async moveToSpace(
    transaction: DatabaseTransaction,
    projectId: string,
    spaceId: string,
  ): Promise<void> {
    const allowedIds =
      await transaction.getAllowedSpaceIds(true);
    if (!allowedIds.includes(spaceId)) return;

    const affected = await transaction.db
      .collection<ProjectDocument>(COLLECTION_NAMES.projects)
      .find(
        {
          $or: [{ _id: projectId }, { mergedInto: projectId }],
        },
        { projection: { _id: 1 } },
      )
      .toArray();
    const affectedIds = affected.map((item) => item._id);

    await transaction.db
      .collection<ProjectDocument>(COLLECTION_NAMES.projects)
      .updateMany(
        { _id: { $in: affectedIds } },
        { $set: { spaceId } },
      );

    const oldNames = await transaction.db
      .collection<ProjectNameDocument>(
        COLLECTION_NAMES.projectNames,
      )
      .find({ projectId: { $in: affectedIds } })
      .toArray();
    if (oldNames.length > 0) {
      await transaction.db
        .collection<ProjectNameDocument>(
          COLLECTION_NAMES.projectNames,
        )
        .deleteMany({ projectId: { $in: affectedIds } });
      await transaction.db
        .collection<ProjectNameDocument>(
          COLLECTION_NAMES.projectNames,
        )
        .insertMany(
          oldNames.map((entry) => ({
            ...entry,
            _id: `${spaceId}:${entry.nameKey}`,
            spaceId,
          })),
        );
    }

    await transaction.db
      .collection<FactDocument>(COLLECTION_NAMES.facts)
      .updateMany(
        { projectId: { $in: affectedIds } },
        { $set: { spaceId } },
      );
  }

  async turnIntoMerged(
    transaction: DatabaseTransaction,
    projectId: string,
    remainingProjectId: string,
  ): Promise<void> {
    await transaction.db
      .collection<ProjectNameDocument>(
        COLLECTION_NAMES.projectNames,
      )
      .updateMany(
        { projectId },
        {
          $set: {
            projectId: remainingProjectId,
            isMain: false,
          },
        },
      );
    await transaction.db
      .collection<ProjectDocument>(COLLECTION_NAMES.projects)
      .updateMany(
        {
          $or: [{ _id: projectId }, { mergedInto: projectId }],
        },
        {
          $set: {
            mergedInto: remainingProjectId,
            description: "",
          },
        },
      );
  }

  async remove(
    transaction: DatabaseTransaction,
    projectId: string,
  ): Promise<number> {
    if (transaction.getConnectionId()) return 0;
    const allowedIds =
      await transaction.getAllowedSpaceIds(true);
    const result = await transaction.db
      .collection<ProjectDocument>(COLLECTION_NAMES.projects)
      .deleteOne({
        _id: projectId,
        spaceId: { $in: allowedIds },
        mergedInto: null,
      });
    if (result.deletedCount === 0) return 0;

    const factIds = (
      await transaction.db
        .collection<FactDocument>(COLLECTION_NAMES.facts)
        .find({ projectId }, { projection: { _id: 1 } })
        .toArray()
    ).map((fact) => fact._id);

    await Promise.all([
      transaction.db
        .collection<ProjectDocument>(
          COLLECTION_NAMES.projects,
        )
        .deleteMany({ mergedInto: projectId }),
      transaction.db
        .collection<ProjectNameDocument>(
          COLLECTION_NAMES.projectNames,
        )
        .deleteMany({ projectId }),
      transaction.db
        .collection<FactDocument>(COLLECTION_NAMES.facts)
        .deleteMany({ projectId }),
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
}
