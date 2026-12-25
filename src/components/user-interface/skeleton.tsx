import type { ComponentProps } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";

/** Holds the place of something that is still loading. */
export function Skeleton({
  className,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden
      className={combineClassNames(
        "animate-pulse rounded-lg bg-panel-strong",
        className,
      )}
      {...props}
    />
  );
}
