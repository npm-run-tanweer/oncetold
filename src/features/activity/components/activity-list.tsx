"use client";

import { useTimeZone } from "@/components/dates/time-zone";
import { formatDayHeading } from "@/components/dates/format-moments";
import { EmptyState } from "@/components/page/empty-state";
import { ListSkeleton } from "@/components/page/list-skeleton";
import { LoadProblem } from "@/components/page/load-problem";
import { Button } from "@/components/user-interface/button";
import { SegmentedChoice } from "@/components/user-interface/segmented-choice";
import { Select } from "@/components/user-interface/select";

import { useActivity } from "../hooks/use-activity";
import type { ActivityFilters } from "../requests/activity.requests";
import { ActivityRow } from "./activity-row";

const SHOWN_ACTIONS = [
  { value: "all", label: "Everything" },
  { value: "reads", label: "Read" },
  { value: "changes", label: "Changed" },
] as const;

const EVERYONE = "everyone";

export function ActivityList({
  filters,
  onFiltersChange,
}: {
  filters: ActivityFilters;
  onFiltersChange: (filters: ActivityFilters) => void;
}) {
  const activity = useActivity(filters);
  const sourceLabels =
    activity.data?.pages[0]?.sourceLabels ?? [];
  return (
    <section aria-label="Everything that happened">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-6">
        <SegmentedChoice
          label="What to show"
          options={SHOWN_ACTIONS}
          value={filters.show ?? "all"}
          onValueChange={(show) =>
            onFiltersChange({
              ...filters,
              show: show === "all" ? undefined : show,
            })
          }
        />
        <Select
          aria-label="Whose activity to show"
          className="h-10 w-auto min-w-44 px-4 text-[0.9375rem]"
          options={[
            { value: EVERYONE, label: "Every assistant" },
            ...sourceLabels.map((label) => ({
              value: label,
              label,
            })),
          ]}
          value={filters.sourceLabel ?? EVERYONE}
          onValueChange={(label) =>
            onFiltersChange({
              ...filters,
              sourceLabel:
                label === EVERYONE ? undefined : label,
            })
          }
        />
      </div>
      <LoadedActivity activity={activity} />
    </section>
  );
}

function LoadedActivity({
  activity: {
    data,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  },
}: {
  activity: ReturnType<typeof useActivity>;
}) {
  const timeZone = useTimeZone();
  if (!data) {
    return error ? (
      <LoadProblem
        message={error.message}
        onRetry={() => void refetch()}
      />
    ) : (
      <ListSkeleton rowCount={6} />
    );
  }

  const entries = data.pages.flatMap(
    (page) => page.entries,
  );
  if (entries.length === 0) {
    return (
      <EmptyState
        title="Nothing here"
        text="As soon as an assistant reads or saves something, it shows up here."
      />
    );
  }
  const entriesByDay = Map.groupBy(entries, (entry) =>
    formatDayHeading(entry.at, timeZone),
  );
  return (
    <div className="grid gap-10">
      {[...entriesByDay].map(([day, entriesOfDay]) => (
        <section key={day}>
          <h2 className="pb-3 text-lg">{day}</h2>
          <ul className="border-b">
            {entriesOfDay.map((entry) => (
              <ActivityRow key={entry.id} entry={entry} />
            ))}
          </ul>
        </section>
      ))}
      {hasNextPage ? (
        <Button
          variant="outline"
          className="w-fit"
          isBusy={isFetchingNextPage}
          onClick={() => void fetchNextPage()}
        >
          {isFetchingNextPage ? "Loading…" : "Show more"}
        </Button>
      ) : null}
    </div>
  );
}
