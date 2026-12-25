"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { ConfirmationDialog } from "@/components/user-interface/confirmation-dialog";
import type { Connection } from "@/modules/connections/types/connections.types";

import { connectionsRequests } from "../requests/connections.requests";

export function DisconnectDialog({
  connection,
  isOpen,
  onOpenChange,
}: {
  connection: Connection;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  const disconnection = useMutation({
    mutationFn: () =>
      connectionsRequests.disconnect(connection.id),
    meta: { isErrorShownInPlace: true },
    onSuccess: () => {
      toast(`${connection.label} is disconnected.`);
      onOpenChange(false);
    },
  });
  return (
    <ConfirmationDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={`Disconnect ${connection.label}?`}
      description={
        connection.kind === "session_key"
          ? "The add-on with this key stops loading facts. The facts themselves stay."
          : "It can't read or save anything from its next request on. The facts it has saved stay."
      }
      confirmLabel={
        disconnection.isPending
          ? "Disconnecting…"
          : "Disconnect"
      }
      isDestructive
      isPending={disconnection.isPending}
      error={disconnection.error?.message}
      onConfirm={() => disconnection.mutate()}
    />
  );
}
