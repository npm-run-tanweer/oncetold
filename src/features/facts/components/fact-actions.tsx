"use client";

import { Ellipsis, Pin, PinOff } from "lucide";
import {
  Bookmark,
  Check,
  FolderInput,
  History,
  Pencil,
  RotateCcw,
  Trash2,
} from "runeicons-react";
import { useState } from "react";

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
import { Tooltip } from "@/components/user-interface/tooltip";
import type { Fact } from "@/modules/facts/types/facts.types";

import { useFactChanges } from "../hooks/use-fact-changes";
import { DeleteFactsDialog } from "./delete-facts-dialog";
import { EarlierVersionsDialog } from "./earlier-versions-dialog";
import { FactEditorDialog } from "./fact-editor-dialog";
import { MoveFactDialog } from "./move-fact-dialog";
import { NewerVersionDialog } from "./newer-version-dialog";
import { UndoFactsDialog } from "./undo-facts-dialog";

type FactDialog =
  | "edit"
  | "undo"
  | "move"
  | "versions"
  | "newer"
  | "delete";

/** Everything a person can do with one fact. */
export function FactActions({
  fact,
  textId,
}: {
  fact: Fact;
  /** The element with the fact, for screen readers. */
  textId: string;
}) {
  const [openDialog, setOpenDialog] =
    useState<FactDialog | null>(null);
  const isCurrent = fact.endedAt === null;
  const createDialogControl = (dialog: FactDialog) => ({
    isOpen: openDialog === dialog,
    onOpenChange: (isOpen: boolean) =>
      setOpenDialog(isOpen ? dialog : null),
  });
  return (
    <div className="-mr-2 flex items-start gap-0.5">
      {isCurrent ? (
        <CurrentFactButtons
          fact={fact}
          textId={textId}
          onEdit={() => setOpenDialog("edit")}
        />
      ) : null}
      <FactMenu
        fact={fact}
        textId={textId}
        onOpenDialog={setOpenDialog}
      />
      <FactEditorDialog
        task={{ fact }}
        {...createDialogControl("edit")}
      />
      <UndoFactsDialog
        factIds={[fact.id]}
        {...createDialogControl("undo")}
      />
      <MoveFactDialog
        fact={fact}
        {...createDialogControl("move")}
      />
      <EarlierVersionsDialog
        fact={fact}
        {...createDialogControl("versions")}
      />
      {fact.replacedById ? (
        <NewerVersionDialog
          replacedById={fact.replacedById}
          {...createDialogControl("newer")}
        />
      ) : null}
      <DeleteFactsDialog
        factIds={[fact.id]}
        {...createDialogControl("delete")}
      />
    </div>
  );
}

/** The most used actions, on screens with room for them. */
function CurrentFactButtons({
  fact,
  textId,
  onEdit,
}: {
  fact: Fact;
  textId: string;
  onEdit: () => void;
}) {
  const { finish, setPinned, isPending } = useFactChanges();
  const isOpenItem = fact.kind === "open_item";
  const buttonProperties = {
    variant: "ghost",
    size: "icon-small",
    isBusy: isPending,
    "aria-describedby": textId,
    className:
      "text-muted-foreground hover:text-foreground",
  } as const;
  const pinLabel = fact.isPinned ? "Unpin" : "Pin";
  const finishLabel = isOpenItem
    ? "Done"
    : "No longer true";
  return (
    <div className="hidden gap-0.5 sm:flex">
      <Tooltip text={pinLabel}>
        <Button
          {...buttonProperties}
          aria-label={pinLabel}
          onClick={() =>
            setPinned({
              factId: fact.id,
              isPinned: !fact.isPinned,
            })
          }
        >
          <ChangingIcon
            icon={fact.isPinned ? PinOff : Pin}
            size={16}
          />
        </Button>
      </Tooltip>
      <Tooltip text={finishLabel}>
        <Button
          {...buttonProperties}
          aria-label={finishLabel}
          onClick={() =>
            finish({
              factIds: [fact.id],
              reason: isOpenItem ? "done" : "not_true",
            })
          }
        >
          <Icon of={Check} size={16} />
        </Button>
      </Tooltip>
      <Tooltip text="Edit">
        <Button
          {...buttonProperties}
          aria-label="Edit"
          onClick={onEdit}
        >
          <Icon of={Pencil} size={16} />
        </Button>
      </Tooltip>
    </div>
  );
}

function FactMenu({
  fact,
  textId,
  onOpenDialog,
}: {
  fact: Fact;
  textId: string;
  onOpenDialog: (dialog: FactDialog) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-small"
          aria-label="More actions"
          aria-describedby={textId}
          className="text-muted-foreground hover:text-foreground"
        >
          <ChangingIcon icon={Ellipsis} size={18} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {fact.endedAt === null ? (
          <CurrentFactItems
            fact={fact}
            onOpenDialog={onOpenDialog}
          />
        ) : (
          <EndedFactItems
            fact={fact}
            onOpenDialog={onOpenDialog}
          />
        )}
        {fact.earlierVersionCount > 0 ? (
          <DropdownMenuItem
            onSelect={() => onOpenDialog("versions")}
          >
            <Icon of={History} size={16} />
            Earlier versions
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          isDestructive
          onSelect={() => onOpenDialog("delete")}
        >
          <Icon of={Trash2} size={16} />
          Delete for good
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function CurrentFactItems({
  fact,
  onOpenDialog,
}: {
  fact: Fact;
  onOpenDialog: (dialog: FactDialog) => void;
}) {
  const { finish, setPinned } = useFactChanges();
  const isOpenItem = fact.kind === "open_item";
  return (
    <>
      <div className="contents sm:hidden">
        <DropdownMenuItem
          onSelect={() => onOpenDialog("edit")}
        >
          <Icon of={Pencil} size={16} />
          Edit
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() =>
            setPinned({
              factId: fact.id,
              isPinned: !fact.isPinned,
            })
          }
        >
          <Icon of={Bookmark} size={16} />
          {fact.isPinned ? "Unpin" : "Pin"}
        </DropdownMenuItem>
        {isOpenItem ? (
          <DropdownMenuItem
            onSelect={() =>
              finish({
                factIds: [fact.id],
                reason: "done",
              })
            }
          >
            <Icon of={Check} size={16} />
            Done
          </DropdownMenuItem>
        ) : null}
      </div>
      <DropdownMenuItem
        className={isOpenItem ? undefined : "sm:hidden"}
        onSelect={() =>
          finish({
            factIds: [fact.id],
            reason: "not_true",
          })
        }
      >
        <Icon of={isOpenItem ? History : Check} size={16} />
        No longer true
      </DropdownMenuItem>
      <DropdownMenuItem
        onSelect={() => onOpenDialog("undo")}
      >
        <Icon of={RotateCcw} size={16} />
        Undo this save
      </DropdownMenuItem>
      {fact.projectId ? (
        <DropdownMenuItem
          onSelect={() => onOpenDialog("move")}
        >
          <Icon of={FolderInput} size={16} />
          Move to another project
        </DropdownMenuItem>
      ) : null}
    </>
  );
}

function EndedFactItems({
  fact,
  onOpenDialog,
}: {
  fact: Fact;
  onOpenDialog: (dialog: FactDialog) => void;
}) {
  const { restore } = useFactChanges();
  // A replaced fact comes back by undoing the newer one.
  return fact.endedReason === "replaced" ? (
    <DropdownMenuItem
      onSelect={() => onOpenDialog("newer")}
    >
      <Icon of={History} size={16} />
      What replaced it
    </DropdownMenuItem>
  ) : (
    <DropdownMenuItem onSelect={() => restore([fact.id])}>
      <Icon of={RotateCcw} size={16} />
      Make current again
    </DropdownMenuItem>
  );
}
