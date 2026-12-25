import {
  COLLECTION_NAMES,
  type UptimeMinuteDocument,
} from "@/database/collections";
import type { DatabaseTransaction } from "@/database/database-gateway";

import type { UptimeDay } from "../types/service-status.types";

const DAY_MS = 24 * 60 * 60 * 1000;

function truncateToMinute(date: Date): Date {
  return new Date(Math.floor(date.getTime() / 60_000) * 60_000);
}

function truncateToUtcDay(date: Date): Date {
  return new Date(
    Date.UTC(
      date.getUTCFullYear(),
      date.getUTCMonth(),
      date.getUTCDate(),
    ),
  );
}

export class ServiceStatusRepository {
  async recordMinute(
    transaction: DatabaseTransaction,
  ): Promise<void> {
    const minute = truncateToMinute(new Date());
    await transaction.db
      .collection<UptimeMinuteDocument>(
        COLLECTION_NAMES.uptimeMinutes,
      )
      .updateOne(
        { _id: minute },
        { $setOnInsert: { _id: minute } },
        { upsert: true },
      );
  }

  async listDays(
    transaction: DatabaseTransaction,
    dayCount: number,
  ): Promise<UptimeDay[]> {
    const collection =
      transaction.db.collection<UptimeMinuteDocument>(
        COLLECTION_NAMES.uptimeMinutes,
      );
    const first = await collection
      .find()
      .sort({ _id: 1 })
      .limit(1)
      .toArray();
    const firstMinute = first[0]?._id;
    if (!firstMinute) return [];

    const thisMinute = truncateToMinute(new Date());
    const todayStart = truncateToUtcDay(thisMinute);
    const windowStart = new Date(
      todayStart.getTime() - (dayCount - 1) * DAY_MS,
    );
    const minutes = await collection
      .find({
        _id: { $gte: windowStart, $lt: thisMinute },
      })
      .toArray();

    const countsByDay = new Map<string, number>();
    for (const entry of minutes) {
      const dayKey = entry._id.toISOString().slice(0, 10);
      countsByDay.set(
        dayKey,
        (countsByDay.get(dayKey) ?? 0) + 1,
      );
    }

    const days: UptimeDay[] = [];
    for (
      let cursor = windowStart.getTime();
      cursor <= todayStart.getTime();
      cursor += DAY_MS
    ) {
      const dayEnd = Math.min(
        cursor + DAY_MS,
        thisMinute.getTime(),
      );
      if (dayEnd <= firstMinute.getTime()) continue;
      const start = Math.max(cursor, firstMinute.getTime());
      if (dayEnd <= start) continue;
      const dayKey = new Date(cursor)
        .toISOString()
        .slice(0, 10);
      days.push({
        day: dayKey,
        minutesUp: countsByDay.get(dayKey) ?? 0,
        minutesMeasured: Math.floor((dayEnd - start) / 60_000),
      });
    }
    return days;
  }
}
