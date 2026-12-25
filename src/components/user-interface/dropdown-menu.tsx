"use client";

import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui";
import type { ComponentProps } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";

import {
  popoverItemStyle,
  popoverPanelStyle,
} from "./dialog-styles";

/** The page behind it stays usable while it is open. */
export function DropdownMenu(
  props: ComponentProps<typeof DropdownMenuPrimitive.Root>,
) {
  return (
    <DropdownMenuPrimitive.Root modal={false} {...props} />
  );
}

export const DropdownMenuTrigger =
  DropdownMenuPrimitive.Trigger;
export const DropdownMenuRadioGroup =
  DropdownMenuPrimitive.RadioGroup;

export function DropdownMenuContent({
  className,
  sideOffset = 6,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        collisionPadding={12}
        className={combineClassNames(
          popoverPanelStyle,
          "min-w-52 origin-(--radix-dropdown-menu-content-transform-origin)",
          className,
        )}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
}

export function DropdownMenuItem({
  className,
  isDestructive = false,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  isDestructive?: boolean;
}) {
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      className={combineClassNames(
        popoverItemStyle,
        isDestructive && "text-destructive",
        className,
      )}
      {...props}
    />
  );
}

export function DropdownMenuRadioItem({
  className,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.RadioItem>) {
  return (
    <DropdownMenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      className={combineClassNames(
        popoverItemStyle,
        "data-[state=checked]:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function DropdownMenuLabel({
  className,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Label>) {
  return (
    <DropdownMenuPrimitive.Label
      data-slot="dropdown-menu-label"
      className={combineClassNames(
        "truncate px-2.5 py-2 text-sm text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function DropdownMenuSeparator({
  className,
  ...props
}: ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={combineClassNames(
        "mx-1 my-1.5 h-px bg-border",
        className,
      )}
      {...props}
    />
  );
}
