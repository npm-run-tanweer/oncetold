import { limits } from "@/configuration/limits";
import type {
  DatabaseGateway,
  DatabaseTransaction,
} from "@/database/database-gateway";
import type { ActorsService } from "@/modules/connections/services/actors.service";
import type { Actor } from "@/modules/connections/types/actor.types";

import type {
  ActivityFilters,
  ActivityRepository,
  ActivityWithProjectRow,
} from "../repository/activity.repository";
import type {
  ActivityAction,
  ActivityEntry,
  ActivityOutcome,
  ActivityPage,
  DailyActivity,
} from "../types/activity.types";

export class ActivityService {
  constructor(
    private readonly gateway: DatabaseGateway,
    private readonly repository: ActivityRepository,
    private readonly actorsService: ActorsService,
  ) {}

  /** Notes what an assistant did, never what it said. */
  async recordActivity(
    transaction: DatabaseTransaction,
    actor: Actor,
    entry: {
      action: ActivityAction;
      outcome: ActivityOutcome;
      spaceId?: string | null;
      projectId?: string | null;
      itemCount?: number;
    },
  ): Promise<void> {
    await this.repository.insert(transaction, {
      personId: actor.personId,
      sourceLabel: actor.sourceLabel,
      action: entry.action,
      outcome: entry.outcome,
      spaceId: entry.spaceId ?? null,
      projectId: entry.projectId ?? null,
      itemCount: entry.itemCount ?? 0,
    });
  }

  async listActivity(
    personId: string,
    filters: ActivityFilters,
  ): Promise<ActivityPage> {
    return this.gateway.runAs(
      { kind: "person", personId },
      async (transaction) => {
        const pageSize = limits.activityRowsPerPage;
        const rows = await this.repository.list(
          transaction,
          filters,
          pageSize + 1,
        );
        const entries = rows
          .slice(0, pageSize)
          .map((row) => toActivityEntry(row));
        return {
          entries,
          nextBeforeId:
            rows.length > pageSize
              ? (entries.at(-1)?.id ?? null)
              : null,
          sourceLabels:
            await this.repository.listSourceLabels(
              transaction,
            ),
        };
      },
    );
  }

  /** Reads and saves for each day, for the charts. */
  async listDailyActivity(
    personId: string,
    dayCount: number,
  ): Promise<DailyActivity[]> {
    const identity = { kind: "person", personId } as const;
    return this.gateway.runAs(
      identity,
      async (transaction) => {
        const { timeZone } =
          await this.actorsService.loadActor(
            transaction,
            identity,
          );
        return this.repository.listDailyTotals(
          transaction,
          timeZone,
          dayCount,
        );
      },
    );
  }

  async hasSharedProject(
    personId: string,
  ): Promise<boolean> {
    return this.gateway.runAs(
      { kind: "person", personId },
      (transaction) =>
        this.repository.hasSharedProject(transaction),
    );
  }
}

function toActivityEntry(
  row: ActivityWithProjectRow,
): ActivityEntry {
  return {
    id: row.id,
    at: row.at.toISOString(),
    spaceId: row.spaceId,
    projectId: row.currentProjectId,
    projectName: row.projectName,
    sourceLabel: row.sourceLabel,
    action: row.action,
    itemCount: row.itemCount,
    outcome: row.outcome,
  };
}
