import type { ReactNode } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";

/** The width and spacing that all pages share. */
export function PageBody({
  isNarrow = false,
  children,
}: {
  isNarrow?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={combineClassNames(
        "mx-auto grid w-full gap-10 px-5 py-8 sm:px-8 sm:py-12 lg:px-12",
        isNarrow ? "max-w-3xl" : "max-w-5xl",
      )}
    >
      {children}
    </div>
  );
}
