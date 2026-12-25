"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { countNouns } from "@/common/text/count-nouns";
import { ConfirmationDialog } from "@/components/user-interface/confirmation-dialog";
import { Skeleton } from "@/components/user-interface/skeleton";
import type { Fact } from "@/modules/facts/types/facts.types";

import { useDeletionPreview } from "../hooks/use-facts";
import { factsRequests } from "../requests/facts.requests";
import { FactOrigin } from "./fact-origin";

/** Shows everything that goes, then deletes it for good. */
export function DeleteFactsDialog({
  factIds,
  isOpen,
  onOpenChange,
  onDone,
}: {
  factIds: string[];
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onDone?: () => void;
}) {
  // The person first sees everything that goes.
  const { data: facts, error } = useDeletionPreview(
    factIds,
    isOpen,
  );
  const remove = useMutation({
    mutationFn: () => factsRequests.remove(factIds),
    meta: { isErrorShownInPlace: true },
    onSuccess: () => {
      toast("Deleted for good.");
      onOpenChange(false);
      onDone?.();
    },
  });
  return (
    <ConfirmationDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={
        factIds.length === 1
          ? "Delete this fact for good?"
          : `Delete ${countNouns(factIds.length, "fact")} for good?`
      }
      description="This can't be undone. No assistant can find it again, and backups lose it within 30 days."
      confirmLabel={
        remove.isPending ? "Deleting…" : "Delete for good"
      }
      isDestructive
      isReady={facts !== undefined}
      isPending={remove.isPending}
      error={remove.error?.message}
      onConfirm={() => remove.mutate()}
    >
      {error ? (
        <p
          role="alert"
          className="text-sm text-destructive"
        >
          {error.message}
        </p>
      ) : null}
      {facts ? (
        <DeletionPreview
          facts={facts}
          chosenCount={factIds.length}
        />
      ) : null}
      {facts || error ? null : (
        <Skeleton className="h-24" />
      )}
    </ConfirmationDialog>
  );
}

function DeletionPreview({
  facts,
  chosenCount,
}: {
  facts: Fact[];
  chosenCount: number;
}) {
  const earlierCount = facts.length - chosenCount;
  return (
    <div className="grid gap-3">
      <p className="text-sm">
        {earlierCount > 0
          ? `This goes, with ${countNouns(earlierCount, "earlier version")}:`
          : "This goes:"}
      </p>
      <ul className="max-h-64 overflow-y-auto rounded-lg bg-panel-strong/60 px-4">
        {facts.map((fact) => (
          <li
            key={fact.id}
            className="grid gap-1.5 border-t py-3 first:border-t-0"
          >
            <p
              dir="auto"
              className="text-[0.9375rem] leading-snug wrap-anywhere"
            >
              {fact.text}
            </p>
            <FactOrigin fact={fact} />
          </li>
        ))}
      </ul>
    </div>
  );
}
