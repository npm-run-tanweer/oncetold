"use client";

import { Plus } from "runeicons-react";
import { useState } from "react";

import { Icon } from "@/components/icons/icon";
import { EmptyState } from "@/components/page/empty-state";
import { ListSkeleton } from "@/components/page/list-skeleton";
import { LoadProblem } from "@/components/page/load-problem";
import { Button } from "@/components/user-interface/button";
import { FactEditorDialog } from "@/features/facts/components/fact-editor-dialog";
import { FactsByKind } from "@/features/facts/components/facts-by-kind";
import { LoadMoreButton } from "@/features/facts/components/load-more-button";
import { useFacts } from "@/features/facts/hooks/use-facts";
import type { FactKind } from "@/modules/facts/types/facts.types";
import type { Space } from "@/modules/spaces/types/spaces.types";

/** How to answer comes before who is asking. */
const SHOWN_KINDS: FactKind[] = [
  "preference",
  "background",
];

/** The facts about the person in one space. */
export function PersonFacts({
  space,
  isOnlySpace,
}: {
  space: Space;
  isOnlySpace: boolean;
}) {
  const [isAdding, setIsAdding] = useState(false);
  return (
    <section
      aria-labelledby={space.id}
      className="grid gap-6"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id={space.id}
          className="text-3xl tracking-[-0.035em] wrap-anywhere"
        >
          {isOnlySpace ? "What they know" : space.name}
        </h2>
        <Button
          variant="outline"
          aria-label={`Add a fact about you in ${space.name}`}
          onClick={() => setIsAdding(true)}
        >
          <Icon of={Plus} size={16} />
          Add
        </Button>
      </div>
      <PersonFactList space={space} />
      <FactEditorDialog
        task={{
          destination: { aboutPersonInSpaceId: space.id },
        }}
        isOpen={isAdding}
        onOpenChange={setIsAdding}
      />
    </section>
  );
}

function PersonFactList({ space }: { space: Space }) {
  const {
    data,
    error,
    refetch,
    fetchNextPage,
    isFetchingNextPage,
  } = useFacts({ spaceId: space.id, about: "person" });
  if (!data) {
    return error ? (
      <LoadProblem
        message={error.message}
        onRetry={() => void refetch()}
      />
    ) : (
      <ListSkeleton rowCount={2} />
    );
  }

  const facts = data.pages.flatMap((page) => page.facts);
  if (facts.length === 0) {
    return (
      <EmptyState
        title="Nothing yet"
        text='For example "Prefers short answers with the decision first" or "Vegetarian, and allergic to peanuts".'
      />
    );
  }
  return (
    <div>
      <FactsByKind
        facts={facts}
        kinds={SHOWN_KINDS}
        headingLevel="h3"
      />
      <LoadMoreButton
        shownCount={facts.length}
        totalCount={data.pages[0]?.totalCount ?? 0}
        isLoading={isFetchingNextPage}
        onLoad={() => void fetchNextPage()}
      />
    </div>
  );
}
