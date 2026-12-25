import {
  findStartOfDay,
  listLastDays,
} from "@/common/calendar-days";
import type { FactListFilters } from "@/features/facts/requests/facts.requests";
import type { FactState } from "@/modules/facts/types/fact-filters.types";
import {
  FACT_KINDS,
  type FactKind,
} from "@/modules/facts/types/facts.types";

const DAYS_IN_PERIOD = {
  today: 1,
  last_7_days: 7,
  last_30_days: 30,
} as const;

export type SavedPeriod = keyof typeof DAYS_IN_PERIOD;

const SAVED_PERIODS = Object.keys(
  DAYS_IN_PERIOD,
) as SavedPeriod[];

/** Current facts are shown unless another state is set. */
const OTHER_STATES = [
  "ended",
  "all",
] as const satisfies FactState[];

/** Stands for facts that don't belong to a project. */
export const ABOUT_PERSON = "about_person";

/**
 * What the search page shows. It is kept in the address of
 * the page, under the same names.
 */
export interface SearchFilters {
  search?: string | undefined;
  space?: string | undefined;
  /** The id of a project, or ABOUT_PERSON. */
  project?: string | undefined;
  kind?: FactKind | undefined;
  assistant?: string | undefined;
  saved?: SavedPeriod | undefined;
  state?: (typeof OTHER_STATES)[number] | undefined;
}

export function readSearchFilters(
  query: Pick<URLSearchParams, "get">,
): SearchFilters {
  return {
    search: query.get("search") ?? undefined,
    space: query.get("space") ?? undefined,
    project: query.get("project") ?? undefined,
    kind: findChoice(FACT_KINDS, query.get("kind")),
    assistant: query.get("assistant") ?? undefined,
    saved: findChoice(SAVED_PERIODS, query.get("saved")),
    state: findChoice(OTHER_STATES, query.get("state")),
  };
}

/** Turns the filters into what the API understands. */
export function createFactListFilters(
  filters: SearchFilters,
  timeZone: string,
  now?: Date,
): FactListFilters {
  const isAboutPerson = filters.project === ABOUT_PERSON;
  return {
    search: filters.search,
    spaceId: filters.space,
    projectId: isAboutPerson ? undefined : filters.project,
    about: isAboutPerson ? "person" : undefined,
    kind: filters.kind,
    sourceLabel: filters.assistant,
    savedFrom:
      filters.saved &&
      findStartOfPeriod(
        filters.saved,
        timeZone,
        now,
      ).toISOString(),
    state: filters.state ?? "current",
  };
}

function findStartOfPeriod(
  period: SavedPeriod,
  timeZone: string,
  now?: Date,
): Date {
  const [firstDay = ""] = listLastDays(
    DAYS_IN_PERIOD[period],
    timeZone,
    now,
  );
  return findStartOfDay(firstDay, timeZone);
}

function findChoice<Choice extends string>(
  choices: readonly Choice[],
  value: string | null,
): Choice | undefined {
  return choices.find((choice) => choice === value);
}
