"use client";

import { useMutation } from "@tanstack/react-query";

import { countNouns } from "@/common/text/count-nouns";
import { ConfirmationDialog } from "@/components/user-interface/confirmation-dialog";

import { describeUndo } from "../helpers/describe-outcomes";
import { showOutcome } from "../hooks/use-fact-changes";
import { factsRequests } from "../requests/facts.requests";

/** Takes a save back, with everything it replaced. */
export function UndoFactsDialog({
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
  const undo = useMutation({
    mutationFn: () => factsRequests.undo(factIds),
    meta: { isErrorShownInPlace: true },
    onSuccess: (outcome) => {
      showOutcome(describeUndo(outcome));
      onOpenChange(false);
      onDone?.();
    },
  });
  const isSingle = factIds.length === 1;
  return (
    <ConfirmationDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={
        isSingle
          ? "Undo this save?"
          : `Undo ${countNouns(factIds.length, "save")}?`
      }
      description={
        isSingle
          ? "The fact is removed. If it replaced an earlier one, that one is current again."
          : "The facts are removed. Whatever they replaced is current again."
      }
      confirmLabel={undo.isPending ? "Undoing…" : "Undo"}
      isPending={undo.isPending}
      error={undo.error?.message}
      onConfirm={() => undo.mutate()}
    />
  );
}
