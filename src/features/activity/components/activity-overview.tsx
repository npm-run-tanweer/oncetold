"use client";

import { useMemo, useState } from "react";

import { listLastDays } from "@/common/calendar-days";
import { useTimeZone } from "@/components/dates/time-zone";
import { Disclosure } from "@/components/user-interface/disclosure";
import { SegmentedChoice } from "@/components/user-interface/segmented-choice";
import { Skeleton } from "@/components/user-interface/skeleton";

import {
  type ActivityMeasure,
  type ArrangedActivity,
  arrangeDailyActivity,
} from "../helpers/arrange-daily-activity";
import { formatDay } from "../helpers/format-day";
import { useDailyActivity } from "../hooks/use-activity";
import { ActivityChart } from "./activity-chart";

const SHOWN_DAYS = 30;

const MEASURES = [
  { value: "readCount", label: "Times read" },
  { value: "savedCount", label: "Facts saved" },
] as const;

/** How much each assistant used the shared facts. */
export function ActivityOverview() {
  const timeZone = useTimeZone();
  const { data: rows, error } =
    useDailyActivity(SHOWN_DAYS);
  const [measure, setMeasure] =
    useState<ActivityMeasure>("readCount");
  const activity = useMemo(
    () =>
      arrangeDailyActivity(
        rows ?? [],
        measure,
        listLastDays(SHOWN_DAYS, timeZone),
      ),
    [rows, measure, timeZone],
  );
  if (error || rows?.length === 0) return null;
  return (
    <section aria-labelledby="activity-overview">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5">
        <h2 id="activity-overview" className="text-lg">
          The last {SHOWN_DAYS} days
        </h2>
        <SegmentedChoice
          label="What to count"
          size="small"
          options={MEASURES}
          value={measure}
          onValueChange={setMeasure}
        />
      </div>
      {rows ? (
        <>
          <ActivityChart
            activity={activity}
            isHatched={measure === "readCount"}
          />
          <SourceTotals activity={activity} />
          <DayTable activity={activity} />
        </>
      ) : (
        <Skeleton className="h-55" />
      )}
    </section>
  );
}

/** Names the colours, with the total of each assistant. */
function SourceTotals({
  activity: { sources },
}: {
  activity: ArrangedActivity;
}) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 pt-4 text-sm">
      {sources.map((source) => (
        <li
          key={source.key}
          className="flex items-center gap-2"
        >
          <span
            aria-hidden
            className="size-3 rounded-[3px]"
            style={{ backgroundColor: source.colour }}
          />
          {source.name}
          <span className="text-muted-foreground tabular-nums">
            {source.total}
          </span>
        </li>
      ))}
    </ul>
  );
}

function DayTable({
  activity: { days, sources },
}: {
  activity: ArrangedActivity;
}) {
  const activeDays = days
    .filter(({ counts }) => Object.keys(counts).length > 0)
    .toReversed();
  return (
    <Disclosure
      label="Show as a table"
      className="pt-3 text-sm"
    >
      <div className="max-h-80 overflow-auto pt-3">
        <table className="w-full border-collapse text-left tabular-nums">
          <thead>
            <tr className="border-b">
              <th className="py-2 pr-4">Day</th>
              {sources.map((source) => (
                <th key={source.key} className="py-2 pr-4">
                  {source.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {activeDays.map(({ day, counts }) => (
              <tr key={day} className="border-b">
                <th className="py-2 pr-4 font-normal">
                  {formatDay(day)}
                </th>
                {sources.map((source) => (
                  <td
                    key={source.key}
                    className="py-2 pr-4"
                  >
                    {counts[source.key] ?? 0}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Disclosure>
  );
}
