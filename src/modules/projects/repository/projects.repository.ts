import { sql } from "kysely";

import { createNameKey } from "@/common/text/comparison-keys";
import type { DatabaseTransaction } from "@/database/database-gateway";

import type { ProjectRow } from "../model/projects.model";

export interface ProjectDetailsRow extends ProjectRow {
  spaceName: string;
  /** The main name comes first, then the nicknames. */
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
  /** Projects with the newest facts come first. */
  async list(
    transaction: DatabaseTransaction,
    { ids, spaceId, isArchived }: ProjectFilters,
  ): Promise<ProjectDetailsRow[]> {
    return transaction
      .with("factTotals", (query) =>
        query
          .selectFrom("facts")
          .where("endedAt", "is", null)
          .where("projectId", "is not", null)
          .$if(ids !== undefined, (facts) =>
            facts.where("projectId", "in", ids ?? []),
          )
          .select([
            "projectId",
            sql<number>`count(*)::int`.as("total"),
            sql<Date>`max(created_at)`.as("latestAt"),
            sql<
              string[]
            >`array_agg(distinct source_label order by source_label)`.as(
              "sourceLabels",
            ),
          ])
          .groupBy("projectId"),
      )
      .selectFrom("projects")
      .innerJoin("spaces", "spaces.id", "projects.spaceId")
      .leftJoin(
        "factTotals",
        "factTotals.projectId",
        "projects.id",
      )
      .where("projects.mergedInto", "is", null)
      .$if(ids !== undefined, (query) =>
        query.where("projects.id", "in", ids ?? []),
      )
      .$if(spaceId !== undefined, (query) =>
        query.where("projects.spaceId", "=", spaceId ?? ""),
      )
      .$if(isArchived !== undefined, (query) =>
        query.where(
          "projects.archivedAt",
          isArchived ? "is not" : "is",
          null,
        ),
      )
      .selectAll("projects")
      .select([
        "spaces.name as spaceName",
        sql<string[]>`(
          select array_agg(names.label order by names.is_main desc, names.label)
            from content.project_names as names
           where names.project_id = projects.id
        )`.as("names"),
        sql<number>`coalesce(fact_totals.total, 0)`.as(
          "currentFactCount",
        ),
        "factTotals.latestAt as latestFactAt",
        sql<
          string[]
        >`coalesce(fact_totals.source_labels, '{}')`.as(
          "sourceLabels",
        ),
      ])
      .orderBy(
        sql`coalesce(fact_totals.latest_at, projects.created_at) desc`,
      )
      .orderBy("projects.id")
      .execute();
  }

  /** Follows the old id of a project that was merged. */
  async findCurrentId(
    transaction: DatabaseTransaction,
    projectId: string,
  ): Promise<string | undefined> {
    const row = await transaction
      .selectFrom("projects")
      .where("id", "=", projectId)
      .select(["id", "mergedInto"])
      .executeTakeFirst();
    return row?.mergedInto ?? row?.id;
  }

  async listIdsByName(
    transaction: DatabaseTransaction,
    nameKeys: string[],
    spaceId?: string,
  ): Promise<{ projectId: string; nameKey: string }[]> {
    return nameKeys.length === 0
      ? []
      : transaction
          .selectFrom("projectNames")
          .where("nameKey", "in", nameKeys)
          .$if(spaceId !== undefined, (query) =>
            query.where("spaceId", "=", spaceId ?? ""),
          )
          .select(["projectId", "nameKey"])
          .orderBy("projectId")
          .execute();
  }

  /** The closest names first. */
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
    return transaction
      .selectFrom("projectNames")
      .innerJoin(
        "projects",
        "projects.id",
        "projectNames.projectId",
      )
      .$if(!isArchiveIncluded, (query) =>
        query.where("projects.archivedAt", "is", null),
      )
      .$if(spaceId !== undefined, (query) =>
        query.where(
          "projectNames.spaceId",
          "=",
          spaceId ?? "",
        ),
      )
      .select([
        "projectNames.projectId",
        "projectNames.nameKey",
        sql<number>`similarity(project_names.name_key, ${nameKey})`.as(
          "score",
        ),
      ])
      .orderBy("score", "desc")
      .orderBy("projectNames.nameKey")
      .execute();
  }

  async countInSpace(
    transaction: DatabaseTransaction,
    spaceId: string,
  ): Promise<number> {
    const row = await transaction
      .selectFrom("projects")
      .where("spaceId", "=", spaceId)
      .where("mergedInto", "is", null)
      .select(sql<number>`count(*)::int`.as("total"))
      .executeTakeFirstOrThrow();
    return row.total;
  }

  async insert(
    transaction: DatabaseTransaction,
    project: {
      id: string;
      spaceId: string;
      description: string;
    },
  ): Promise<string | undefined> {
    const row = await transaction
      .insertInto("projects")
      .values(project)
      .onConflict((conflict) =>
        conflict.column("id").doNothing(),
      )
      .returning("id")
      .executeTakeFirst();
    return row?.id;
  }

  /** Stores the main name first, then the nicknames. */
  async insertNames(
    transaction: DatabaseTransaction,
    project: { id: string; spaceId: string },
    names: string[],
  ): Promise<void> {
    await transaction
      .insertInto("projectNames")
      .values(
        names.map((label, index) => ({
          spaceId: project.spaceId,
          projectId: project.id,
          nameKey: createNameKey(label),
          label,
          isMain: index === 0,
        })),
      )
      .execute();
  }

  async replaceNames(
    transaction: DatabaseTransaction,
    project: { id: string; spaceId: string },
    names: string[],
  ): Promise<void> {
    await transaction
      .deleteFrom("projectNames")
      .where("projectId", "=", project.id)
      .execute();
    await this.insertNames(transaction, project, names);
  }

  async setDescription(
    transaction: DatabaseTransaction,
    projectId: string,
    description: string,
  ): Promise<void> {
    await transaction
      .updateTable("projects")
      .set({ description })
      .where("id", "=", projectId)
      .execute();
  }

  async setArchived(
    transaction: DatabaseTransaction,
    projectId: string,
    isArchived: boolean,
  ): Promise<number> {
    const result = await transaction
      .updateTable("projects")
      .set({
        archivedAt: isArchived ? sql<Date>`now()` : null,
      })
      .where("id", "=", projectId)
      .where("mergedInto", "is", null)
      .executeTakeFirst();
    return Number(result.numUpdatedRows);
  }

  /** The names and facts follow, and so do merged ids. */
  async moveToSpace(
    transaction: DatabaseTransaction,
    projectId: string,
    spaceId: string,
  ): Promise<void> {
    await transaction
      .updateTable("projects")
      .set({ spaceId })
      .where((expression) =>
        expression.or([
          expression("id", "=", projectId),
          expression("mergedInto", "=", projectId),
        ]),
      )
      .execute();
  }

  /** Leaves only an id that leads to the other project. */
  async turnIntoMerged(
    transaction: DatabaseTransaction,
    projectId: string,
    remainingProjectId: string,
  ): Promise<void> {
    await transaction
      .updateTable("projectNames")
      .set({
        projectId: remainingProjectId,
        isMain: false,
      })
      .where("projectId", "=", projectId)
      .execute();
    await transaction
      .updateTable("projects")
      .set({
        mergedInto: remainingProjectId,
        description: "",
      })
      .where((expression) =>
        expression.or([
          expression("id", "=", projectId),
          expression("mergedInto", "=", projectId),
        ]),
      )
      .execute();
  }

  async remove(
    transaction: DatabaseTransaction,
    projectId: string,
  ): Promise<number> {
    const result = await transaction
      .deleteFrom("projects")
      .where("id", "=", projectId)
      .where("mergedInto", "is", null)
      .executeTakeFirst();
    return Number(result.numDeletedRows);
  }
}
