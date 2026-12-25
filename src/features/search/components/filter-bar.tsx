"use client";

import { sortSources } from "@/components/assistants/sort-sources";
import { combineClassNames } from "@/components/helpers/combine-class-names";
import { Button } from "@/components/user-interface/button";
import {
  Select,
  type SelectOption,
} from "@/components/user-interface/select";
import { factKinds } from "@/configuration/fact-kinds";
import { useSourceLabels } from "@/features/facts/hooks/use-facts";
import { nameProject } from "@/features/projects/helpers/name-project";
import { useProjects } from "@/features/projects/hooks/use-projects";
import { useSpaces } from "@/features/spaces/hooks/use-spaces";
import {
  FACT_KINDS,
  type FactKind,
} from "@/modules/facts/types/facts.types";

import {
  ABOUT_PERSON,
  type SavedPeriod,
  type SearchFilters,
} from "../helpers/search-filters";

const PERIOD_OPTIONS: SelectOption[] = [
  { value: "today", label: "Saved today" },
  { value: "last_7_days", label: "Last 7 days" },
  { value: "last_30_days", label: "Last 30 days" },
];

const STATE_OPTIONS: SelectOption[] = [
  { value: "ended", label: "History only" },
  { value: "all", label: "Current and history" },
];

const KIND_OPTIONS: SelectOption[] = FACT_KINDS.map(
  (kind) => ({ value: kind, label: factKinds[kind].name }),
);

export function FilterBar({
  filters,
  onChange,
}: {
  filters: SearchFilters;
  onChange: (changes: SearchFilters) => void;
}) {
  const { data: spaces = [] } = useSpaces();
  const { data: projects = [] } = useProjects();
  const { data: sourceLabels = [] } = useSourceLabels();
  const projectOptions = projects
    .filter(
      ({ spaceId }) =>
        !filters.space || spaceId === filters.space,
    )
    .map((project) => ({
      value: project.id,
      label: nameProject(project, projects),
    }));
  const hasFilters = Object.values(filters).some(Boolean);
  return (
    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
      {spaces.length > 1 ? (
        <Filter
          label="Space"
          anyLabel="Any space"
          options={spaces.map(({ id, name }) => ({
            value: id,
            label: name,
          }))}
          value={filters.space}
          onChange={(space) =>
            onChange({ space, project: undefined })
          }
        />
      ) : null}
      <Filter
        label="Project"
        anyLabel="Any project"
        options={[
          { value: ABOUT_PERSON, label: "About you" },
          ...projectOptions,
        ]}
        value={filters.project}
        onChange={(project) => onChange({ project })}
      />
      <Filter
        label="Assistant"
        anyLabel="Any assistant"
        options={sortSources(sourceLabels).map((label) => ({
          value: label,
          label,
        }))}
        value={filters.assistant}
        onChange={(assistant) => onChange({ assistant })}
      />
      <Filter
        label="Kind"
        anyLabel="Any kind"
        options={KIND_OPTIONS}
        value={filters.kind}
        onChange={(kind) =>
          onChange({ kind: kind as FactKind | undefined })
        }
      />
      <Filter
        label="When it was saved"
        anyLabel="Any time"
        options={PERIOD_OPTIONS}
        value={filters.saved}
        onChange={(saved) =>
          onChange({
            saved: saved as SavedPeriod | undefined,
          })
        }
      />
      <Filter
        label="Current facts or history"
        anyLabel="Current facts"
        options={STATE_OPTIONS}
        value={filters.state}
        onChange={(state) =>
          onChange({
            state: state as SearchFilters["state"],
          })
        }
      />
      {hasFilters ? (
        <Button
          variant="ghost"
          onClick={() => onChange(NO_FILTERS)}
        >
          Clear
        </Button>
      ) : null}
    </div>
  );
}

const NO_FILTERS: SearchFilters = {
  search: undefined,
  space: undefined,
  project: undefined,
  kind: undefined,
  assistant: undefined,
  saved: undefined,
  state: undefined,
};

/** A select needs a value for "no filter" too. */
const ANY = "any";

function Filter({
  label,
  anyLabel,
  options,
  value,
  onChange,
}: {
  label: string;
  anyLabel: string;
  options: SelectOption[];
  value: string | undefined;
  onChange: (value: string | undefined) => void;
}) {
  return (
    <Select
      aria-label={label}
      options={[
        { value: ANY, label: anyLabel },
        ...options,
      ]}
      value={value ?? ANY}
      onValueChange={(next) =>
        onChange(next === ANY ? undefined : next)
      }
      className={combineClassNames(
        "h-10 px-4 text-[0.9375rem] sm:w-auto sm:max-w-56",
        value && "border-foreground",
      )}
    />
  );
}
