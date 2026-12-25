"use client";

import { useTheme } from "next-themes";
import { CircleAlert, CircleCheck } from "runeicons-react";
import { Toaster as SonnerToaster } from "sonner";

import { Icon } from "@/components/icons/icon";

/** Short messages after an action, at the page's edge. */
export function Toaster() {
  const { theme = "system" } = useTheme();
  return (
    <SonnerToaster
      theme={theme as "light" | "dark" | "system"}
      position="bottom-right"
      icons={{
        success: <Icon of={CircleCheck} />,
        error: <Icon of={CircleAlert} />,
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-full items-center gap-3 rounded-lg bg-foreground px-4 py-3.5 text-sm text-background sm:w-(--width)",
          title: "",
          description: "text-background/75",
          content: "flex-1",
          actionButton:
            "cursor-pointer rounded-md bg-background px-3 py-1.5 whitespace-nowrap text-foreground",
        },
      }}
    />
  );
}
