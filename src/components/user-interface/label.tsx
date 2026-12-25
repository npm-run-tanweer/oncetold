"use client";

import { Label as LabelPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";

export function Label({
  className,
  ...props
}: ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={combineClassNames("text-sm", className)}
      {...props}
    />
  );
}
