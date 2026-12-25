"use client";

import { Check, ChevronDown } from "runeicons-react";
import { Select as SelectPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";
import { Icon } from "@/components/icons/icon";

import {
  popoverItemStyle,
  popoverPanelStyle,
} from "./dialog-styles";
import { textFieldStyle } from "./input";

export interface SelectOption {
  value: string;
  label: string;
}

/** A list to pick one value from. */
export function Select({
  options,
  value = "",
  onValueChange,
  placeholder,
  className,
  disabled = false,
  ...props
}: Omit<
  ComponentProps<typeof SelectPrimitive.Trigger>,
  "value"
> & {
  options: SelectOption[];
  value?: string | undefined;
  onValueChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <SelectPrimitive.Root
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
    >
      <SelectPrimitive.Trigger
        data-slot="select-trigger"
        className={combineClassNames(
          textFieldStyle,
          "flex h-11 cursor-pointer items-center justify-between gap-2 text-left data-placeholder:text-muted-foreground",
          className,
        )}
        {...props}
      >
        <span className="truncate">
          <SelectPrimitive.Value
            placeholder={placeholder}
          />
        </span>
        <Icon
          of={ChevronDown}
          size={16}
          className="text-muted-foreground"
        />
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          collisionPadding={12}
          data-slot="select-content"
          className={combineClassNames(
            popoverPanelStyle,
            "max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) origin-(--radix-select-content-transform-origin) overflow-y-auto",
          )}
        >
          <SelectPrimitive.Viewport>
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                className={combineClassNames(
                  popoverItemStyle,
                  "justify-between",
                )}
              >
                <SelectPrimitive.ItemText>
                  {option.label}
                </SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator>
                  <Icon of={Check} size={16} />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
