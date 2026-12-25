"use client";

import { Ellipsis } from "lucide";
import {
  type IconComponent,
  Pencil,
  SlidersHorizontal,
  X,
} from "runeicons-react";
import { useState } from "react";

import { ChangingIcon } from "@/components/icons/changing-icon";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/user-interface/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/user-interface/dropdown-menu";
import type { Connection } from "@/modules/connections/types/connections.types";
import type { Space } from "@/modules/spaces/types/spaces.types";

import { ConnectionAccessDialog } from "./connection-access-dialog";
import { ConnectionNameDialog } from "./connection-name-dialog";
import { DisconnectDialog } from "./disconnect-dialog";

type ConnectionDialog = "access" | "name" | "disconnect";

const DIALOG_ENTRIES: {
  dialog: ConnectionDialog;
  label: string;
  icon: IconComponent;
}[] = [
  {
    dialog: "access",
    label: "Change access",
    icon: SlidersHorizontal,
  },
  { dialog: "name", label: "Rename", icon: Pencil },
  { dialog: "disconnect", label: "Disconnect", icon: X },
];

export function ConnectionMenu({
  connection,
  spaces,
}: {
  connection: Connection;
  spaces: Space[];
}) {
  const [openDialog, setOpenDialog] =
    useState<ConnectionDialog | null>(null);
  const createDialogProperties = (
    dialog: ConnectionDialog,
  ) => ({
    connection,
    isOpen: openDialog === dialog,
    onOpenChange: (isOpen: boolean) =>
      setOpenDialog(isOpen ? dialog : null),
  });
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`More actions for ${connection.label}`}
          >
            <ChangingIcon icon={Ellipsis} size={20} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {DIALOG_ENTRIES.map((entry) => (
            <DropdownMenuItem
              key={entry.dialog}
              isDestructive={entry.dialog === "disconnect"}
              onSelect={() => setOpenDialog(entry.dialog)}
            >
              <Icon of={entry.icon} size={16} />
              {entry.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <ConnectionAccessDialog
        spaces={spaces}
        {...createDialogProperties("access")}
      />
      <ConnectionNameDialog
        {...createDialogProperties("name")}
      />
      <DisconnectDialog
        {...createDialogProperties("disconnect")}
      />
    </>
  );
}
