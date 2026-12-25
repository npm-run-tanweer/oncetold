import { listLastDays } from "@/common/calendar-days";
import { formatDate } from "@/common/format-dates";

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;

/** 24 Dec, and 24 Dec 2025 when it isn't this year. */
export function formatShortDate(
  moment: string,
  timeZone: string,
  now: Date = new Date(),
): string {
  const date = formatDate(moment, timeZone);
  const yearNow = formatDate(
    now.toISOString(),
    timeZone,
  ).slice(-4);
  return date.endsWith(yearNow) ? date.slice(0, -5) : date;
}

/** 3 hours ago, yesterday, and a date after a week. */
export function formatTimeAgo(
  moment: string,
  timeZone: string,
  now: Date = new Date(),
): string {
  const seconds =
    (now.getTime() - new Date(moment).getTime()) / 1000;
  if (seconds < MINUTE) return "just now";
  if (seconds >= WEEK) {
    return formatShortDate(moment, timeZone, now);
  }
  const words = new Intl.RelativeTimeFormat("en", {
    numeric: "auto",
  });
  if (seconds < HOUR) {
    return words.format(
      -Math.floor(seconds / MINUTE),
      "minute",
    );
  }
  return seconds < DAY
    ? words.format(-Math.floor(seconds / HOUR), "hour")
    : words.format(-Math.floor(seconds / DAY), "day");
}

/** Today, Yesterday, or Wednesday, 23 December. */
export function formatDayHeading(
  moment: string,
  timeZone: string,
  now: Date = new Date(),
): string {
  const [yesterday, today] = listLastDays(2, timeZone, now);
  const [day] = listLastDays(1, timeZone, new Date(moment));
  if (day === today) return "Today";
  if (day === yesterday) return "Yesterday";
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone,
  }).format(new Date(moment));
}

/** 14:05 */
export function formatTime(
  moment: string,
  timeZone: string,
): string {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  }).format(new Date(moment));
}
