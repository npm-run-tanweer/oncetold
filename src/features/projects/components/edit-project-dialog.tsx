"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
} from "@/components/user-interface/dialog";
import type {
  NewProject,
  Project,
} from "@/modules/projects/types/projects.types";

import { projectsRequests } from "../requests/projects.requests";
import { ProjectDetailsForm } from "./project-details-form";

export function EditProjectDialog({
  project,
  isOpen,
  onOpenChange,
}: {
  project: Project;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  const update = useMutation({
    mutationFn: (details: NewProject) =>
      projectsRequests.update(project.id, details),
    meta: { isErrorShownInPlace: true },
    onSuccess: () => {
      toast("Saved.");
      onOpenChange(false);
    },
  });
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent title="Name and description">
        <ProjectDetailsForm
          details={project}
          submitLabel="Save"
          isPending={update.isPending}
          error={update.error?.message}
          onSubmit={(details) => update.mutate(details)}
        />
      </DialogContent>
    </Dialog>
  );
}
