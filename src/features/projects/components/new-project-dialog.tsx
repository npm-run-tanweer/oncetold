"use client";

import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  Dialog,
  DialogContent,
} from "@/components/user-interface/dialog";
import { websitePages } from "@/configuration/website-pages";
import type {
  NewProject,
  Project,
} from "@/modules/projects/types/projects.types";

import { projectsRequests } from "../requests/projects.requests";
import { ProjectDetailsForm } from "./project-details-form";

/** Creates a project, and warns about a twin first. */
export function NewProjectDialog({
  spaceId,
  isOpen,
  onOpenChange,
}: {
  spaceId: string;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        title="New project"
        description="Assistants can also create one while you talk about it."
      >
        <NewProjectForm
          spaceId={spaceId}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function NewProjectForm({
  spaceId,
  onDone,
}: {
  spaceId: string;
  onDone: () => void;
}) {
  const router = useRouter();
  const create = useMutation({
    mutationFn: ({
      details,
      isSimilarAllowed,
    }: {
      details: NewProject;
      isSimilarAllowed: boolean;
    }) =>
      projectsRequests.create({
        ...details,
        spaceId,
        isSimilarAllowed,
      }),
    meta: { isErrorShownInPlace: true },
    onSuccess: (creation) => {
      if (creation.status !== "created") return;
      onDone();
      router.push(
        websitePages.project(creation.project.id),
      );
    },
  });
  const answer = create.data;
  const submit = (details: NewProject) =>
    create.mutate({
      details,
      // The person has seen the twins of this very name.
      isSimilarAllowed:
        answer?.status === "similar_exists" &&
        create.variables?.details.name === details.name,
    });
  return (
    <ProjectDetailsForm
      submitLabel={
        answer?.status === "similar_exists"
          ? "Create it anyway"
          : "Create project"
      }
      isPending={create.isPending}
      error={create.error?.message}
      onSubmit={submit}
    >
      {answer?.status === "similar_exists" ? (
        <TwinNotice
          text="You already have something like this:"
          projects={answer.similarProjects}
          onOpen={onDone}
        />
      ) : null}
      {answer?.status === "already_exists" ? (
        <TwinNotice
          text="This name is taken in this space:"
          projects={[answer.project]}
          onOpen={onDone}
        />
      ) : null}
    </ProjectDetailsForm>
  );
}

function TwinNotice({
  text,
  projects,
  onOpen,
}: {
  text: string;
  projects: Project[];
  onOpen: () => void;
}) {
  return (
    <div
      role="alert"
      className="grid gap-2 rounded-lg bg-panel-strong/60 p-4"
    >
      <p className="text-sm">{text}</p>
      <ul className="grid gap-1">
        {projects.map((project) => (
          <li key={project.id}>
            <Link
              href={websitePages.project(project.id)}
              onClick={onOpen}
              className="underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
            >
              {project.name}
            </Link>
            {project.archivedAt ? ", archived" : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
