"use client";

import { ListSkeleton } from "@/components/page/list-skeleton";
import { LoadProblem } from "@/components/page/load-problem";
import { PageBody } from "@/components/page/page-body";
import { PageHeader } from "@/components/page/page-header";
import { LookAlikesPanel } from "@/features/facts/components/look-alikes-panel";
import { useSpaces } from "@/features/spaces/hooks/use-spaces";

import { PersonFacts } from "./person-facts";

/** What assistants know about the person, by space. */
export function AboutYouPage() {
  const { data: spaces, error, refetch } = useSpaces();
  return (
    <PageBody>
      <PageHeader
        title="About you"
        text="Preferences and background that hold for every project in a space. Only you and the assistants you allow can see them."
      />
      <LookAlikesPanel projectId={null} />
      {spaces?.map((space) => (
        <PersonFacts
          key={space.id}
          space={space}
          isOnlySpace={spaces.length === 1}
        />
      ))}
      {!spaces && error ? (
        <LoadProblem
          message={error.message}
          onRetry={() => void refetch()}
        />
      ) : null}
      {spaces || error ? null : <ListSkeleton />}
    </PageBody>
  );
}
