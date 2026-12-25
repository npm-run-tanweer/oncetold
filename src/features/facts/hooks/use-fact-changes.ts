import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import type { FinishReason } from "@/modules/facts/types/facts.types";

import {
  describeFinish,
  describeRestore,
  type OutcomeMessage,
} from "../helpers/describe-outcomes";
import { factsRequests } from "../requests/facts.requests";

/** The changes that happen at once, without a dialog. */
export function useFactChanges(onDone?: () => void) {
  const { mutate: restore, isPending: isRestoring } =
    useMutation({
      mutationFn: factsRequests.restore,
      onSuccess: (outcome) => {
        showOutcome(describeRestore(outcome));
        onDone?.();
      },
    });

  const { mutate: finish, isPending: isFinishing } =
    useMutation({
      mutationFn: ({
        factIds,
        reason,
      }: {
        factIds: string[];
        reason: FinishReason;
      }) => factsRequests.finish(factIds, reason),
      onSuccess: (outcome) => {
        // After a refusal, the selection is still needed.
        if (outcome.status === "done") onDone?.();
        const finishedIds =
          outcome.status === "done"
            ? outcome.results
                .filter(
                  (result) => result.status === "finished",
                )
                .map((result) => result.factId)
            : [];
        showOutcome(
          describeFinish(outcome),
          finishedIds.length > 0
            ? {
                label: "Bring back",
                onClick: () => restore(finishedIds),
              }
            : undefined,
        );
      },
    });

  const { mutate: setPinned, isPending: isPinning } =
    useMutation({
      mutationFn: ({
        factId,
        isPinned,
      }: {
        factId: string;
        isPinned: boolean;
      }) => factsRequests.setPinned(factId, isPinned),
    });

  return {
    restore,
    finish,
    setPinned,
    isPending: isRestoring || isFinishing || isPinning,
  };
}

export function showOutcome(
  { title, description }: OutcomeMessage,
  action?: { label: string; onClick: () => void },
): void {
  toast(title, { description, action });
}
