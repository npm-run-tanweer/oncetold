"use client";

import { useMutation } from "@tanstack/react-query";
import { Ellipsis } from "lucide";
import {
  Archive,
  FolderInput,
  type IconComponent,
  Layers2,
  Pencil,
  Terminal,
  Trash2,
} from "runeicons-react";
import { useState } from "react";
import { toast } from "sonner";

import { useServiceDetails } from "@/browser/service-details";
import { ChangingIcon } from "@/components/icons/changing-icon";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/user-interface/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/user-interface/dropdown-menu";
import type { Project } from "@/modules/projects/types/projects.types";

import { projectsRequests } from "../requests/projects.requests";
import { DeleteProjectDialog } from "./delete-project-dialog";
import { EditProjectDialog } from "./edit-project-dialog";
import { LinkFolderDialog } from "./link-folder-dialog";
import { MergeProjectDialog } from "./merge-project-dialog";
import { MoveProjectDialog } from "./move-project-dialog";

type ProjectDialog =
  "edit" | "link" | "move" | "merge" | "delete";

const DIALOG_ENTRIES: {
  dialog: ProjectDialog;
  label: string;
  icon: IconComponent;
}[] = [
  {
    dialog: "edit",
    label: "Name and description",
    icon: Pencil,
  },
  {
    dialog: "link",
    label: "Link a folder",
    icon: Terminal,
  },
  {
    dialog: "move",
    label: "Move to another space",
    icon: FolderInput,
  },
  {
    dialog: "merge",
    label: "Merge into another project",
    icon: Layers2,
  },
];

/** Everything a person can do with a whole project. */
export function ProjectMenu({
  project,
}: {
  project: Project;
}) {
  const { addOn } = useServiceDetails();
  const [openDialog, setOpenDialog] =
    useState<ProjectDialog | null>(null);
  const createDialogProperties = (
    dialog: ProjectDialog,
  ) => ({
    project,
    isOpen: openDialog === dialog,
    onOpenChange: (isOpen: boolean) =>
      setOpenDialog(isOpen ? dialog : null),
  });
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            aria-label="More actions for this project"
          >
            <ChangingIcon icon={Ellipsis} size={20} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {DIALOG_ENTRIES.filter(
            ({ dialog }) => addOn || dialog !== "link",
          ).map((entry) => (
            <DropdownMenuItem
              key={entry.dialog}
              onSelect={() => setOpenDialog(entry.dialog)}
            >
              <Icon of={entry.icon} size={16} />
              {entry.label}
            </DropdownMenuItem>
          ))}
          <ArchiveItem project={project} />
          <DropdownMenuSeparator />
          <DropdownMenuItem
            isDestructive
            onSelect={() => setOpenDialog("delete")}
          >
            <Icon of={Trash2} size={16} />
            Delete for good
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <EditProjectDialog
        {...createDialogProperties("edit")}
      />
      {addOn ? (
        <LinkFolderDialog
          addOn={addOn}
          {...createDialogProperties("link")}
        />
      ) : null}
      <MoveProjectDialog
        {...createDialogProperties("move")}
      />
      <MergeProjectDialog
        {...createDialogProperties("merge")}
      />
      <DeleteProjectDialog
        {...createDialogProperties("delete")}
      />
    </>
  );
}

function ArchiveItem({ project }: { project: Project }) {
  const isArchived = project.archivedAt !== null;
  const archiving = useMutation({
    mutationFn: () =>
      projectsRequests.setArchived(project.id, !isArchived),
    onSuccess: () => {
      toast(
        isArchived
          ? `“${project.name}” is back.`
          : `“${project.name}” is archived.`,
      );
    },
  });
  return (
    <DropdownMenuItem onSelect={() => archiving.mutate()}>
      <Icon of={Archive} size={16} />
      {isArchived ? "Take out of the archive" : "Archive"}
    </DropdownMenuItem>
  );
}
