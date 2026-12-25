import { type Insertable, sql } from "kysely";

import {
  createImportLabel,
  WEBSITE_LABEL,
} from "@/common/source-labels";
import type { DatabaseTransaction } from "@/database/database-gateway";

import type {
  ActivityRow,
  ActivityTable,
} from "../model/activity.model";
import type { ActivityAction } from "../types/activity.types";

export interface ActivityWithProjectRow extends ActivityRow {
  projectName: string | null;
  /** Another one than before, if it was merged. */
  currentProjectId: string | null;
}

export interface DailyActivityRow {
  day: string;
  sourceLabel: string;
  readCount: number;
  savedCount: number;
}

export interface ActivityFilters {
  beforeId?: string | undefined;
  sourceLabel?: string | undefined;
  actions?: ActivityAction[] | undefined;
}

export class ActivityRepository {
  async insert(
    transaction: DatabaseTransaction,
    entry: Insertable<ActivityTable>,
  ): Promise<void> {
    await transaction
      .insertInto("activity")
      .values(entry)
      .execute();
  }

  /** The newest entries first. */
  async list(
    transaction: DatabaseTransaction,
    filters: ActivityFilters,
    maximumCount: number,
  ): Promise<ActivityWithProjectRow[]> {
    const { beforeId, sourceLabel, actions } = filters;
    return transaction
      .selectFrom("activity")
      .leftJoin(
        "projects",
        "projects.id",
        "activity.projectId",
      )
      .leftJoin("projectNames", (join) =>
        join
          .on(
            sql<boolean>`project_names.project_id = coalesce(projects.merged_into, projects.id)`,
          )
          .on("projectNames.isMain", "=", true),
      )
      .$if(beforeId !== undefined, (query) =>
        query.where("activity.id", "<", beforeId ?? "0"),
      )
      .$if(sourceLabel !== undefined, (query) =>
        query.where(
          "activity.sourceLabel",
          "=",
          sourceLabel ?? "",
        ),
      )
      .$if(actions !== undefined, (query) =>
        query.where("activity.action", "in", actions ?? []),
      )
      .selectAll("activity")
      .select([
        "projectNames.label as projectName",
        sql<
          string | null
        >`coalesce(projects.merged_into, activity.project_id)`.as(
          "currentProjectId",
        ),
      ])
      .orderBy("activity.id", "desc")
      .limit(maximumCount)
      .execute();
  }

  async listSourceLabels(
    transaction: DatabaseTransaction,
  ): Promise<string[]> {
    const rows = await transaction
      .selectFrom("activity")
      .select("sourceLabel")
      .distinct()
      .orderBy("sourceLabel")
      .execute();
    return rows.map((row) => row.sourceLabel);
  }

  /** Reads and saves of each source on each day. */
  async listDailyTotals(
    transaction: DatabaseTransaction,
    timeZone: string,
    dayCount: number,
  ): Promise<DailyActivityRow[]> {
    const result = await sql<DailyActivityRow>`
      select to_char(at at time zone ${timeZone}, 'YYYY-MM-DD') as day,
             source_label,
             (count(*) filter (where action in ('read', 'searched')))::int as read_count,
             coalesce(sum(item_count) filter (where action in ('saved', 'created_project')), 0)::int as saved_count
        from content.activity
       where outcome = 'ok'
         and at >= (date_trunc('day', now() at time zone ${timeZone})
                    - make_interval(days => ${dayCount - 1})) at time zone ${timeZone}
       group by 1, 2
       order by 1, 2
    `.execute(transaction);
    return result.rows;
  }

  /**
   * True once one assistant has saved something and another
   * one has read the same project afterwards.
   */
  async hasSharedProject(
    transaction: DatabaseTransaction,
  ): Promise<boolean> {
    const result = await sql<{ isShared: boolean }>`
      select exists (
        select 1
          from content.activity as saving
          join content.activity as reading
            on reading.project_id = saving.project_id
           and reading.source_label <> saving.source_label
           and reading.id > saving.id
         where saving.action in ('saved', 'created_project')
           and saving.outcome = 'ok'
           and saving.source_label <> ${WEBSITE_LABEL}
           and saving.source_label not like ${createImportLabel("%")}
           and reading.action in ('read', 'searched')
           and reading.outcome = 'ok'
      ) as is_shared
    `.execute(transaction);
    return result.rows[0]?.isShared ?? false;
  }
}
