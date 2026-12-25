"use client";

import { useState } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";
import { Disclosure } from "@/components/user-interface/disclosure";

import { statusTexts } from "../content/status-texts";
import type { ShownDay } from "../helpers/fill-days";

const DAY_FORMAT = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** A short outage has to stay visible in a tall bar. */
const SMALLEST_GAP = 0.12;

function formatDay(day: string): string {
  return DAY_FORMAT.format(new Date(day));
}

function describeDay({
  state,
  minutesDown,
}: ShownDay): string {
  if (state === "unmeasured") {
    return statusTexts.legend.unmeasured;
  }
  if (state === "up") return statusTexts.legend.up;
  const unit = minutesDown === 1 ? "minute" : "minutes";
  return `Down for ${minutesDown} ${unit}`;
}

/** One bar for each day. The gap on top is lost time. */
export function UptimeChart({
  days,
}: {
  days: ShownDay[];
}) {
  const [pointedDay, setPointedDay] =
    useState<ShownDay | null>(null);
  const measuredDays = days.filter(
    ({ state }) => state !== "unmeasured",
  );
  const { legend } = statusTexts;
  return (
    <div className="grid gap-5">
      <div
        aria-hidden
        className="flex h-36 items-end gap-px sm:h-52 sm:gap-1"
        onPointerLeave={() => setPointedDay(null)}
      >
        {days.map((day) => (
          <DayBar
            key={day.day}
            day={day}
            isPointedAt={day === pointedDay}
            onPoint={() => setPointedDay(day)}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-3 text-[0.9375rem]">
        <p aria-hidden className="tabular-nums">
          {pointedDay ? (
            <>
              <span className="text-foreground">
                {formatDay(pointedDay.day)}
              </span>{" "}
              {describeDay(pointedDay)}
            </>
          ) : (
            <span className="text-muted-foreground">
              {statusTexts.pickDay}
            </span>
          )}
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-1 text-muted-foreground">
          <LegendItem mark="bg-accent" label={legend.up} />
          <LegendItem
            mark="bg-(--assistant-claude)"
            label={legend.down}
          />
          <LegendItem
            mark="bg-panel-strong"
            label={legend.unmeasured}
          />
        </ul>
      </div>
      {measuredDays.length > 0 ? (
        <Disclosure label={statusTexts.allDays}>
          <table className="mt-3 w-full max-w-[40rem] text-left tabular-nums">
            <thead>
              <tr className="border-y text-sm text-muted-foreground">
                {statusTexts.columns.map((column) => (
                  <th
                    key={column}
                    scope="col"
                    className="py-2 pr-6 font-normal"
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {measuredDays
                .toReversed()
                .map(({ day, shareUp, minutesDown }) => (
                  <tr key={day} className="border-b">
                    <th
                      scope="row"
                      className="py-2 pr-6 font-normal"
                    >
                      {formatDay(day)}
                    </th>
                    <td className="py-2 pr-6">
                      {Math.floor(shareUp * 10_000) / 100}%
                    </td>
                    <td className="py-2">{minutesDown}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </Disclosure>
      ) : null}
    </div>
  );
}

function DayBar({
  day: { state, shareUp },
  isPointedAt,
  onPoint,
}: {
  day: ShownDay;
  isPointedAt: boolean;
  onPoint: () => void;
}) {
  const gap =
    state === "down"
      ? Math.max(SMALLEST_GAP, 1 - shareUp)
      : 0;
  return (
    <div
      onPointerEnter={onPoint}
      className={combineClassNames(
        "flex h-full flex-1 flex-col gap-0.5 transition-opacity duration-150",
        isPointedAt && "opacity-60",
      )}
    >
      {state === "down" ? (
        <span
          className="rounded-t-sm bg-(--assistant-claude)"
          style={{ height: `${gap * 100}%` }}
        />
      ) : null}
      <span
        className={combineClassNames(
          "flex-1 rounded-sm",
          state === "unmeasured"
            ? "bg-panel-strong"
            : "bg-accent",
        )}
      />
    </div>
  );
}

function LegendItem({
  mark,
  label,
}: {
  mark: string;
  label: string;
}) {
  return (
    <li className="flex items-center gap-2">
      <span
        aria-hidden
        className={combineClassNames(
          "size-3 rounded-sm",
          mark,
        )}
      />
      {label}
    </li>
  );
}
