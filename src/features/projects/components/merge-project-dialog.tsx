"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { type SubmitEvent, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/user-interface/button";
import {
  Dialog,
  DialogActions,
  DialogClose,
  DialogContent,
} from "@/components/user-interface/dialog";
import { Field } from "@/components/user-interface/field";
import { Select } from "@/components/user-interface/select";
import { websitePages } from "@/configuration/website-pages";
import type { Project } from "@/modules/projects/types/projects.types";

import { createProjectOptions } from "../helpers/create-project-options";
import { useProjects } from "../hooks/use-projects";
import { projectsRequests } from "../requests/projects.requests";

/** Puts one project's facts into another one for good. */
export function MergeProjectDialog({
  project,
  isOpen,
  onOpenChange,
}: {
  project: Project;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        title="Merge into another project"
        description={`All facts of “${project.name}” move over, and its name becomes a nickname there. Two projects can't be split again afterwards.`}
      >
        <MergeProjectForm project={project} />
      </DialogContent>
    </Dialog>
  );
}

function MergeProjectForm({
  project,
}: {
  project: Project;
}) {
  const router = useRouter();
  const { data: projects = [] } = useProjects();
  const [remainingId, setRemainingId] = useState("");
  const merge = useMutation({
    mutationFn: async () => {
      const remainingProject = await projectsRequests.merge(
        project.id,
        remainingId,
      );
      router.replace(
        websitePages.project(remainingProject.id),
      );
      return remainingProject;
    },
    meta: { isErrorShownInPlace: true },
    onSuccess: ({ name }) =>
      toast(`Everything is in “${name}” now.`),
  });
  const options = createProjectOptions(
    projects.filter(
      (candidate) => candidate.spaceId === project.spaceId,
    ),
    project.id,
  );
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    merge.mutate();
  };
  return (
    <form onSubmit={submit} className="grid gap-5">
      <Field
        label="Project that stays"
        hint={
          options.length === 0
            ? "There is no other project in this space."
            : undefined
        }
        error={merge.error?.message}
      >
        {(control) => (
          <Select
            {...control}
            value={remainingId}
            onValueChange={setRemainingId}
            placeholder="Choose a project"
            disabled={options.length === 0}
            options={options}
          />
        )}
      </Field>
      <DialogActions>
        <DialogClose asChild>
          <Button variant="outline">Cancel</Button>
        </DialogClose>
        <Button
          type="submit"
          disabled={!remainingId || merge.isPending}
        >
          {merge.isPending ? "Merging…" : "Merge"}
        </Button>
      </DialogActions>
    </form>
  );
}
