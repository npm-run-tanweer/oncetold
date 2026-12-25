import type { UptimeDay } from "../types/service-status.types";

const PERCENT = 100;
const DECIMALS = 2;

/**
 * The share of minutes in percent, or null when nothing
 * was measured. It is rounded down, so that a missed
 * minute never reads as 100.
 */
export function countUptime(
  days: Pick<UptimeDay, "minutesUp" | "minutesMeasured">[],
): number | null {
  let up = 0;
  let measured = 0;
  for (const { minutesUp, minutesMeasured } of days) {
    up += minutesUp;
    measured += minutesMeasured;
  }
  if (measured === 0) return null;
  const factor = 10 ** DECIMALS;
  return (
    Math.floor((up * PERCENT * factor) / measured) / factor
  );
}
