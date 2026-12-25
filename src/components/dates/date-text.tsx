"use client";

import { formatDateAndTime } from "@/common/format-dates";

import {
  formatShortDate,
  formatTimeAgo,
} from "./format-moments";
import { useTimeZone } from "./time-zone";

/** A date in the person's time zone, with the time on hover. */
export function DateText({
  moment,
  isTimeAgo = false,
  className,
}: {
  moment: string;
  isTimeAgo?: boolean;
  className?: string;
}) {
  const timeZone = useTimeZone();
  const format = isTimeAgo
    ? formatTimeAgo
    : formatShortDate;
  return (
    <time
      dateTime={moment}
      title={formatDateAndTime(moment, timeZone)}
      className={className}
    >
      {format(moment, timeZone)}
    </time>
  );
}
