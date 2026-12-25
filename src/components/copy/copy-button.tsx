"use client";

import { Check, Copy } from "lucide";

import { ChangingIcon } from "@/components/icons/changing-icon";
import {
  Button,
  type ButtonProperties,
} from "@/components/user-interface/button";

import { useCopy } from "./use-copy";

/** Copies a text and says so on the button itself. */
export function CopyButton({
  text,
  label,
  copiedLabel = "Copied",
  isIconOnly = false,
  ...props
}: Omit<ButtonProperties, "onClick" | "children"> & {
  text: string;
  label: string;
  copiedLabel?: string;
  isIconOnly?: boolean;
}) {
  const { isCopied, copy } = useCopy();
  const currentLabel = isCopied ? copiedLabel : label;
  return (
    <Button
      variant="outline"
      aria-label={isIconOnly ? currentLabel : undefined}
      onClick={() => void copy(text)}
      {...props}
    >
      <ChangingIcon
        icon={isCopied ? Check : Copy}
        size={16}
      />
      {isIconOnly ? null : currentLabel}
    </Button>
  );
}
