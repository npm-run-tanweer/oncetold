import { Skeleton } from "@/components/user-interface/skeleton";

/** Holds the place of a list that is still loading. */
export function ListSkeleton({
  rowCount = 4,
}: {
  rowCount?: number;
}) {
  return (
    <div role="status" className="border-b">
      <span className="sr-only">Loading</span>
      {Array.from({ length: rowCount }, (_, index) => (
        <div
          key={index}
          className="grid gap-3 border-t py-5"
        >
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-4 w-36" />
        </div>
      ))}
    </div>
  );
}
