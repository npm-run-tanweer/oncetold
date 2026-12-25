"use client";

import { AlertDialog as AlertDialogPrimitive } from "radix-ui";
import type { ReactNode } from "react";

import { Button } from "./button";
import {
  dialogDescriptionStyle,
  dialogPanelStyle,
  dialogTitleStyle,
  overlayStyle,
} from "./dialog-styles";
import { useFocusReturn } from "./use-focus-return";

interface ConfirmationProperties {
  title: string;
  description: ReactNode;
  children?: ReactNode;
  confirmLabel: string;
  isDestructive?: boolean;
  isPending?: boolean;
  /** False until the person has seen what it is about. */
  isReady?: boolean;
  error?: string | null | undefined;
  onConfirm: () => void;
}

/**
 * Asks before something that is hard to take back. It stays
 * open until the work is done, so that errors can be shown.
 * During the work nobody can close it either.
 */
export function ConfirmationDialog({
  isOpen,
  onOpenChange,
  ...properties
}: ConfirmationProperties & {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  return (
    <AlertDialogPrimitive.Root
      open={isOpen}
      onOpenChange={(isOpening) => {
        if (!properties.isPending) onOpenChange(isOpening);
      }}
    >
      <AlertDialogPrimitive.Portal>
        <AlertDialogPrimitive.Overlay
          className={overlayStyle}
        />
        <ConfirmationPanel {...properties} />
      </AlertDialogPrimitive.Portal>
    </AlertDialogPrimitive.Root>
  );
}

/** Exists only while the dialog is open. */
function ConfirmationPanel({
  title,
  description,
  children,
  confirmLabel,
  isDestructive = false,
  isPending = false,
  isReady = true,
  error,
  onConfirm,
}: ConfirmationProperties) {
  const returnFocus = useFocusReturn();
  return (
    <AlertDialogPrimitive.Content
      data-slot="confirmation-dialog"
      onCloseAutoFocus={returnFocus}
      className={dialogPanelStyle}
    >
      <div className="grid gap-2">
        <AlertDialogPrimitive.Title
          className={dialogTitleStyle}
        >
          {title}
        </AlertDialogPrimitive.Title>
        <AlertDialogPrimitive.Description
          className={dialogDescriptionStyle}
        >
          {description}
        </AlertDialogPrimitive.Description>
      </div>
      {children}
      {error ? (
        <p
          role="alert"
          className="text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}
      <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
        <AlertDialogPrimitive.Cancel asChild>
          <Button variant="outline" isBusy={isPending}>
            Cancel
          </Button>
        </AlertDialogPrimitive.Cancel>
        <Button
          variant={
            isDestructive ? "destructive" : "default"
          }
          disabled={!isReady}
          isBusy={isPending}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </div>
    </AlertDialogPrimitive.Content>
  );
}
