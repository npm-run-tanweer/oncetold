"use client";

import {
  History,
  RotateCcw,
  Trash2,
  X,
} from "runeicons-react";
import { useState } from "react";

import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/user-interface/button";
import { limits } from "@/configuration/limits";
import { DeleteFactsDialog } from "@/features/facts/components/delete-facts-dialog";
import { UndoFactsDialog } from "@/features/facts/components/undo-facts-dialog";
import { useFactChanges } from "@/features/facts/hooks/use-fact-changes";

import type { SearchFilters } from "../helpers/search-filters";

/** What can be done with all the ticked facts at once. */
export function SelectionBar({
  factIds,
  state,
  onClear,
}: {
  factIds: string[];
  state: SearchFilters["state"];
  onClear: () => void;
}) {
  const [openDialog, setOpenDialog] = useState<
    "undo" | "delete" | null
  >(null);
  const { finish, restore, isPending } =
    useFactChanges(onClear);
  const buttonProperties = {
    variant: "ghost",
    size: "small",
    isBusy: isPending,
    className: "hover:bg-background/15",
  } as const;
  return (
    <div className="sticky bottom-4 z-10 mx-auto flex w-fit max-w-full flex-wrap items-center gap-x-1 gap-y-1 rounded-lg bg-foreground p-2 text-background transition-[opacity,transform] duration-200 ease-out starting:translate-y-3 starting:opacity-0">
      <p
        role="status"
        className="mr-2 pl-3 text-[0.9375rem] max-sm:-order-2 max-sm:mr-0 max-sm:basis-[calc(100%-2.25rem)]"
      >
        {factIds.length} selected
        {factIds.length === limits.factsPerSelection
          ? ", the most at once"
          : ""}
      </p>
      {state === "ended" ? null : (
        <>
          <Button
            {...buttonProperties}
            onClick={() =>
              finish({ factIds, reason: "not_true" })
            }
          >
            <Icon of={History} size={16} />
            No longer true
          </Button>
          <Button
            {...buttonProperties}
            onClick={() => setOpenDialog("undo")}
          >
            <Icon of={RotateCcw} size={16} />
            Undo
          </Button>
        </>
      )}
      {state ? (
        <Button
          {...buttonProperties}
          onClick={() => restore(factIds)}
        >
          <Icon of={RotateCcw} size={16} />
          Make current again
        </Button>
      ) : null}
      <Button
        {...buttonProperties}
        onClick={() => setOpenDialog("delete")}
      >
        <Icon of={Trash2} size={16} />
        Delete
      </Button>
      <Button
        {...buttonProperties}
        size="icon-small"
        className="hover:bg-background/15 max-sm:-order-1"
        aria-label="Clear the selection"
        onClick={onClear}
      >
        <Icon of={X} size={16} />
      </Button>
      <UndoFactsDialog
        factIds={factIds}
        isOpen={openDialog === "undo"}
        onOpenChange={(isOpen) =>
          setOpenDialog(isOpen ? "undo" : null)
        }
        onDone={onClear}
      />
      <DeleteFactsDialog
        factIds={factIds}
        isOpen={openDialog === "delete"}
        onOpenChange={(isOpen) =>
          setOpenDialog(isOpen ? "delete" : null)
        }
        onDone={onClear}
      />
    </div>
  );
}
