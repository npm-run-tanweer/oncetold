import type { ReactNode } from "react";

import { CopyButton } from "@/components/copy/copy-button";
import { combineClassNames } from "@/components/helpers/combine-class-names";

/** The frame around code: its name, a copy button, a box. */
export function CodeWindow({
  title,
  copyText,
  copyLabel = "Copy",
  className,
  children,
}: {
  /** A name, or a row of choices. */
  title: ReactNode;
  /** Leave it out when there is nothing to copy. */
  copyText?: string;
  copyLabel?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <figure
      className={combineClassNames(
        "flex min-w-0 flex-col overflow-hidden rounded-lg border bg-panel",
        className,
      )}
    >
      <figcaption className="flex min-h-11 items-center justify-between gap-3 border-b py-1 pr-1.5 pl-4 font-mono text-xs text-muted-foreground">
        <span className="min-w-0">{title}</span>
        {copyText ? (
          <CopyButton
            text={copyText}
            label={copyLabel}
            isIconOnly
            variant="ghost"
            size="icon-small"
          />
        ) : null}
      </figcaption>
      {children}
    </figure>
  );
}
