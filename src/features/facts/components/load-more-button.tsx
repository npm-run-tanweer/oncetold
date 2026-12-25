import { Button } from "@/components/user-interface/button";

/** Reads the next page of a long list. */
export function LoadMoreButton({
  shownCount,
  totalCount,
  isLoading,
  onLoad,
}: {
  shownCount: number;
  totalCount: number;
  isLoading: boolean;
  onLoad: () => void;
}) {
  return shownCount < totalCount ? (
    <div className="flex flex-wrap items-center gap-4 pt-6">
      <Button
        variant="outline"
        isBusy={isLoading}
        onClick={onLoad}
      >
        {isLoading ? "Loading…" : "Show more"}
      </Button>
      <p className="text-sm text-muted-foreground">
        Showing {shownCount} of {totalCount}
      </p>
    </div>
  ) : null;
}
