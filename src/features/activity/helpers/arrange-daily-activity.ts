import {
  isImportLabel,
  WEBSITE_LABEL,
} from "@/common/source-labels";
import { findAssistant } from "@/components/assistants/find-assistant";
import {
  type AssistantKey,
  assistants,
  OTHER_ASSISTANT_COLOUR,
} from "@/configuration/assistants";
import type { DailyActivity } from "@/modules/activity/types/activity.types";

export type ActivityMeasure = "readCount" | "savedCount";

export interface ActivitySource {
  key: AssistantKey | "website" | "other";
  name: string;
  colour: string;
  total: number;
}

export interface ActivityDay {
  /** 2026-12-25 */
  day: string;
  counts: Partial<Record<ActivitySource["key"], number>>;
}

export interface ArrangedActivity {
  sources: ActivitySource[];
  days: ActivityDay[];
}

/** The order never changes, so neither do the colours. */
const SOURCES: Omit<ActivitySource, "total">[] = [
  ...(Object.keys(assistants) as AssistantKey[]).map(
    (key) => ({ key, ...assistants[key] }),
  ),
  {
    key: "other",
    name: "Other tools",
    colour: OTHER_ASSISTANT_COLOUR,
  },
  {
    key: "website",
    name: WEBSITE_LABEL,
    colour: "var(--border-strong)",
  },
];

/**
 * Adds up one measure for each day and assistant. Several
 * connections of the same assistant count together.
 */
export function arrangeDailyActivity(
  rows: DailyActivity[],
  measure: ActivityMeasure,
  days: string[],
): ArrangedActivity {
  const countsByDay = new Map<string, ActivityDay>(
    days.map((day) => [day, { day, counts: {} }]),
  );
  const totals: ActivityDay["counts"] = {};
  for (const row of rows) {
    const day = countsByDay.get(row.day);
    if (!day || row[measure] === 0) continue;
    const key = findSourceKey(row.sourceLabel);
    day.counts[key] = (day.counts[key] ?? 0) + row[measure];
    totals[key] = (totals[key] ?? 0) + row[measure];
  }
  return {
    days: [...countsByDay.values()],
    sources: SOURCES.flatMap((source) => {
      const total = totals[source.key];
      return total ? { ...source, total } : [];
    }),
  };
}

function findSourceKey(
  sourceLabel: string,
): ActivitySource["key"] {
  return sourceLabel === WEBSITE_LABEL ||
    isImportLabel(sourceLabel)
    ? "website"
    : (findAssistant(sourceLabel) ?? "other");
}
