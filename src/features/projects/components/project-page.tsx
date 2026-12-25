"use client";

import { Plus } from "runeicons-react";
import Link from "next/link";
import { useState } from "react";

import { hasErrorCode } from "@/browser/request-error";
import { Icon } from "@/components/icons/icon";
import { DocumentTitle } from "@/components/page/document-title";
import { EmptyState } from "@/components/page/empty-state";
import { ListSkeleton } from "@/components/page/list-skeleton";
import { LoadProblem } from "@/components/page/load-problem";
import { PageBody } from "@/components/page/page-body";
import { PageHeader } from "@/components/page/page-header";
import { Button } from "@/components/user-interface/button";
import { SegmentedChoice } from "@/components/user-interface/segmented-choice";
import { Skeleton } from "@/components/user-interface/skeleton";
import { websitePages } from "@/configuration/website-pages";
import { FactEditorDialog } from "@/features/facts/components/fact-editor-dialog";
import { LookAlikesPanel } from "@/features/facts/components/look-alikes-panel";
import { CopySummaryButton } from "@/features/summaries/components/copy-summary-button";
import type { Project } from "@/modules/projects/types/projects.types";

import { useProject } from "../hooks/use-projects";
import { ProjectFacts } from "./project-facts";
import { ProjectMenu } from "./project-menu";

const VIEWS = [
  { value: "current", label: "Current" },
  { value: "ended", label: "History" },
] as const;

/** Everything that is known about one project. */
export function ProjectPage({
  projectId,
}: {
  projectId: string;
}) {
  const {
    data: project,
    error,
    refetch,
  } = useProject(projectId);
  if (project) return <LoadedProject project={project} />;
  if (hasErrorCode(error, "not_found")) {
    return <MissingProject />;
  }
  return (
    <PageBody>
      {error ? (
        <LoadProblem
          message={error.message}
          onRetry={() => void refetch()}
        />
      ) : (
        <>
          <div className="grid gap-4">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-14 w-3/5" />
            <Skeleton className="h-5 w-2/5" />
          </div>
          <ListSkeleton />
        </>
      )}
    </PageBody>
  );
}

function MissingProject() {
  return (
    <PageBody>
      <EmptyState
        title="This project isn't there any more"
        text="It may have been deleted, or the address has a typo in it."
      >
        <Button asChild variant="outline">
          <Link href={websitePages.home}>Go to Home</Link>
        </Button>
      </EmptyState>
    </PageBody>
  );
}

function LoadedProject({ project }: { project: Project }) {
  const [view, setView] =
    useState<(typeof VIEWS)[number]["value"]>("current");
  const [isAdding, setIsAdding] = useState(false);
  return (
    <PageBody>
      <DocumentTitle text={project.name} />
      <PageHeader
        above={
          project.archivedAt
            ? `${project.spaceName}, archived`
            : project.spaceName
        }
        title={project.name}
        text={<ProjectDescription project={project} />}
        actions={
          <>
            <Button onClick={() => setIsAdding(true)}>
              <Icon of={Plus} size={16} />
              Add a fact
            </Button>
            <CopySummaryButton projectId={project.id} />
            <ProjectMenu project={project} />
          </>
        }
      />
      <LookAlikesPanel projectId={project.id} />
      <div className="grid gap-8">
        <SegmentedChoice
          label="Which facts to show"
          options={VIEWS}
          value={view}
          onValueChange={setView}
        />
        <ProjectFacts
          key={view}
          project={project}
          state={view}
          onAdd={() => setIsAdding(true)}
        />
      </div>
      <FactEditorDialog
        task={{ destination: { projectId: project.id } }}
        isOpen={isAdding}
        onOpenChange={setIsAdding}
      />
    </PageBody>
  );
}

function ProjectDescription({
  project,
}: {
  project: Project;
}) {
  const { description, nicknames } = project;
  return (
    <>
      {description ? <p>{description}</p> : null}
      {nicknames.length > 0 ? (
        <p className="mt-1 text-[0.9375rem]">
          Also called: {nicknames.join(", ")}
        </p>
      ) : null}
    </>
  );
}
