"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { Button } from "@/components/user-interface/button";
import type { LookAlikePair } from "@/modules/facts/types/look-alikes.types";
import type { Fact } from "@/modules/facts/types/facts.types";

import { useLookAlikes } from "../hooks/use-facts";
import { lookAlikesRequests } from "../requests/look-alikes.requests";
import { FactOrigin } from "./fact-origin";

/**
 * Pairs of facts for the person to sort out: those of a
 * project, or without one those about the person.
 */
export function LookAlikesPanel({
  projectId,
}: {
  projectId: string | null;
}) {
  const { data: allPairs = [] } = useLookAlikes(
    projectId ?? undefined,
  );
  const pairs = allPairs.filter(
    ({ newerFact }) => newerFact.projectId === projectId,
  );
  const [pair] = pairs;
  return pair ? (
    <section
      aria-label="Facts that look alike"
      className="rounded-lg bg-panel p-5 sm:p-7"
    >
      <h2 className="text-2xl tracking-[-0.035em]">
        These two may say the same thing
      </h2>
      <p className="mt-1.5 text-[0.9375rem] text-muted-foreground">
        {pairs.length > 1
          ? `Assistants get both until you pick one. ${pairs.length - 1} more to look at after this.`
          : "Assistants get both until you pick one."}
      </p>
      <PairChoice
        pair={pair}
        isLastPair={pairs.length === 1}
      />
    </section>
  ) : null;
}

function PairChoice({
  pair,
  isLastPair,
}: {
  pair: LookAlikePair;
  isLastPair: boolean;
}) {
  const { newerFact, olderFact } = pair;
  const settle = useMutation({
    mutationFn: (remainingFactId: string | null) =>
      lookAlikesRequests.settle({
        newerFactId: newerFact.id,
        olderFactId: olderFact.id,
        remainingFactId,
      }),
    onSuccess: (_answer, remainingFactId) => {
      toast(
        remainingFactId
          ? "The other one is in the history now."
          : "Both stay.",
      );
      // The button that has the focus is gone after this.
      if (isLastPair) {
        document.querySelector("main")?.focus();
      }
    },
  });
  return (
    <>
      <ul className="mt-5 grid gap-3 md:grid-cols-2">
        <CandidateFact
          fact={newerFact}
          isPending={settle.isPending}
          onKeep={() => settle.mutate(newerFact.id)}
        />
        <CandidateFact
          fact={olderFact}
          isPending={settle.isPending}
          onKeep={() => settle.mutate(olderFact.id)}
        />
      </ul>
      <Button
        variant="ghost"
        className="mt-3 -ml-3"
        isBusy={settle.isPending}
        onClick={() => settle.mutate(null)}
      >
        They are different, keep both
      </Button>
    </>
  );
}

function CandidateFact({
  fact,
  isPending,
  onKeep,
}: {
  fact: Fact;
  isPending: boolean;
  onKeep: () => void;
}) {
  return (
    <li className="flex flex-col items-start gap-3 rounded-lg bg-background p-4 sm:p-5">
      <p
        dir="auto"
        className="text-[1.0625rem] leading-relaxed wrap-anywhere"
      >
        {fact.text}
      </p>
      <FactOrigin fact={fact} />
      <Button
        variant="outline"
        size="small"
        className="mt-auto"
        isBusy={isPending}
        onClick={onKeep}
      >
        Keep this one
      </Button>
    </li>
  );
}
