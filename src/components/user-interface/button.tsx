import {
  cva,
  type VariantProps,
} from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";

export const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border border-transparent whitespace-nowrap transition-[transform,background-color,border-color,color] duration-150 ease-out select-none active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-foreground text-background hover:bg-foreground/85",
        outline:
          "border-border-strong/60 hover:border-foreground hover:bg-panel aria-expanded:bg-panel",
        secondary:
          "bg-panel-strong hover:bg-border aria-expanded:bg-border",
        ghost:
          "hover:bg-panel-strong aria-expanded:bg-panel-strong",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/85",
        link: "h-auto rounded-sm px-0 underline decoration-border-strong underline-offset-4 hover:decoration-foreground",
      },
      size: {
        default: "h-10 px-4 text-sm",
        small: "h-8 gap-1.5 px-3 text-sm",
        large: "h-12 px-6 text-base",
        icon: "size-10",
        "icon-small": "size-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export type ButtonProperties = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    /** Puts the button's look on its child, such as a link. */
    asChild?: boolean;
    /** At work: it keeps the focus, but does nothing. */
    isBusy?: boolean;
  };

export function Button({
  className,
  variant,
  size,
  asChild = false,
  type = "button",
  isBusy = false,
  onClick,
  ...props
}: ButtonProperties) {
  const Element = asChild ? Slot.Root : "button";
  return (
    <Element
      data-slot="button"
      type={asChild ? undefined : type}
      className={combineClassNames(
        buttonVariants({ variant, size }),
        className,
      )}
      aria-disabled={isBusy ? true : undefined}
      onClick={isBusy ? undefined : onClick}
      {...props}
    />
  );
}
