"use client";

import { useState } from "react";

import { Button } from "@/components/user-interface/button";
import {
  Dialog,
  DialogContent,
} from "@/components/user-interface/dialog";
import { Skeleton } from "@/components/user-interface/skeleton";

import { useFact } from "../hooks/use-facts";
import { FactOrigin } from "./fact-origin";

/** The fact that took the place of an older one. */
export function NewerVersionDialog({
  replacedById,
  isOpen,
  onOpenChange,
}: {
  replacedById: string;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent title="What replaced it">
        <NewerVersion firstId={replacedById} />
      </DialogContent>
    </Dialog>
  );
}

function NewerVersion({ firstId }: { firstId: string }) {
  const [factId, setFactId] = useState(firstId);
  const { data: fact, error } = useFact(factId);
  if (error) {
    return (
      <p className="text-sm text-destructive">
        {error.message}
      </p>
    );
  }
  if (!fact) return <Skeleton className="h-20" />;
  const { replacedById } = fact;
  return (
    <div className="grid justify-items-start gap-3">
      <p
        dir="auto"
        className="text-[1.0625rem] leading-relaxed wrap-anywhere"
      >
        {fact.text}
      </p>
      <FactOrigin fact={fact} />
      {replacedById ? (
        <Button
          variant="outline"
          onClick={() => setFactId(replacedById)}
        >
          Show the next version
        </Button>
      ) : null}
    </div>
  );
}
