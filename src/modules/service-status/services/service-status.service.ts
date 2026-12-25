import { durations } from "@/configuration/durations";
import type { DatabaseGateway } from "@/database/database-gateway";
import { writeLog } from "@/server/logging/write-log";

import type { ServiceStatusRepository } from "../repository/service-status.repository";
import type {
  ServiceStatus,
  UptimeDay,
} from "../types/service-status.types";

const DAYS_SHOWN = 90;

/** Whether the service works, now and in the past. */
export class ServiceStatusService {
  private lastAnswer: Promise<ServiceStatus> | null = null;
  private answeredAt = 0;

  constructor(
    private readonly gateway: DatabaseGateway,
    private readonly repository: ServiceStatusRepository,
  ) {}

  isWorking(): Promise<boolean> {
    return this.gateway.isReachable();
  }

  /** Writes down that this minute was a good one. */
  async recordMinute(): Promise<void> {
    if (!(await this.isWorking())) {
      throw new Error("The database can't be reached.");
    }
    await this.gateway.runWithoutIdentity((transaction) =>
      this.repository.recordMinute(transaction),
    );
  }

  /** Anyone can ask, so one answer serves many of them. */
  readStatus(): Promise<ServiceStatus> {
    const age = Date.now() - this.answeredAt;
    if (
      !this.lastAnswer ||
      age > durations.statusAnswer * 1000
    ) {
      this.answeredAt = Date.now();
      this.lastAnswer = this.checkNow();
    }
    return this.lastAnswer;
  }

  private async checkNow(): Promise<ServiceStatus> {
    const [isWorking, days] = await Promise.all([
      this.isWorking(),
      this.listDays(),
    ]);
    return { isWorking, checkedAt: new Date(), days };
  }

  /** The page has to work when the database doesn't. */
  private async listDays(): Promise<UptimeDay[]> {
    try {
      return await this.gateway.runWithoutIdentity(
        (transaction) =>
          this.repository.listDays(transaction, DAYS_SHOWN),
      );
    } catch (error) {
      writeLog("warning", "uptime_not_read", {
        errorName:
          error instanceof Error ? error.name : "unknown",
      });
      return [];
    }
  }
}
