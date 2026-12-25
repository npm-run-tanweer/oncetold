"use client";

import { useIsMutating } from "@tanstack/react-query";
import { X } from "runeicons-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";

import { combineClassNames } from "@/components/helpers/combine-class-names";
import { Icon } from "@/components/icons/icon";

import { Button } from "./button";
import {
  dialogDescriptionStyle,
  dialogPanelStyle,
  dialogTitleStyle,
  overlayStyle,
} from "./dialog-styles";
import { useFocusReturn } from "./use-focus-return";

/**
 * Stays open while something is being saved. Otherwise a
 * refusal would come when nobody can see it any more.
 */
export function Dialog({
  onOpenChange,
  ...props
}: ComponentProps<typeof DialogPrimitive.Root>) {
  const isSaving = useIsMutating() > 0;
  return (
    <DialogPrimitive.Root
      {...props}
      onOpenChange={(isOpen) => {
        if (isOpen || !isSaving) onOpenChange?.(isOpen);
      }}
    />
  );
}

export function DialogClose(
  props: ComponentProps<typeof DialogPrimitive.Close>,
) {
  const isSaving = useIsMutating() > 0;
  return (
    <DialogPrimitive.Close {...props} disabled={isSaving} />
  );
}

export function DialogContent(
  properties: ComponentProps<typeof DialogPanel>,
) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className={overlayStyle} />
      <DialogPanel {...properties} />
    </DialogPrimitive.Portal>
  );
}

/** Exists only while the dialog is open. */
function DialogPanel({
  title,
  description,
  className,
  children,
  ...props
}: Omit<
  ComponentProps<typeof DialogPrimitive.Content>,
  "title"
> & {
  title: ReactNode;
  description?: ReactNode;
}) {
  const returnFocus = useFocusReturn();
  return (
    <DialogPrimitive.Content
      data-slot="dialog-content"
      onCloseAutoFocus={returnFocus}
      className={combineClassNames(
        dialogPanelStyle,
        className,
      )}
      {...(description
        ? {}
        : { "aria-describedby": undefined })}
      {...props}
    >
      <div className="grid gap-2 pr-10">
        <DialogPrimitive.Title className={dialogTitleStyle}>
          {title}
        </DialogPrimitive.Title>
        {description ? (
          <DialogPrimitive.Description
            className={dialogDescriptionStyle}
          >
            {description}
          </DialogPrimitive.Description>
        ) : null}
      </div>
      {children}
      <DialogClose asChild>
        <Button
          variant="ghost"
          size="icon-small"
          aria-label="Close"
          className="absolute top-5 right-5"
        >
          <Icon of={X} />
        </Button>
      </DialogClose>
    </DialogPrimitive.Content>
  );
}

/** The buttons at the end of a dialog. */
export function DialogActions({
  className,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-actions"
      className={combineClassNames(
        "flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
}
