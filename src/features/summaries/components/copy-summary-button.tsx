"use client";

import { CopyButton } from "@/components/copy/copy-button";
import { Button } from "@/components/user-interface/button";

import { useSummary } from "../hooks/use-summary";

/** For assistants that can't connect by themselves. */
export function CopySummaryButton({
  projectId,
}: {
  projectId: string;
}) {
  // Read before the click: browsers only allow copying
  // straight after one.
  const {
    data: summary,
    error,
    refetch,
  } = useSummary(projectId);
  // An older summary than the facts below would mislead.
  return error ? (
    <Button
      variant="outline"
      onClick={() => void refetch()}
    >
      Load the summary again
    </Button>
  ) : (
    <CopyButton
      text={summary ?? ""}
      label="Copy summary"
      disabled={!summary}
    />
  );
}
