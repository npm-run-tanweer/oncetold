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
import type { Space } from "@/modules/spaces/types/spaces.types";

import { spacesRequests } from "../requests/spaces.requests";

/** Creates a space, or gives one another name. */
export function SpaceNameDialog({
  space,
  isOpen,
  onOpenChange,
}: {
  space?: Space;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        title={space ? "Rename this space" : "New space"}
        description={
          space
            ? undefined
            : "Facts are shared inside a space, never between spaces. Assistants can't open a new one until you allow it under Connections."
        }
      >
        <SpaceNameForm
          space={space}
          onDone={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function SpaceNameForm({
  space,
  onDone,
}: {
  space?: Space | undefined;
  onDone: () => void;
}) {
  const [name, setName] = useState(space?.name ?? "");
  const change = useMutation({
    mutationFn: async () => {
      await (space
        ? spacesRequests.rename(space.id, name)
        : spacesRequests.create(name));
    },
    meta: { isErrorShownInPlace: true },
    onSuccess: () => {
      toast(space ? "Renamed." : `“${name}” is ready.`);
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
            placeholder="For example: Work"
            maxLength={limits.spaceNameCharacters}
            value={name}
            onChange={(event) =>
              setName(event.target.value)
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
