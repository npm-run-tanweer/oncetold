"use client";

import { Plus } from "runeicons-react";
import { useState } from "react";

import { countNouns } from "@/common/text/count-nouns";
import { Icon } from "@/components/icons/icon";
import { ListSkeleton } from "@/components/page/list-skeleton";
import { LoadProblem } from "@/components/page/load-problem";
import { PageBody } from "@/components/page/page-body";
import { PageHeader } from "@/components/page/page-header";
import { Button } from "@/components/user-interface/button";
import { Skeleton } from "@/components/user-interface/skeleton";
import { ActivityOverview } from "@/features/activity/components/activity-overview";
import { useProjects } from "@/features/projects/hooks/use-projects";
import { SpaceNameDialog } from "@/features/spaces/components/space-name-dialog";
import { useSpaces } from "@/features/spaces/hooks/use-spaces";
import type { Space } from "@/modules/spaces/types/spaces.types";

import { SetupSteps } from "./setup-steps";
import { SpaceSection } from "./space-section";

/** What the assistants share, by space and project. */
export function HomePage() {
  const spaces = useSpaces();
  const projects = useProjects();
  const [isAddingSpace, setIsAddingSpace] = useState(false);
  const error = spaces.error ?? projects.error;

  if (!spaces.data || !projects.data) {
    return (
      <PageBody>
        {error ? (
          <LoadProblem
            message={error.message}
            onRetry={() => {
              void spaces.refetch();
              void projects.refetch();
            }}
          />
        ) : (
          <>
            <Skeleton className="h-14 w-4/5" />
            <ListSkeleton />
          </>
        )}
      </PageBody>
    );
  }

  const allProjects = projects.data;
  return (
    <PageBody>
      <PageHeader
        title={writeHeadline(spaces.data)}
        actions={
          <Button
            variant="outline"
            onClick={() => setIsAddingSpace(true)}
          >
            <Icon of={Plus} size={16} />
            New space
          </Button>
        }
      />
      <SetupSteps />
      <ActivityOverview />
      <div className="grid gap-14">
        {spaces.data.map((space) => (
          <SpaceSection
            key={space.id}
            space={space}
            projects={allProjects.filter(
              (project) => project.spaceId === space.id,
            )}
          />
        ))}
      </div>
      <SpaceNameDialog
        isOpen={isAddingSpace}
        onOpenChange={setIsAddingSpace}
      />
    </PageBody>
  );
}

function writeHeadline(spaces: Space[]): string {
  const factCount = spaces.reduce(
    (total, space) => total + space.currentFactCount,
    0,
  );
  return factCount === 0
    ? "Your assistants share nothing yet."
    : `Your assistants share ${countNouns(factCount, "fact")}.`;
}
