/** One day in UTC, counted in minutes. */
export interface UptimeDay {
  /** For example 2026-12-25. */
  day: string;
  minutesUp: number;
  /** Less than a whole day on the first and last one. */
  minutesMeasured: number;
}

export interface ServiceStatus {
  isWorking: boolean;
  checkedAt: Date;
  /** Oldest first. Empty before the first minute. */
  days: UptimeDay[];
}
