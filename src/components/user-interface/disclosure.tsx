import { ChevronRight } from "runeicons-react";
import type { ReactNode } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";
import { Icon } from "@/components/icons/icon";

/** Something secondary that opens where it stands. */
export function Disclosure({
  label,
  className,
  children,
}: {
  label: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <details
      className={combineClassNames("group/more", className)}
    >
      <summary className="-ml-1 flex w-fit cursor-pointer list-none items-center gap-1.5 rounded-md py-1 pr-2 text-[0.9375rem] text-muted-foreground transition-colors duration-150 hover:text-foreground [&::-webkit-details-marker]:hidden">
        <Icon
          of={ChevronRight}
          size={16}
          className="transition-transform duration-200 ease-out group-open/more:rotate-90"
        />
        {label}
      </summary>
      {children}
    </details>
  );
}
