"use client";

import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import type { ReactNode } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";

export interface SegmentedOption<Value extends string> {
  value: Value;
  label: ReactNode;
}

/** A row of choices of which exactly one is on. */
export function SegmentedChoice<Value extends string>({
  options,
  value,
  onValueChange,
  label,
  size = "default",
  className,
}: {
  options: readonly SegmentedOption<Value>[];
  value: Value;
  onValueChange: (value: Value) => void;
  label: string;
  size?: "default" | "small";
  className?: string;
}) {
  return (
    <RadioGroupPrimitive.Root
      data-slot="segmented-choice"
      aria-label={label}
      value={value}
      onValueChange={(next) => onValueChange(next as Value)}
      className={combineClassNames(
        "inline-flex w-fit max-w-full gap-1 overflow-x-auto rounded-lg border bg-panel p-1",
        className,
      )}
    >
      {options.map((option) => (
        <RadioGroupPrimitive.Item
          key={option.value}
          value={option.value}
          className={combineClassNames(
            "inline-flex cursor-pointer items-center gap-2 rounded-md whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:text-foreground focus-visible:outline-offset-0 data-[state=checked]:bg-panel-strong data-[state=checked]:text-foreground",
            size === "small"
              ? "px-3 py-1 text-sm"
              : "px-4 py-1.5 text-sm",
          )}
        >
          {option.label}
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroupPrimitive.Root>
  );
}
