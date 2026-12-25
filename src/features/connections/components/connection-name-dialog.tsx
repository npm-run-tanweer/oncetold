"use client";

import { useMutation } from "@tanstack/react-query";
import { type SubmitEvent, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/user-interface/button";
import {
  Dialog,
  DialogActions,
  DialogClose,
  DialogContent,
} from "@/components/user-interface/dialog";
import { Field } from "@/components/user-interface/field";
import { Input } from "@/components/user-interface/input";
import { limits } from "@/configuration/limits";
import type { Connection } from "@/modules/connections/types/connections.types";

import { connectionsRequests } from "../requests/connections.requests";

/** Tells two accounts with the same assistant apart. */
export function ConnectionNameDialog({
  connection,
  isOpen,
  onOpenChange,
}: {
  connection: Connection;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        title="Rename this connection"
        description="New facts will show the new name. Those saved so far keep the old one."
      >
        <ConnectionNameForm
          connection={connection}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function ConnectionNameForm({
  connection,
  onDone,
}: {
  connection: Connection;
  onDone: () => void;
}) {
  const [label, setLabel] = useState(connection.label);
  const change = useMutation({
    mutationFn: () =>
      connectionsRequests.rename(connection.id, label),
    meta: { isErrorShownInPlace: true },
    onSuccess: () => {
      toast("Renamed.");
      onDone();
    },
  });
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    change.mutate();
  };
  return (
    <form onSubmit={submit} className="grid gap-5">
      <Field label="Name" error={change.error?.message}>
        {(control) => (
          <Input
            {...control}
            required
            autoFocus
            autoComplete="off"
            maxLength={limits.connectionLabelCharacters}
            value={label}
            onChange={(event) =>
              setLabel(event.target.value)
            }
          />
        )}
      </Field>
      <DialogActions>
        <DialogClose asChild>
          <Button variant="outline">Cancel</Button>
        </DialogClose>
        <Button type="submit" disabled={change.isPending}>
          {change.isPending ? "Saving…" : "Save"}
        </Button>
      </DialogActions>
    </form>
  );
}
