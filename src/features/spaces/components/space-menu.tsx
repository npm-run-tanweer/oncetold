"use client";

import { useMutation } from "@tanstack/react-query";
import { Ellipsis } from "lucide";
import { Pencil, Trash2 } from "runeicons-react";
import { useState } from "react";
import { toast } from "sonner";

import { countNouns } from "@/common/text/count-nouns";
import { ChangingIcon } from "@/components/icons/changing-icon";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/user-interface/button";
import { ConfirmationDialog } from "@/components/user-interface/confirmation-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/user-interface/dropdown-menu";
import type { Space } from "@/modules/spaces/types/spaces.types";

import { spacesRequests } from "../requests/spaces.requests";
import { SpaceNameDialog } from "./space-name-dialog";

export function SpaceMenu({ space }: { space: Space }) {
  const [openDialog, setOpenDialog] = useState<
    "rename" | "delete" | null
  >(null);
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`More actions for ${space.name}`}
          >
            <ChangingIcon icon={Ellipsis} size={20} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            onSelect={() => setOpenDialog("rename")}
          >
            <Icon of={Pencil} size={16} />
            Rename
          </DropdownMenuItem>
          <DropdownMenuItem
            isDestructive
            onSelect={() => setOpenDialog("delete")}
          >
            <Icon of={Trash2} size={16} />
            Delete for good
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <SpaceNameDialog
        space={space}
        isOpen={openDialog === "rename"}
        onOpenChange={(isOpen) =>
          setOpenDialog(isOpen ? "rename" : null)
        }
      />
      <DeleteSpaceDialog
        space={space}
        isOpen={openDialog === "delete"}
        onOpenChange={(isOpen) =>
          setOpenDialog(isOpen ? "delete" : null)
        }
      />
    </>
  );
}

function DeleteSpaceDialog({
  space,
  isOpen,
  onOpenChange,
}: {
  space: Space;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  const remove = useMutation({
    mutationFn: () => spacesRequests.remove(space.id),
    meta: { isErrorShownInPlace: true },
    onSuccess: () => {
      toast(`“${space.name}” is deleted.`);
      onOpenChange(false);
    },
  });
  const projects = countNouns(
    space.projectCount,
    "project",
  );
  const facts = countNouns(
    space.currentFactCount,
    "current fact",
  );
  return (
    <ConfirmationDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={`Delete “${space.name}” for good?`}
      description={`This removes ${projects}, ${facts} and all of their history. It can't be undone.`}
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
