"use client";

import { Check, Minus } from "runeicons-react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";
import { Icon } from "@/components/icons/icon";

export function Checkbox({
  className,
  ...props
}: ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={combineClassNames(
        "relative inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-md border border-border-strong bg-background transition-colors duration-150 after:absolute after:-inset-2 hover:border-foreground disabled:cursor-not-allowed disabled:opacity-45 data-[state=checked]:border-foreground data-[state=checked]:bg-foreground data-[state=checked]:text-background data-[state=indeterminate]:border-foreground",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="group">
        <Icon
          of={Check}
          size={14}
          className="group-data-[state=indeterminate]:hidden"
        />
        <Icon
          of={Minus}
          size={14}
          className="hidden group-data-[state=indeterminate]:block"
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
