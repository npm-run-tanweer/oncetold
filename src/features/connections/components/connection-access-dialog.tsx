"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/user-interface/button";
import {
  Dialog,
  DialogActions,
  DialogClose,
  DialogContent,
} from "@/components/user-interface/dialog";
import type { Connection } from "@/modules/connections/types/connections.types";
import type { Space } from "@/modules/spaces/types/spaces.types";

import {
  createAccessChoices,
  listChosenAccess,
} from "../helpers/space-access";
import { connectionsRequests } from "../requests/connections.requests";
import { SpaceAccessEditor } from "./space-access-editor";

export function ConnectionAccessDialog({
  connection,
  spaces,
  isOpen,
  onOpenChange,
}: {
  connection: Connection;
  spaces: Space[];
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        title={`What ${connection.label} may open`}
        description="A change counts from its next request on."
      >
        <ConnectionAccessForm
          connection={connection}
          spaces={spaces}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function ConnectionAccessForm({
  connection,
  spaces,
  onDone,
}: {
  connection: Connection;
  spaces: Space[];
  onDone: () => void;
}) {
  const [choices, setChoices] = useState(() =>
    createAccessChoices(spaces, connection.spaces),
  );
  const chosenAccess = listChosenAccess(choices);
  const change = useMutation({
    mutationFn: () =>
      connectionsRequests.changeAccess(
        connection.id,
        chosenAccess,
      ),
    meta: { isErrorShownInPlace: true },
    onSuccess: () => {
      toast("Access changed.");
      onDone();
    },
  });
  return (
    <div className="grid gap-5">
      <SpaceAccessEditor
        spaces={spaces}
        choices={choices}
        onChange={setChoices}
        isReadOnly={connection.kind === "session_key"}
      />
      {chosenAccess.length === 0 ? (
        <p className="text-sm leading-relaxed text-muted-foreground">
          Pick at least one space. To take away all access,
          disconnect it instead.
        </p>
      ) : null}
      {change.error ? (
        <p
          role="alert"
          className="text-sm text-destructive"
        >
          {change.error.message}
        </p>
      ) : null}
      <DialogActions>
        <DialogClose asChild>
          <Button variant="outline">Cancel</Button>
        </DialogClose>
        <Button
          disabled={
            change.isPending || chosenAccess.length === 0
          }
          onClick={() => change.mutate()}
        >
          {change.isPending ? "Saving…" : "Save"}
        </Button>
      </DialogActions>
    </div>
  );
}
