import {
  createImportLabel,
  WEBSITE_LABEL,
} from "@/common/source-labels";
import {
  COLLECTION_NAMES,
  type ActivityDocument,
  type ProjectDocument,
  type ProjectNameDocument,
} from "@/database/collections";
import type { DatabaseTransaction } from "@/database/database-gateway";

import type { ActivityRow } from "../model/activity.model";
import type {
  ActivityAction,
  ActivityOutcome,
} from "../types/activity.types";

export interface ActivityWithProjectRow extends ActivityRow {
  projectName: string | null;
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

interface NewActivityEntry {
  personId: string;
  sourceLabel: string;
  action: ActivityAction;
  outcome: ActivityOutcome;
  spaceId: string | null;
  projectId: string | null;
  itemCount: number;
}

function formatDayInZone(
  date: Date,
  timeZone: string,
): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(date);
}

export class ActivityRepository {
  async insert(
    transaction: DatabaseTransaction,
    entry: NewActivityEntry,
  ): Promise<void> {
    const sequence =
      await transaction.nextSequence("activity");
    await transaction.db
      .collection<ActivityDocument>(
        COLLECTION_NAMES.activity,
      )
      .insertOne({
        _id: String(sequence),
        sequence,
        at: new Date(),
        ...entry,
      });
  }

  async list(
    transaction: DatabaseTransaction,
    filters: ActivityFilters,
    maximumCount: number,
  ): Promise<ActivityWithProjectRow[]> {
    const personId = await transaction.getPersonId();
    if (!personId) return [];

    const query: Record<string, unknown> = { personId };
    if (filters.beforeId !== undefined) {
      query.sequence = {
        $lt: Number(filters.beforeId || "0"),
      };
    }
    if (filters.sourceLabel !== undefined) {
      query.sourceLabel = filters.sourceLabel;
    }
    if (filters.actions !== undefined) {
      query.action = { $in: filters.actions };
    }

    const docs = await transaction.db
      .collection<ActivityDocument>(
        COLLECTION_NAMES.activity,
      )
      .find(query)
      .sort({ sequence: -1 })
      .limit(maximumCount)
      .toArray();
    if (docs.length === 0) return [];

    const projectIds = [
      ...new Set(
        docs.flatMap((doc) => doc.projectId ?? []),
      ),
    ];
    const projects =
      projectIds.length > 0
        ? await transaction.db
            .collection<ProjectDocument>(
              COLLECTION_NAMES.projects,
            )
            .find(
              { _id: { $in: projectIds } },
              { projection: { mergedInto: 1 } },
            )
            .toArray()
        : [];
    const mergedMap = new Map(
      projects.map((p) => [p._id, p.mergedInto ?? p._id]),
    );
    const currentIds = [...new Set(mergedMap.values())];
    const names =
      currentIds.length > 0
        ? await transaction.db
            .collection<ProjectNameDocument>(
              COLLECTION_NAMES.projectNames,
            )
            .find(
              {
                projectId: { $in: currentIds },
                isMain: true,
              },
              { projection: { projectId: 1, label: 1 } },
            )
            .toArray()
        : [];
    const nameMap = new Map(
      names.map((n) => [n.projectId, n.label]),
    );

    return docs.map((doc) => {
      const currentProjectId = doc.projectId
        ? (mergedMap.get(doc.projectId) ?? doc.projectId)
        : null;
      return {
        id: doc._id,
        at: doc.at,
        personId: doc.personId,
        spaceId: doc.spaceId,
        projectId: doc.projectId,
        sourceLabel: doc.sourceLabel,
        action: doc.action,
        itemCount: doc.itemCount,
        outcome: doc.outcome,
        currentProjectId,
        projectName: currentProjectId
          ? (nameMap.get(currentProjectId) ?? null)
          : null,
      };
    });
  }

  async listSourceLabels(
    transaction: DatabaseTransaction,
  ): Promise<string[]> {
    const personId = await transaction.getPersonId();
    if (!personId) return [];
    const labels = await transaction.db
      .collection<ActivityDocument>(
        COLLECTION_NAMES.activity,
      )
      .distinct("sourceLabel", { personId });
    return labels.toSorted((a, b) => a.localeCompare(b));
  }

  async listDailyTotals(
    transaction: DatabaseTransaction,
    timeZone: string,
    dayCount: number,
  ): Promise<DailyActivityRow[]> {
    const personId = await transaction.getPersonId();
    if (!personId) return [];

    const cutoff = new Date(
      Date.now() - dayCount * 24 * 60 * 60 * 1000,
    );
    const docs = await transaction.db
      .collection<ActivityDocument>(
        COLLECTION_NAMES.activity,
      )
      .find({
        personId,
        outcome: "ok",
        at: { $gte: cutoff },
      })
      .toArray();

    const buckets = new Map<string, DailyActivityRow>();
    const earliestDay = formatDayInZone(
      new Date(
        Date.now() - (dayCount - 1) * 24 * 60 * 60 * 1000,
      ),
      timeZone,
    );
    for (const doc of docs) {
      const day = formatDayInZone(doc.at, timeZone);
      if (day < earliestDay) continue;
      const key = `${day}|${doc.sourceLabel}`;
      const bucket = buckets.get(key) ?? {
        day,
        sourceLabel: doc.sourceLabel,
        readCount: 0,
        savedCount: 0,
      };
      if (
        doc.action === "read" ||
        doc.action === "searched"
      ) {
        bucket.readCount += 1;
      } else if (
        doc.action === "saved" ||
        doc.action === "created_project"
      ) {
        bucket.savedCount += doc.itemCount;
      }
      buckets.set(key, bucket);
    }

    return [...buckets.values()].toSorted((first, second) => {
      if (first.day !== second.day) {
        return first.day.localeCompare(second.day);
      }
      return first.sourceLabel.localeCompare(
        second.sourceLabel,
      );
    });
  }

  async hasSharedProject(
    transaction: DatabaseTransaction,
  ): Promise<boolean> {
    const personId = await transaction.getPersonId();
    if (!personId) return false;

    const importPrefix = createImportLabel("");
    const entries = await transaction.db
      .collection<ActivityDocument>(
        COLLECTION_NAMES.activity,
      )
      .find(
        {
          personId,
          outcome: "ok",
          projectId: { $ne: null },
        },
        {
          projection: {
            sequence: 1,
            projectId: 1,
            sourceLabel: 1,
            action: 1,
          },
        },
      )
      .sort({ sequence: 1 })
      .toArray();

    const firstSaveByProject = new Map<
      string,
      Map<string, number>
    >();
    for (const entry of entries) {
      if (!entry.projectId) continue;
      if (
        entry.action === "saved" ||
        entry.action === "created_project"
      ) {
        if (
          entry.sourceLabel === WEBSITE_LABEL ||
          entry.sourceLabel.startsWith(importPrefix)
        ) {
          continue;
        }
        const bySource =
          firstSaveByProject.get(entry.projectId) ??
          new Map<string, number>();
        if (!bySource.has(entry.sourceLabel)) {
          bySource.set(entry.sourceLabel, entry.sequence);
        }
        firstSaveByProject.set(entry.projectId, bySource);
      } else if (
        entry.action === "read" ||
        entry.action === "searched"
      ) {
        const saves = firstSaveByProject.get(
          entry.projectId,
        );
        if (!saves) continue;
        for (const [saveSource, saveSeq] of saves) {
          if (
            saveSource !== entry.sourceLabel &&
            entry.sequence > saveSeq
          ) {
            return true;
          }
        }
      }
    }
    return false;
  }
}
