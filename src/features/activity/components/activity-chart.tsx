"use client";

import { useId } from "react";
import {
  Bar,
  BarChart,
  BarStack,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { HatchedPattern } from "@/components/charts/hatched-pattern";

import type {
  ActivityDay,
  ActivitySource,
  ArrangedActivity,
} from "../helpers/arrange-daily-activity";
import { formatDay } from "../helpers/format-day";

const CHART_HEIGHT = 220;
const axisTextStyle = {
  fill: "var(--muted-foreground)",
  fontSize: 13,
};

/**
 * One bar for each day, stacked by assistant. Reading is
 * hatched and saving is solid, in the assistant's colour.
 */
export function ActivityChart({
  activity: { days, sources },
  isHatched,
}: {
  activity: ArrangedActivity;
  isHatched: boolean;
}) {
  const id = useId();
  const createPatternId = (source: ActivitySource) =>
    `${id}-${source.key}`;
  return (
    <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
      <BarChart
        data={days}
        margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
        barCategoryGap="22%"
      >
        <defs>
          {sources.map((source) => (
            <HatchedPattern
              key={source.key}
              id={createPatternId(source)}
              colour={source.colour}
            />
          ))}
        </defs>
        <CartesianGrid
          vertical={false}
          stroke="var(--border)"
        />
        <XAxis
          dataKey="day"
          ticks={listTicks(days)}
          tickFormatter={formatDay}
          tick={axisTextStyle}
          tickLine={false}
          axisLine={{ stroke: "var(--border-strong)" }}
          tickMargin={10}
          interval="preserveStartEnd"
        />
        <YAxis
          allowDecimals={false}
          tick={axisTextStyle}
          tickCount={4}
          tickLine={false}
          axisLine={false}
          width={32}
        />
        <Tooltip
          cursor={{ fill: "var(--panel-strong)" }}
          isAnimationActive={false}
          content={({ active, label }) => {
            const day = days.find(
              (candidate) => candidate.day === label,
            );
            return active && day ? (
              <DayDetails day={day} sources={sources} />
            ) : null;
          }}
        />
        <BarStack radius={[4, 4, 0, 0]}>
          {sources.map((source) => (
            <Bar
              key={source.key}
              name={source.name}
              dataKey={(day: ActivityDay) =>
                day.counts[source.key] ?? 0
              }
              fill={
                isHatched
                  ? `url(#${createPatternId(source)})`
                  : source.colour
              }
              stroke="var(--background)"
              strokeWidth={1}
              animationDuration={450}
              animationEasing="ease-out"
            />
          ))}
        </BarStack>
      </BarChart>
    </ResponsiveContainer>
  );
}

function DayDetails({
  day,
  sources,
}: {
  day: ActivityDay;
  sources: ActivitySource[];
}) {
  const activeSources = sources.filter(
    (source) => day.counts[source.key],
  );
  return (
    <div className="grid min-w-40 gap-2 rounded-lg border bg-popover px-4 py-3 text-sm">
      <p className="text-foreground">
        {formatDay(day.day)}
      </p>
      {activeSources.length === 0 ? (
        <p className="text-muted-foreground">Nothing</p>
      ) : (
        <ul className="grid gap-1">
          {activeSources.map((source) => (
            <li
              key={source.key}
              className="flex items-center gap-2"
            >
              <span
                aria-hidden
                className="size-2.5 rounded-[3px]"
                style={{ backgroundColor: source.colour }}
              />
              <span className="flex-1">{source.name}</span>
              <span className="tabular-nums">
                {day.counts[source.key]}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** The first, the middle and the last day. */
function listTicks(days: ActivityDay[]): string[] {
  return [0, Math.floor(days.length / 2), days.length - 1]
    .flatMap((index) => days[index] ?? [])
    .map(({ day }) => day);
}
