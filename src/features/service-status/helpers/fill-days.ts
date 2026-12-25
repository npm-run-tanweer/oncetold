import type { UptimeDay } from "@/modules/service-status/types/service-status.types";

export interface ShownDay {
  /** For example 2026-12-25. */
  day: string;
  state: "up" | "down" | "unmeasured";
  minutesDown: number;
  /** From 0 to 1. */
  shareUp: number;
}

const DAY_IN_MILLISECONDS = 86_400_000;

/** Adds the days before the first one that was measured. */
export function fillDays(
  days: UptimeDay[],
  today: Date,
  dayCount: number,
): ShownDay[] {
  const measuredDays = new Map(
    days.map((entry) => [entry.day, entry]),
  );
  return Array.from({ length: dayCount }, (_, index) => {
    const distance = dayCount - 1 - index;
    const day = new Date(
      today.getTime() - distance * DAY_IN_MILLISECONDS,
    )
      .toISOString()
      .slice(0, 10);
    const entry = measuredDays.get(day);
    if (!entry) {
      return {
        day,
        state: "unmeasured",
        minutesDown: 0,
        shareUp: 0,
      };
    }
    const { minutesUp, minutesMeasured } = entry;
    const minutesDown = Math.max(
      0,
      minutesMeasured - minutesUp,
    );
    return {
      day,
      state: minutesDown > 0 ? "down" : "up",
      minutesDown,
      shareUp: minutesUp / minutesMeasured,
    };
  });
}
