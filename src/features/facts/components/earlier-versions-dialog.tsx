"use client";

import {
  Dialog,
  DialogContent,
} from "@/components/user-interface/dialog";
import { Skeleton } from "@/components/user-interface/skeleton";
import type { Fact } from "@/modules/facts/types/facts.types";

import { useEarlierVersions } from "../hooks/use-facts";
import { FactOrigin } from "./fact-origin";

/** Everything a fact has replaced, newest first. */
export function EarlierVersionsDialog({
  fact,
  isOpen,
  onOpenChange,
}: {
  fact: Fact;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        title="Earlier versions"
        description={`Now: ${fact.text}`}
      >
        <VersionList factId={fact.id} />
      </DialogContent>
    </Dialog>
  );
}

function VersionList({ factId }: { factId: string }) {
  const { data: versions, error } =
    useEarlierVersions(factId);
  if (error) {
    return (
      <p className="text-sm text-destructive">
        {error.message}
      </p>
    );
  }
  if (!versions) return <Skeleton className="h-28" />;
  return (
    <ol className="border-b">
      {versions.map((version) => (
        <li
          key={version.id}
          className="grid gap-2 border-t py-4"
        >
          <p
            dir="auto"
            className="leading-relaxed wrap-anywhere"
          >
            {version.text}
          </p>
          <FactOrigin fact={version} />
        </li>
      ))}
    </ol>
  );
}
