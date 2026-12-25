import { sql } from "kysely";

import type { DatabaseTransaction } from "@/database/database-gateway";

import type { UptimeDay } from "../types/service-status.types";

export class ServiceStatusRepository {
  async recordMinute(
    transaction: DatabaseTransaction,
  ): Promise<void> {
    await sql`select content.record_uptime()`.execute(
      transaction,
    );
  }

  async listDays(
    transaction: DatabaseTransaction,
    dayCount: number,
  ): Promise<UptimeDay[]> {
    const result = await sql<UptimeDay>`
      select day, minutes_up, minutes_measured
        from content.read_uptime(${dayCount})
    `.execute(transaction);
    return result.rows;
  }
}
