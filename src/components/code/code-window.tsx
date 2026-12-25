import type { ReactNode } from "react";

import { CopyButton } from "@/components/copy/copy-button";
import { combineClassNames } from "@/components/helpers/combine-class-names";

/** Refined terminal and code frame with crisp header chrome. */
export function CodeWindow({
  title,
  copyText,
  copyLabel = "Copy",
  className,
  children,
}: {
  title: ReactNode;
  copyText?: string;
  copyLabel?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <figure
      className={combineClassNames(
        "flex min-w-0 flex-col overflow-hidden rounded-xl border bg-panel",
        className,
      )}
    >
      <figcaption className="flex min-h-9 items-center justify-between gap-3 border-b bg-panel-strong/50 py-1 pr-1.5 pl-3.5 font-mono text-[0.6875rem] text-muted-foreground">
        <span className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden
            className="flex shrink-0 items-center gap-1.5"
          >
            <span className="size-2 rounded-full bg-border-strong/70" />
            <span className="size-2 rounded-full bg-border-strong/50" />
            <span className="size-2 rounded-full bg-border-strong/30" />
          </span>
          <span className="min-w-0 truncate">{title}</span>
        </span>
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
