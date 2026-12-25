import type { ComponentProps } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";

export const textFieldStyle =
  "w-full min-w-0 rounded-md border border-border-strong/70 bg-background px-3.5 text-base transition-colors duration-150 placeholder:text-muted-foreground hover:border-foreground focus-visible:border-foreground focus-visible:outline-offset-0 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive";

export function Input({
  className,
  type = "text",
  ...props
}: ComponentProps<"input">) {
  return (
    <input
      data-slot="input"
      type={type}
      className={combineClassNames(
        textFieldStyle,
        "h-11",
        className,
      )}
      {...props}
    />
  );
}
