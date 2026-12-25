"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { countNouns } from "@/common/text/count-nouns";
import { ConfirmationDialog } from "@/components/user-interface/confirmation-dialog";
import { websitePages } from "@/configuration/website-pages";
import type { Project } from "@/modules/projects/types/projects.types";

import { projectsRequests } from "../requests/projects.requests";

export function DeleteProjectDialog({
  project,
  isOpen,
  onOpenChange,
}: {
  project: Project;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  const router = useRouter();
  const remove = useMutation({
    mutationFn: async () => {
      await projectsRequests.remove(project.id);
      router.replace(websitePages.home);
    },
    meta: { isErrorShownInPlace: true },
    onSuccess: () => {
      toast(`“${project.name}” is deleted.`);
    },
  });
  return (
    <ConfirmationDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={`Delete “${project.name}” for good?`}
      description={`This removes ${countNouns(project.currentFactCount, "current fact")} and the complete history of the project. It can't be undone. To keep it out of the way instead, archive it.`}
      confirmLabel={
        remove.isPending ? "Deleting…" : "Delete for good"
      }
      isDestructive
      isPending={remove.isPending}
      error={remove.error?.message}
      onConfirm={() => remove.mutate()}
    />
  );
}
