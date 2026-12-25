import type { ComponentProps } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";

import { textFieldStyle } from "./input";

/** Grows with its text. */
export function Textarea({
  className,
  ...props
}: ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      dir="auto"
      className={combineClassNames(
        textFieldStyle,
        "field-sizing-content min-h-24 resize-y py-2.5 leading-normal",
        className,
      )}
      {...props}
    />
  );
}
