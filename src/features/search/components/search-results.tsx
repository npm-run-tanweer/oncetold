"use client";

import { type ReactNode, useState } from "react";

import { countNouns } from "@/common/text/count-nouns";
import { combineClassNames } from "@/components/helpers/combine-class-names";
import { EmptyState } from "@/components/page/empty-state";
import { ListSkeleton } from "@/components/page/list-skeleton";
import { LoadProblem } from "@/components/page/load-problem";
import { Checkbox } from "@/components/user-interface/checkbox";
import { limits } from "@/configuration/limits";
import { websitePages } from "@/configuration/website-pages";
import {
  type FactPlace,
  FactRow,
} from "@/features/facts/components/fact-row";
import { LoadMoreButton } from "@/features/facts/components/load-more-button";
import { useFacts } from "@/features/facts/hooks/use-facts";
import type { FactListFilters } from "@/features/facts/requests/facts.requests";
import { nameProject } from "@/features/projects/helpers/name-project";
import { useProjects } from "@/features/projects/hooks/use-projects";
import type { Fact } from "@/modules/facts/types/facts.types";
import type { Project } from "@/modules/projects/types/projects.types";

import type { SearchFilters } from "../helpers/search-filters";
import { SelectionBar } from "./selection-bar";

export function SearchResults({
  listFilters,
  state,
}: {
  listFilters: FactListFilters;
  state: SearchFilters["state"];
}) {
  const {
    data,
    error,
    refetch,
    fetchNextPage,
    isFetchingNextPage,
    isPlaceholderData,
  } = useFacts(listFilters);
  if (!data) {
    return error ? (
      <LoadProblem
        message={error.message}
        onRetry={() => void refetch()}
      />
    ) : (
      <ListSkeleton />
    );
  }

  const facts = data.pages.flatMap((page) => page.facts);
  const totalCount = data.pages[0]?.totalCount ?? 0;
  return (
    <div
      className={combineClassNames(
        "transition-opacity duration-150",
        isPlaceholderData && "opacity-60",
      )}
    >
      <p role="status" className="sr-only">
        {countNouns(totalCount, "fact")} found
      </p>
      {facts.length > 0 ? (
        <SelectableFacts
          facts={facts}
          totalCount={totalCount}
          state={state}
        >
          <LoadMoreButton
            shownCount={facts.length}
            totalCount={totalCount}
            isLoading={isFetchingNextPage}
            onLoad={() => void fetchNextPage()}
          />
        </SelectableFacts>
      ) : (
        <EmptyState
          title="No facts found"
          text="Try fewer or other words, or clear a filter. The search looks for the words themselves, so a word that means the same isn't found."
        />
      )}
    </div>
  );
}

function SelectableFacts({
  facts,
  totalCount,
  state,
  children,
}: {
  facts: Fact[];
  totalCount: number;
  state: SearchFilters["state"];
  children: ReactNode;
}) {
  const { data: projects = [] } = useProjects();
  const [tickedIds, setTickedIds] = useState<string[]>([]);
  // A ticked fact can have left the list in the meantime.
  const selectedIds = facts
    .map((fact) => fact.id)
    .filter((id) => tickedIds.includes(id));
  const selectableCount = Math.min(
    facts.length,
    limits.factsPerSelection,
  );
  const isEverythingSelected =
    selectedIds.length === selectableCount;

  const changeSelection = (
    factId: string,
    isSelected: boolean,
  ) =>
    setTickedIds(
      isSelected
        ? [...selectedIds, factId].slice(
            0,
            limits.factsPerSelection,
          )
        : selectedIds.filter((id) => id !== factId),
    );
  return (
    <>
      <div className="flex items-center gap-3 pb-3 sm:gap-4">
        <Checkbox
          aria-label="Select all shown facts"
          checked={
            isEverythingSelected ||
            (selectedIds.length > 0 && "indeterminate")
          }
          onCheckedChange={() =>
            setTickedIds(
              isEverythingSelected
                ? []
                : facts
                    .slice(0, selectableCount)
                    .map((fact) => fact.id),
            )
          }
        />
        <p className="text-[0.9375rem] text-muted-foreground">
          {countNouns(totalCount, "fact")}
        </p>
      </div>
      <ul className="border-b">
        {facts.map((fact) => (
          <FactRow
            key={fact.id}
            fact={fact}
            place={findPlace(fact, projects)}
            selection={{
              isSelected: selectedIds.includes(fact.id),
              onSelectedChange: (isSelected) =>
                changeSelection(fact.id, isSelected),
            }}
          />
        ))}
      </ul>
      {children}
      {selectedIds.length > 0 ? (
        <SelectionBar
          factIds={selectedIds}
          state={state}
          onClear={() => setTickedIds([])}
        />
      ) : null}
    </>
  );
}

function findPlace(
  fact: Fact,
  projects: Project[],
): FactPlace | undefined {
  if (fact.projectId === null) {
    return {
      name: "About you",
      address: websitePages.aboutYou,
    };
  }
  const project = projects.find(
    ({ id }) => id === fact.projectId,
  );
  return (
    project && {
      name: nameProject(project, projects),
      address: websitePages.project(project.id),
    }
  );
}
