"use client";

import { EmptyState } from "@/components/page/empty-state";
import { ListSkeleton } from "@/components/page/list-skeleton";
import { LoadProblem } from "@/components/page/load-problem";
import { Button } from "@/components/user-interface/button";
import { FactRow } from "@/features/facts/components/fact-row";
import { FactsByKind } from "@/features/facts/components/facts-by-kind";
import { LoadMoreButton } from "@/features/facts/components/load-more-button";
import { useFacts } from "@/features/facts/hooks/use-facts";
import { FACT_KINDS } from "@/modules/facts/types/facts.types";
import type { Project } from "@/modules/projects/types/projects.types";

/** The current facts of a project, or its history. */
export function ProjectFacts({
  project,
  state,
  onAdd,
}: {
  project: Project;
  state: "current" | "ended";
  onAdd: () => void;
}) {
  const {
    data,
    error,
    refetch,
    fetchNextPage,
    isFetchingNextPage,
  } = useFacts({ projectId: project.id, state });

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
  if (facts.length === 0) {
    return state === "current" ? (
      <EmptyState
        title="Nothing saved yet"
        text={`Tell one of your assistants something about ${project.name} and ask it to save that to Oncetold. Or add the first fact yourself.`}
      >
        <Button variant="outline" onClick={onAdd}>
          Add a fact
        </Button>
      </EmptyState>
    ) : (
      <EmptyState
        title="No history yet"
        text="Facts that are replaced, done or no longer true move here."
      />
    );
  }
  return (
    <div>
      {state === "current" ? (
        <FactsByKind facts={facts} kinds={FACT_KINDS} />
      ) : (
        <ul className="border-b">
          {facts.map((fact) => (
            <FactRow key={fact.id} fact={fact} />
          ))}
        </ul>
      )}
      <LoadMoreButton
        shownCount={facts.length}
        totalCount={data.pages[0]?.totalCount ?? 0}
        isLoading={isFetchingNextPage}
        onLoad={() => void fetchNextPage()}
      />
    </div>
  );
}
